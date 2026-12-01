import { LanguageCode, Specialty } from '../types';

export interface AiReply {
  text: string;
  hindiSummary?: string;
  urgency: 'normal' | 'caution' | 'emergency' | 'mental-crisis';
  recommendedSpecialty?: Specialty;
  emergencyCategory?: string;
  suggestedActionLabel?: string;
  suggestedRoute?: string;
}

const EMERGENCY_TERMS = [
  'chest pain',
  'heart attack',
  'cant breathe',
  "can't breathe",
  'cannot breathe',
  'difficulty breathing',
  'breathless',
  'severe bleeding',
  'unconscious',
  'fainted',
  'stroke',
  'paralysis',
  'seizure',
  'choking',
  'poison',
  'burn',
  'accident',
  'सीने में दर्द',
  'सांस नहीं',
  'बेहोश',
  'खून बह',
];

const CRISIS_TERMS = [
  'suicide',
  'kill myself',
  'end my life',
  'self harm',
  'self-harm',
  'want to die',
  'no reason to live',
  'आत्महत्या',
  'मरना चाहता',
  'मरना चाहती',
];

export function evaluateSaathiQuery(rawInput: string, lang: LanguageCode): AiReply {
  const q = rawInput.toLowerCase().trim();
  const isHindi = lang === 'hi' || /[\u0900-\u097F]/.test(rawInput);

  if (CRISIS_TERMS.some((term) => q.includes(term))) {
    return {
      urgency: 'mental-crisis',
      recommendedSpecialty: 'Psychiatrist',
      suggestedActionLabel: 'Open Crisis Help (14416 / 112)',
      suggestedRoute: '/mental-wellness',
      text: isHindi
        ? 'आपकी बात सुनकर मुझे चिंता हो रही है — आप अकेले नहीं हैं और अभी मानवीय सहायता उपलब्ध है। कृपया तुरंत भारत की 24/7 मुफ्त मानसिक स्वास्थ्य हेल्पलाइन Tele-MANAS (14416) या आपातकालीन नंबर 112 पर कॉल करें, या अपने किसी करीबी व्यक्ति के पास जाएं।'
        : 'I hear that you are going through a very difficult moment, and your safety matters deeply. Please do not stay alone — reach out right now to a trusted person near you and call India’s free 24/7 Tele-MANAS helpline at 14416 or emergency services at 112.',
      hindiSummary:
        'तुरंत मदद लें: Tele-MANAS 14416 (मुफ्त 24/7) या 112 पर कॉल करें। कृपया किसी विश्वसनीय व्यक्ति से तुरंत जुड़ें।',
    };
  }

  if (EMERGENCY_TERMS.some((term) => q.includes(term))) {
    const isHeart = q.includes('chest') || q.includes('heart') || q.includes('सीने');
    const isNeuro = q.includes('stroke') || q.includes('seizure') || q.includes('unconscious') || q.includes('बेहोश');
    const specialty: Specialty = isHeart
      ? 'Cardiologist'
      : isNeuro
        ? 'Neurologist'
        : 'General Physician';

    return {
      urgency: 'emergency',
      recommendedSpecialty: specialty,
      emergencyCategory: isHeart ? 'Severe chest pain' : isNeuro ? 'Unconsciousness' : 'Urgent Emergency',
      suggestedActionLabel: 'Open Emergency SOS (Call 112)',
      suggestedRoute: '/emergency',
      text: isHindi
        ? 'चेतावनी: आपके बताए लक्षण गंभीर या जानलेवा हो सकते हैं। कृपया चैट पर निर्भर न रहें — तुरंत भारत के आपातकालीन नंबर 112 या एम्बुलेंस 108 पर कॉल करें और नजदीकी अस्पताल पहुंचें।'
        : 'URGENT CARE WARNING: The symptoms you mentioned could be a medical emergency. Do not wait or rely on chat — please call India Emergency 112 or Ambulance 108 immediately, or go to the nearest emergency hospital right away.',
      hindiSummary:
        'आपातकालीन चेतावनी: तुरंत 112 या 108 पर कॉल करें। नजदीकी अस्पताल जाएं।',
    };
  }

  if (q.includes('headache') || q.includes('सिरदर्द') || q.includes('migraine')) {
    return {
      urgency: 'caution',
      recommendedSpecialty: 'General Physician',
      suggestedActionLabel: 'Match with Physician / Neurologist',
      suggestedRoute: '/doctors',
      text: isHindi
        ? 'सिरदर्द के सामान्य कारणों में पानी की कमी, नींद की कमी, तनाव, स्क्रीन थकान या आंखों पर जोर शामिल हो सकते हैं (यह निदान नहीं है)। साफ पानी पिएं, शांत जगह आराम करें। यदि अचानक बहुत तेज सिरदर्द, धुंधला दिखना, बुखार या गर्दन में अकड़न हो तो तुरंत डॉक्टर से मिलें।'
        : 'Common non-emergency reasons for a headache can include dehydration, lack of sleep, eye strain, skipped meals, or stress (this is educational information, not a diagnosis). Resting in a quiet room and drinking water often helps mild tension. Please see a qualified doctor promptly if the headache is sudden and severe, follows an injury, or comes with fever, vision changes, or neck stiffness.',
      hindiSummary:
        'सामान्य कारण: पानी की कमी, तनाव या नींद की कमी। तेज दर्द, बुखार या धुंधलेपन में तुरंत डॉक्टर को दिखाएं।',
    };
  }

  if (q.includes('sleep') || q.includes('insomnia') || q.includes('नींद')) {
    return {
      urgency: 'normal',
      recommendedSpecialty: 'General Physician',
      suggestedActionLabel: 'Try 2-Min Breathing & Sleep Tips',
      suggestedRoute: '/mental-wellness',
      text: isHindi
        ? 'बेहतर नींद के लिए: रोज़ एक ही समय सोने-जागने की आदत बनाएं, सोने से 45 मिनट पहले मोबाइल स्क्रीन कम करें, शाम को चाय/कॉफी न लें और हल्का गुनगुना पानी या गहरी सांस का अभ्यास करें। यदि 2-3 हफ्तों से लगातार नींद न आए तो डॉक्टर से सलाह लें।'
        : 'Helpful habits for better sleep include keeping a consistent bedtime and wake time, dimming screens 45 minutes before bed, avoiding caffeine late in the afternoon, and doing a 2-minute slow breathing routine. If sleeplessness continues for weeks or affects daytime safety, consult a qualified physician.',
      hindiSummary:
        'सोने का नियमित समय रखें, सोने से पहले फोन कम चलाएं, और 2-मिनट श्वास अभ्यास करें।',
    };
  }

  if (q.includes('eat') || q.includes('diet') || q.includes('food') || q.includes('nutrition') || q.includes('खाना') || q.includes('भोजन')) {
    return {
      urgency: 'normal',
      suggestedActionLabel: 'View Nutrition Guides',
      suggestedRoute: '/awareness',
      text: isHindi
        ? 'स्वस्थ संतुलित आहार के लिए अपनी थाली का आधा हिस्सा हरी और मौसमी सब्जियों से, एक-चौथाई दाल/अंकुरित अनाज/दही जैसे प्रोटीन से, और एक-चौथाई रोटी या साबुत अनाज से भरें। साफ पानी पिएं और ज्यादा नमक व तला भोजन कम करें।'
        : 'A practical balanced plate (inspired by ICMR-NIN guidelines) fills half your meal with colorful seasonal vegetables, a quarter with protein such as dal, curd, paneer, eggs, or sprouts, and a quarter with whole grains like roti or brown rice. Drink safe water regularly and limit excess salt, sugar, and deep-fried foods.',
      hindiSummary:
        '50% मौसमी सब्जियां, 25% दाल/प्रोटीन, 25% साबुत अनाज और पर्याप्त साफ पानी लें।',
    };
  }

  if (q.includes('stress') || q.includes('anxious') || q.includes('anxiety') || q.includes('sad') || q.includes('तनाव') || q.includes('चिंता')) {
    return {
      urgency: 'normal',
      recommendedSpecialty: 'Psychiatrist',
      suggestedActionLabel: 'Open Mental Wellness & Mind Games',
      suggestedRoute: '/mental-wellness',
      text: isHindi
        ? 'तनाव कम करने के लिए 4-7-8 गहरी सांस लें, 10 मिनट खुले में टहलें और किसी विश्वसनीय मित्र या परिवारजन से बात करें। आप हमारे मानसिक स्वास्थ्य केंद्र में माइंड गेम्स और जर्नल का उपयोग कर सकते हैं, या मुफ्त 24/7 Tele-MANAS (14416) पर बात कर सकते हैं।'
        : 'When stress builds up, slow breathing (inhale 4s, hold 7s, exhale 8s), a short walk outdoors, writing thoughts privately, or talking with someone you trust can help ground you. You can try our Mental Wellness exercises and calming Mind Games, or call Tele-MANAS (14416) anytime for free professional support.',
      hindiSummary:
        '4-7-8 श्वास तकनीक आजमाएं या Tele-MANAS 14416 पर निःशुल्क विशेषज्ञ सहायता लें।',
    };
  }

  if (q.includes('visit a doctor') || q.includes('when should') || q.includes('डॉक्टर') || q.includes('fever') || q.includes('बुखार')) {
    return {
      urgency: 'caution',
      recommendedSpecialty: 'General Physician',
      suggestedActionLabel: 'Find Nearby Doctors',
      suggestedRoute: '/doctors',
      text: isHindi
        ? 'डॉक्टर से तब जरूर मिलें जब बुखार 2-3 दिन से ज्यादा रहे, लक्षण बढ़ते जाएं, दर्द रोज़मर्रा के काम रोके, या कोई पुरानी बीमारी (BP/शुगर) हो। मैं न तो डॉक्टर हूं और न ही निदान करता हूं — सही जांच के लिए योग्य डॉक्टर से परामर्श सबसे सुरक्षित कदम है।'
        : 'You should consult a qualified doctor when symptoms last longer than 2–3 days, keep worsening, interfere with eating/sleeping, or if you have existing conditions like diabetes, high blood pressure, pregnancy, or are caring for an infant or elderly person. Note: I am an educational AI companion, not a doctor, and cannot diagnose conditions or prescribe medicines.',
      hindiSummary:
        'लक्षण 2-3 दिन से अधिक रहें या बढ़ें तो योग्य डॉक्टर से जांच कराएं।',
    };
  }

  return {
    urgency: 'normal',
    recommendedSpecialty: 'General Physician',
    suggestedActionLabel: 'Use AI Health Navigator',
    suggestedRoute: '/doctors',
    text: isHindi
      ? `मैं साथी AI (डेमो शिक्षा मोड) हूं। आपने "${rawInput}" के बारे में पूछा। सामान्य स्वास्थ्य जानकारी के लिए: पर्याप्त पानी पिएं, आराम करें और लक्षणों को नोट करें। कृपया ध्यान दें कि मैं डॉक्टर नहीं हूं और कोई निदान या दवा की सलाह नहीं दे सकता। यदि समस्या बनी रहे तो "डॉक्टर खोजें" से उपयुक्त विशेषज्ञ चुनें।`
      : `Thank you for asking about "${rawInput}". In this demonstration AI mode, I can share general wellness guidance: note how long the concern has lasted, stay hydrated, rest, and avoid self-medicating. Remember, I am an AI companion — not a doctor — and cannot provide a medical diagnosis or prescribe dosages. If symptoms persist or worry you, please consult a qualified General Physician or relevant specialist.`,
    hindiSummary:
      'मैं शैक्षिक स्वास्थ्य साथी हूं (निदान नहीं करता)। लगातार लक्षणों के लिए योग्य डॉक्टर से मिलें।',
  };
}

export function matchSpecialtyFromConcern(concern: string): {
  specialty: Specialty;
  reason: string;
} {
  const c = concern.toLowerCase();
  if (c.includes('heart') || c.includes('chest') || c.includes('bp') || c.includes('palpitation')) {
    return {
      specialty: 'Cardiologist',
      reason: 'Heart, blood pressure, or chest-related concerns are typically evaluated by a Cardiologist (seek 112 immediately if severe chest pain occurs).',
    };
  }
  if (c.includes('skin') || c.includes('rash') || c.includes('acne') || c.includes('itch')) {
    return {
      specialty: 'Dermatologist',
      reason: 'Skin, hair, rash, or itching concerns are generally reviewed by a Dermatologist.',
    };
  }
  if (c.includes('period') || c.includes('pregnan') || c.includes('women') || c.includes('pcos') || c.includes('gyne')) {
    return {
      specialty: 'Gynecologist',
      reason: 'Menstrual, pregnancy, or women’s reproductive wellness concerns are guided by a Gynecologist.',
    };
  }
  if (c.includes('child') || c.includes('baby') || c.includes('infant') || c.includes('kid')) {
    return {
      specialty: 'Pediatrician',
      reason: 'Children and infant health questions are best assessed by a Pediatrician.',
    };
  }
  if (c.includes('tooth') || c.includes('teeth') || c.includes('gum') || c.includes('dental')) {
    return {
      specialty: 'Dentist',
      reason: 'Tooth, gum, or oral pain concerns are handled by a Dentist.',
    };
  }
  if (c.includes('bone') || c.includes('joint') || c.includes('knee') || c.includes('back') || c.includes('fracture')) {
    return {
      specialty: 'Orthopedic',
      reason: 'Bone, joint, spine, or sprain concerns are typically evaluated by an Orthopedic specialist.',
    };
  }
  if (c.includes('migraine') || c.includes('nerve') || c.includes('numb') || c.includes('seizure') || c.includes('dizzy')) {
    return {
      specialty: 'Neurologist',
      reason: 'Nerve, persistent severe headache, dizziness, or seizure-related evaluations are handled by a Neurologist.',
    };
  }
  if (c.includes('stress') || c.includes('depress') || c.includes('anxi') || c.includes('mental') || c.includes('panic')) {
    return {
      specialty: 'Psychiatrist',
      reason: 'Emotional distress, anxiety, or sleep/mood support can be discussed with a Psychiatrist or clinical psychologist.',
    };
  }
  if (c.includes('eye') || c.includes('vision') || c.includes('blur') || c.includes('sight')) {
    return {
      specialty: 'Ophthalmologist',
      reason: 'Vision, eye redness, or eye discomfort concerns are examined by an Ophthalmologist.',
    };
  }
  return {
    specialty: 'General Physician',
    reason: 'A General Physician is the best starting point to evaluate general symptoms and guide specialist referrals if needed.',
  };
}

export interface LiveAiReply extends AiReply {
  isLive: boolean;
  model?: string;
}

export async function askSaathiLiveAi(params: {
  message: string;
  language: LanguageCode;
  mode?: 'health' | 'mental' | 'symptoms';
  patientContext?: string;
}): Promise<LiveAiReply> {
  const localBaseline = evaluateSaathiQuery(params.message, params.language);
  if (localBaseline.urgency === 'emergency' || localBaseline.urgency === 'mental-crisis') {
    return { ...localBaseline, isLive: false };
  }

  try {
    const res = await fetch('http://127.0.0.1:4000/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      return { ...localBaseline, isLive: false };
    }
    const data = (await res.json()) as {
      text?: string;
      urgency?: AiReply['urgency'];
      model?: string;
      source?: string;
    };
    if (!data.text) {
      return { ...localBaseline, isLive: false };
    }
    return {
      ...localBaseline,
      text: data.text,
      urgency: data.urgency || localBaseline.urgency,
      isLive: data.source === 'gemini-live',
      model: data.model,
    };
  } catch {
    return { ...localBaseline, isLive: false };
  }
}

export async function verifyReportWithLiveAi(params: {
  title: string;
  type: string;
  notes: string;
  imageBase64?: string;
  mimeType?: string;
}): Promise<{
  aiVerificationStatus: string;
  aiPlainExplanation: string;
  isLive: boolean;
}> {
  try {
    const res = await fetch('http://127.0.0.1:4000/api/ai/verify-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        aiVerificationStatus?: string;
        aiPlainExplanation?: string;
      };
      if (data.aiPlainExplanation) {
        return {
          aiVerificationStatus: data.aiVerificationStatus || 'Verified via Live Gemini AI',
          aiPlainExplanation: data.aiPlainExplanation,
          isLive: true,
        };
      }
    }
  } catch {
    // Fallback below
  }

  return {
    aiVerificationStatus: 'Verified Readable Format (Demo)',
    aiPlainExplanation:
      'Educational Demo Summary: Document saved cleanly. Common lab values and prescriptions should always be reviewed directly with a qualified physician — do not self-diagnose from reports.',
    isLive: false,
  };
}
