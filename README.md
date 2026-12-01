# Sarva Care — Complete Health Companion

**Tagline:** *"Complete Health Companion"*  
**Stack:** React 18, Vite 6, TypeScript, Tailwind CSS v4, React Router, Lucide React, Recharts, `qrcode.react`, and an optional zero-dependency Node.js auth server (`server/server.js`) using `crypto.scrypt` password hashing.

## Running the Project

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

Optional secure auth backend (hashed passwords via `crypto.scrypt`):

```bash
node server/server.js
```

## Real Integrations vs. Demonstration Mode

### Working Native / Browser Features
- **All 9 Routes & Persistent State**: Home, Saathi AI Agent, Find Doctors, Mental Wellness, Emergency Help, Medicine Guide, Health Records, Health Awareness, and My Profile persisted in `localStorage`.
- **Voice Support & Blind/Low-Vision Assist**: Browser Web Speech API (`SpeechRecognition` voice input & `speechSynthesis` text-to-speech readout + high-contrast mode).
- **QR Health ID Card**: Live scannable QR code generated via `qrcode.react` encoding active family member blood group, allergies, and ICE contact.
- **Offline / Low-Internet Mode**: Service worker (`public/sw.js`), low-data UI toggle, and offline-accessible first-aid guides and emergency dialing (`tel:112`, `tel:108`, `tel:14416`).
- **Location Sharing & Map Discovery**: Browser Geolocation API (with explicit permission checkbox) + embedded OpenStreetMap & external Google Maps / OSM directions links.
- **Interactive Mind Games & Recovery Scorecard**: Playable Memory Match and Calm Focus Stroop games that compute accuracy and save sessions to Recharts wellness progress charts.

### Clearly Labelled Demonstration Modules
- **Saathi AI & Report Verification**: Deterministic, safety-guarded local educational engine (no external LLM API key exposed in frontend). Never claims to diagnose or prescribe, and triggers urgent-care / crisis banners for emergency or self-harm phrases.
- **Doctors, Bookings, Ambulances & Rural Medicine Delivery**: Fictional sample profiles and local queue simulations clearly badged as `(Demo)`.
