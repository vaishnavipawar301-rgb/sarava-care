import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Load server/.env without external dependencies
function loadEnvFile() {
  const envPath = path.join(process.cwd(), 'server', '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const k = trimmed.slice(0, idx).trim();
    const v = trimmed.slice(idx + 1).trim();
    if (k && !process.env[k]) {
      process.env[k] = v;
    }
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT || 4000);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const PRIMARY_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
const DATA_FILE = path.join(process.cwd(), 'server', 'data.json');

const FAKE_WORDS = new Set([
  'test',
  'fake',
  'dummy',
  'asdf',
  'qwerty',
  'xyz',
  'abc',
  'none',
  'na',
  'null',
  'sample',
  'anonymous',
  'unknown',
  'admin',
  'user',
  'temp',
]);

const EMERGENCY_TERMS = [
  'chest pain',
  'heart attack',
  "can't breathe",
  'cant breathe',
  'cannot breathe',
  'difficulty breathing',
  'severe bleeding',
  'unconscious',
  'stroke',
  'paralysis',
  'seizure',
  'सीने में दर्द',
  'सांस नहीं',
  'बेहोश',
];

const CRISIS_TERMS = [
  'suicide',
  'kill myself',
  'end my life',
  'self harm',
  'self-harm',
  'want to die',
  'आत्महत्या',
  'मरना चाहता',
];

function isFake(val) {
  const s = String(val || '').trim().toLowerCase();
  if (!s) return true;
  if (FAKE_WORDS.has(s)) return true;
  if (s.split(/\s+/).some((w) => FAKE_WORDS.has(w))) return true;
  if (/^(.)\1{2,}$/.test(s.replace(/\s+/g, ''))) return true;
  return false;
}

function readStore() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return {
      users: parsed.users || [],
      patients: parsed.patients || [],
    };
  } catch {
    return { users: [], patients: [] };
  }
}

function writeStore(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

function sendJson(res, status, payload) {
  res.writeHead(status);
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 8 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

async function callGemini({ systemInstruction, parts }) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured on server');
  }
  const modelsToTry = [PRIMARY_MODEL, 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  let lastErr = null;

  for (const model of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        GEMINI_API_KEY
      )}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 500,
          },
        }),
      });
      if (!response.ok) {
        const errText = await response.text();
        lastErr = new Error(`Model ${model} returned ${response.status}: ${errText.slice(0, 180)}`);
        continue;
      }
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join('\n')
        .trim();
      if (text) {
        return { text, model };
      }
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('All Gemini models failed');
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, {
      status: 'ok',
      service: 'Sarva Care API',
      aiConfigured: Boolean(GEMINI_API_KEY),
    });
    return;
  }

  if (req.url === '/api/ai/chat' && req.method === 'POST') {
    try {
      const { message, language = 'en', mode = 'health', patientContext = '' } = await readBody(req);
      const q = String(message || '').trim();
      if (!q) {
        sendJson(res, 400, { error: 'Message is required' });
        return;
      }

      const lower = q.toLowerCase();
      if (CRISIS_TERMS.some((t) => lower.includes(t))) {
        sendJson(res, 200, {
          urgency: 'mental-crisis',
          source: 'safety-guard',
          text: 'Your safety matters deeply. Please do not stay alone right now — reach out to a trusted person near you and call India’s free 24/7 Tele-MANAS helpline at 14416 or Emergency 112 immediately.',
        });
        return;
      }

      if (EMERGENCY_TERMS.some((t) => lower.includes(t))) {
        sendJson(res, 200, {
          urgency: 'emergency',
          source: 'safety-guard',
          text: 'URGENT CARE WARNING: The symptoms you mentioned could indicate a medical emergency. Please do not wait or rely on AI chat — call India Emergency 112 or Ambulance 108 immediately, or visit the nearest emergency hospital.',
        });
        return;
      }

      const systemInstruction = `You are Saathi AI, the friendly 24/7 educational healthcare companion inside Sarva Care.
Strict safety rules:
1. NEVER claim to be a doctor and NEVER provide a medical diagnosis.
2. NEVER prescribe medicines or recommend changing medication dosages.
3. Always communicate uncertainty clearly and advise consulting a qualified doctor when symptoms persist, worsen, or involve vulnerable groups.
4. Keep answers clear, warm, concise (4-7 sentences max), and easy to understand for rural, student, and elderly users.
5. User preferred language code: "${language}". Reply primarily in that language (for example "hi" = simple Hindi, "ta" = Tamil, "bn" = Bengali, "en" = simple English).
6. Mode: ${mode === 'mental' ? 'Empathetic mental wellness companion (warm, non-judgmental, suggest simple grounding/breathing or Tele-MANAS 14416 when needed).' : 'General health education & doctor visit preparation.'}
${patientContext ? `Context: ${patientContext}` : ''}`;

      const result = await callGemini({
        systemInstruction,
        parts: [{ text: q }],
      });

      sendJson(res, 200, {
        urgency: 'normal',
        source: 'gemini-live',
        model: result.model,
        text: result.text,
      });
    } catch (err) {
      sendJson(res, 502, {
        error: 'Live AI temporarily unavailable',
        detail: err instanceof Error ? err.message : 'Unknown error',
      });
    }
    return;
  }

  if (req.url === '/api/ai/verify-report' && req.method === 'POST') {
    try {
      const { title = '', type = 'Medical Document', notes = '', imageBase64 = '', mimeType = 'image/jpeg' } =
        await readBody(req);

      const parts = [
        {
          text: `Review this uploaded "${type}" titled "${title}". Notes: "${notes}".
Provide:
1. Readability & Document Verification check (is it a clear medical document/lab report/prescription?).
2. Plain-language educational explanation of what such a report generally tracks.
STRICT RULE: Do NOT diagnose any disease or recommend medicine changes. Keep it concise (under 110 words).`,
        },
      ];

      if (imageBase64 && typeof imageBase64 === 'string' && imageBase64.includes(',')) {
        const cleanBase64 = imageBase64.split(',')[1];
        parts.push({
          inlineData: {
            mimeType: mimeType || 'image/jpeg',
            data: cleanBase64,
          },
        });
      }

      const result = await callGemini({
        systemInstruction:
          'You are Sarva Care Document Explainer. Verify readability and explain medical document terms simply without diagnosing or prescribing.',
        parts,
      });

      sendJson(res, 200, {
        source: 'gemini-live',
        model: result.model,
        aiVerificationStatus: 'Verified via Live Gemini Vision/AI',
        aiPlainExplanation: result.text,
      });
    } catch (err) {
      sendJson(res, 502, {
        error: 'Live AI report verification unavailable',
        detail: err instanceof Error ? err.message : 'Unknown error',
      });
    }
    return;
  }

  if (req.url === '/api/patients' && req.method === 'GET') {
    const store = readStore();
    sendJson(res, 200, { patients: store.patients });
    return;
  }

  if (req.url === '/api/patients/register' && req.method === 'POST') {
    try {
      const p = await readBody(req);
      const ageNum = Number(p.age);
      const phone10 = String(p.phone || '').replace(/\D/g, '').slice(-10);
      const emailClean = String(p.email || '').trim().toLowerCase();

      if (
        !p.name ||
        String(p.name).trim().length < 3 ||
        isFake(p.name) ||
        !Number.isInteger(ageNum) ||
        ageNum < 1 ||
        ageNum > 115 ||
        !p.city ||
        isFake(p.city) ||
        !p.address ||
        String(p.address).trim().length < 10 ||
        isFake(p.address) ||
        !p.disease ||
        isFake(p.disease) ||
        !/^[6-9]\d{9}$/.test(phone10) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailClean)
      ) {
        sendJson(res, 400, {
          error:
            'Validation failed: complete real patient details required (fake/dummy entries rejected).',
        });
        return;
      }

      const store = readStore();
      const duplicate = store.patients.find((x) => x.phone === phone10 || x.email === emailClean);
      if (duplicate) {
        sendJson(res, 409, {
          error: 'Duplicate patient detected: this phone number or email is already registered.',
        });
        return;
      }

      const record = {
        id: `pat-${Date.now()}`,
        patientCode: `SC-PAT-${Math.floor(100000 + Math.random() * 900000)}`,
        name: String(p.name).trim(),
        age: ageNum,
        gender: p.gender || 'Other',
        city: String(p.city).trim(),
        address: String(p.address).trim(),
        disease: String(p.disease).trim(),
        phone: phone10,
        email: emailClean,
        idType: p.idType || 'ABHA 14-Digit ID',
        idNumberMasked: String(p.idNumberMasked || 'XXXX'),
        bloodGroup: p.bloodGroup || 'O+',
        registeredAt: new Date().toISOString().slice(0, 10),
      };

      store.patients.unshift(record);
      writeStore(store);
      sendJson(res, 201, { patient: record });
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON payload' });
    }
    return;
  }

  if ((req.url === '/api/register' || req.url === '/api/login') && req.method === 'POST') {
    try {
      const { name, email, password } = await readBody(req);
      if (!email || !password) {
        sendJson(res, 400, { error: 'Email and password required' });
        return;
      }
      const store = readStore();
      if (req.url === '/api/register') {
        if (store.users.some((u) => u.email === email)) {
          sendJson(res, 409, { error: 'User already exists' });
          return;
        }
        const user = {
          id: `u-${Date.now()}`,
          name: name || email.split('@')[0],
          email,
          passwordHash: hashPassword(password),
        };
        store.users.push(user);
        writeStore(store);
        sendJson(res, 201, { id: user.id, name: user.name, email: user.email });
        return;
      }

      const existing = store.users.find((u) => u.email === email);
      if (!existing || !verifyPassword(password, existing.passwordHash)) {
        sendJson(res, 401, { error: 'Invalid credentials' });
        return;
      }
      sendJson(res, 200, { id: existing.id, name: existing.name, email: existing.email });
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON' });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(
    `Sarva Care API running on http://localhost:${PORT} (Gemini AI: ${
      GEMINI_API_KEY ? 'Configured' : 'Demo Fallback'
    })`
  );
});
