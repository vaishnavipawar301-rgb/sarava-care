import { LanguageCode } from '../types';

export interface LanguageMeta {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  speechLang: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', speechLang: 'en-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLang: 'hi-IN' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', speechLang: 'bn-IN' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', speechLang: 'ta-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', speechLang: 'te-IN' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', speechLang: 'mr-IN' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', speechLang: 'gu-IN' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speechLang: 'kn-IN' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', speechLang: 'ml-IN' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', speechLang: 'pa-IN' },
];

export interface UIStrings {
  brandName: string;
  tagline: string;
  navHome: string;
  navAi: string;
  navDoctors: string;
  navMental: string;
  navEmergency: string;
  navMedicine: string;
  navRecords: string;
  navAwareness: string;
  navProfile: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  btnTalkAi: string;
  btnFindDoctor: string;
  btnEmergency: string;
  emergencyFlag: string;
  lowDataMode: string;
  blindMode: string;
  elderlyMode: string;
  demoNotice: string;
  aiGreeting: string;
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: {
    brandName: 'Sarva Care',
    tagline: 'Complete Health Companion',
    navHome: 'Home',
    navAi: 'Saathi AI Agent',
    navDoctors: 'Find Doctors',
    navMental: 'Mental Wellness',
    navEmergency: 'Emergency Help',
    navMedicine: 'Medicine Guide',
    navRecords: 'Health Records',
    navAwareness: 'Health Awareness',
    navProfile: 'My Profile',
    heroTitle: 'Your Health, Just One Click Away.',
    heroSubtitle:
      'Smart AI healthcare, mental wellness, emergency SOS, QR Health ID, and low-data rural medical assistance for everyone.',
    searchPlaceholder: 'What health support do you need today?',
    btnTalkAi: 'Talk to Saathi AI',
    btnFindDoctor: 'Find a Doctor',
    btnEmergency: 'Emergency Help',
    emergencyFlag: 'SOS Flag',
    lowDataMode: 'Low-Internet Mode',
    blindMode: 'Blind Voice Assist',
    elderlyMode: 'Elderly Large UI',
    demoNotice:
      'Demonstration Mode: Sample doctors, ambulances, medicine stock, and AI responses are educational demos — not a medical diagnosis.',
    aiGreeting:
      'Namaste! I am Saathi AI, your 24/7 companion on Sarva Care. Ask me any health question by typing or using your voice.',
  },
  hi: {
    brandName: 'सर्व केयर (Sarva Care)',
    tagline: 'संपूर्ण स्वास्थ्य साथी',
    navHome: 'होम',
    navAi: 'साथी AI एजेंट',
    navDoctors: 'डॉक्टर खोजें',
    navMental: 'मानसिक स्वास्थ्य',
    navEmergency: 'आपातकालीन मदद',
    navMedicine: 'दवा गाइड',
    navRecords: 'हेल्थ रिकॉर्ड',
    navAwareness: 'स्वास्थ्य जागरूकता',
    navProfile: 'मेरी प्रोफ़ाइल',
    heroTitle: 'आपका स्वास्थ्य, बस एक क्लिक दूर।',
    heroSubtitle:
      'सभी के लिए स्मार्ट AI स्वास्थ्य सहायता, मानसिक देखभाल, आपातकालीन SOS, QR हेल्थ ID और कम-इंटरनेट ग्रामीण सेवा।',
    searchPlaceholder: 'आज आपको किस स्वास्थ्य सहायता की ज़रूरत है?',
    btnTalkAi: 'साथी AI से बात करें',
    btnFindDoctor: 'डॉक्टर खोजें',
    btnEmergency: 'आपातकालीन मदद',
    emergencyFlag: 'SOS फ्लैग',
    lowDataMode: 'कम-इंटरनेट मोड',
    blindMode: 'दृष्टिबाधित आवाज़ सहायता',
    elderlyMode: 'बुजुर्ग बड़ा UI',
    demoNotice:
      'डेमो मोड: डॉक्टर, एम्बुलेंस, दवा और AI जानकारी केवल शिक्षा और प्रदर्शन के लिए हैं — यह चिकित्सीय निदान नहीं है।',
    aiGreeting:
      'नमस्ते! मैं साथी AI हूँ, सर्व केयर पर आपका 24/7 स्वास्थ्य साथी। लिखकर या बोलकर अपना स्वास्थ्य प्रश्न पूछें।',
  },
  bn: {
    brandName: 'সর্ব কেয়ার (Sarva Care)',
    tagline: 'সম্পূর্ণ স্বাস্থ্য সঙ্গী',
    navHome: 'হোম',
    navAi: 'সাথী AI এজেন্ট',
    navDoctors: 'ডাক্তার খুঁজুন',
    navMental: 'মানসিক স্বাস্থ্য',
    navEmergency: 'জরুরি সাহায্য',
    navMedicine: 'ওষুধ গাইড',
    navRecords: 'স্বাস্থ্য রেকর্ড',
    navAwareness: 'স্বাস্থ্য সচেতনতা',
    navProfile: 'আমার প্রোফাইল',
    heroTitle: 'আপনার স্বাস্থ্য, মাত্র এক ক্লিক দূরে।',
    heroSubtitle:
      'সবার জন্য স্মার্ট AI স্বাস্থ্যসেবা, মানসিক সুস্থতা, জরুরি SOS, QR হেলথ ID এবং কম-ইন্টারনেট গ্রামীণ সহায়তা।',
    searchPlaceholder: 'আজ আপনার কী স্বাস্থ্য সহায়তা প্রয়োজন?',
    btnTalkAi: 'সাথী AI-এর সাথে কথা বলুন',
    btnFindDoctor: 'ডাক্তার খুঁজুন',
    btnEmergency: 'জরুরি সাহায্য',
    emergencyFlag: 'SOS ফ্ল্যাগ',
    lowDataMode: 'লো-ডেটা মোড',
    blindMode: 'ভয়েস সহায়তা',
    elderlyMode: 'বয়স্কদের বড় UI',
    demoNotice:
      'ডেমো মোড: নমুনা ডাক্তার, অ্যাম্বুলেন্স এবং AI তথ্য শুধুমাত্র শিক্ষামূলক প্রদর্শনের জন্য।',
    aiGreeting:
      'নমস্কার! আমি সাথী AI। টাইপ করে বা ভয়েস ব্যবহার করে আপনার স্বাস্থ্য প্রশ্ন জিজ্ঞাসা করুন।',
  },
  ta: {
    brandName: 'சர்வா கேர் (Sarva Care)',
    tagline: 'முழுமையான ஆரோக்கியத் துணை',
    navHome: 'முகப்பு',
    navAi: 'சாத்தி AI உதவியாளர்',
    navDoctors: 'மருத்துவர்கள்',
    navMental: 'மன நலம்',
    navEmergency: 'அவசர உதவி',
    navMedicine: 'மருந்து வழிகாட்டி',
    navRecords: 'சுகாதார பதிவுகள்',
    navAwareness: 'விழிப்புணர்வு',
    navProfile: 'என் சுயவிவரம்',
    heroTitle: 'உங்கள் ஆரோக்கியம், ஒரு கிளிக் தூரத்தில்.',
    heroSubtitle:
      'அனைவருக்கும் AI சுகாதார வழிகாட்டல், மன நலம், அவசர SOS, QR ஹெல்த் ID மற்றும் குறைந்த இணைய கிராமப்புற சேவை.',
    searchPlaceholder: 'இன்று உங்களுக்கு என்ன சுகாதார உதவி தேவை?',
    btnTalkAi: 'சாத்தி AI உடன் பேசுங்கள்',
    btnFindDoctor: 'மருத்துவரைத் தேடு',
    btnEmergency: 'அவசர உதவி',
    emergencyFlag: 'SOS கொடி',
    lowDataMode: 'குறைந்த டேட்டா',
    blindMode: 'குரல் வழிகாட்டி',
    elderlyMode: 'பெரிய எழுத்து',
    demoNotice:
      'டெமோ முறை: மாதிரி மருத்துவர்கள் மற்றும் AI பதில்கள் கல்வி நோக்கத்திற்காக மட்டுமே.',
    aiGreeting:
      'வணக்கம்! நான் சாத்தி AI. தட்டச்சு செய்தோ குரல் மூலமாகவோ உங்கள் சுகாதார கேள்வியைக் கேளுங்கள்.',
  },
  te: {
    brandName: 'సర్వ కేర్ (Sarva Care)',
    tagline: 'సంపూర్ణ ఆరోగ్య సహచరుడు',
    navHome: 'హోమ్',
    navAi: 'సాథీ AI ఏజెంట్',
    navDoctors: 'డాక్టర్లను కనుగొనండి',
    navMental: 'మానసిక ఆరోగ్యం',
    navEmergency: 'అత్యవసర సహాయం',
    navMedicine: 'మందుల గైడ్',
    navRecords: 'ఆరోగ్య రికార్డులు',
    navAwareness: 'ఆరోగ్య అవగాహన',
    navProfile: 'నా ప్రొఫైల్',
    heroTitle: 'మీ ఆరోగ్యం, ఒక్క క్లిక్ దూరంలో.',
    heroSubtitle:
      'అందరికీ స్మార్ట్ AI ఆరోగ్య సహాయం, మానసిక ఆరోగ్యం, అత్యవసర SOS, QR హెల్త్ ID మరియు లో-డేటా గ్రామీణ సేవ.',
    searchPlaceholder: 'ఈరోజు మీకు ఏ ఆరోగ్య సహాయం కావాలి?',
    btnTalkAi: 'సాథీ AI తో మాట్లాడండి',
    btnFindDoctor: 'డాక్టర్‌ను కనుగొనండి',
    btnEmergency: 'అత్యవసర సహాయం',
    emergencyFlag: 'SOS ఫ్లాగ్',
    lowDataMode: 'లో-ఇంటర్నెట్ మోడ్',
    blindMode: 'వాయిస్ సహాయం',
    elderlyMode: 'పెద్ద UI మోడ్',
    demoNotice:
      'డెమో మోడ్: నమూనా డాక్టర్లు మరియు AI సమాచారం విద్యా ప్రదర్శన కోసం మాత్రమే.',
    aiGreeting:
      'నమస్కారం! నేను సాథీ AI. మీ ఆరోగ్య సందేహాన్ని టైప్ చేసి లేదా వాయిస్ ద్వారా అడగండి.',
  },
  mr: {
    brandName: 'सर्व केअर (Sarva Care)',
    tagline: 'संपूर्ण आरोग्य साथी',
    navHome: 'मुख्यपृष्ठ',
    navAi: 'साथी AI एजंट',
    navDoctors: 'डॉक्टर शोधा',
    navMental: 'मानसिक आरोग्य',
    navEmergency: 'आपत्कालीन मदत',
    navMedicine: 'औषध मार्गदर्शक',
    navRecords: 'आरोग्य नोंदी',
    navAwareness: 'आरोग्य जनजागृती',
    navProfile: 'माझे प्रोफाइल',
    heroTitle: 'तुमचे आरोग्य, फक्त एका क्लिकवर.',
    heroSubtitle:
      'सर्वांसाठी स्मार्ट AI आरोग्य मदत, मानसिक स्वास्थ्य, आपत्कालीन SOS, QR हेल्थ ID आणि कमी-इंटरनेट ग्रामीण सेवा.',
    searchPlaceholder: 'आज तुम्हाला कोणती आरोग्य मदत हवी आहे?',
    btnTalkAi: 'साथी AI शी बोला',
    btnFindDoctor: 'डॉक्टर शोधा',
    btnEmergency: 'आपत्कालीन मदत',
    emergencyFlag: 'SOS ध्वज',
    lowDataMode: 'कमी-डेटा मोड',
    blindMode: 'दृष्टिहीन आवाज मदत',
    elderlyMode: 'ज्येष्ठ मोठा UI',
    demoNotice:
      'डेमो मोड: नमुना डॉक्टर व AI उत्तरे केवळ माहितीसाठी आहेत — वैद्यकीय निदान नाही.',
    aiGreeting:
      'नमस्कार! मी साथी AI आहे. टाइप करून किंवा बोलून तुमचा आरोग्य प्रश्न विचारा.',
  },
  gu: {
    brandName: 'સર્વ કેર (Sarva Care)',
    tagline: 'સંપૂર્ણ આરોગ્ય સાથી',
    navHome: 'હોમ',
    navAi: 'સાથી AI એજન્ટ',
    navDoctors: 'ડૉક્ટર શોધો',
    navMental: 'માનસિક સ્વાસ્થ્ય',
    navEmergency: 'કટોકટી મદદ',
    navMedicine: 'દવા માર્ગદર્શિકા',
    navRecords: 'હેલ્થ રેકોર્ડ્સ',
    navAwareness: 'આરોગ્ય જાગૃતિ',
    navProfile: 'મારી પ્રોફાઇલ',
    heroTitle: 'તમારું સ્વાસ્થ્ય, માત્ર એક ક્લિક દૂર.',
    heroSubtitle:
      'દરેક માટે સ્માર્ટ AI આરોગ્ય મદદ, માનસિક સુખાકારી, કટોકટી SOS, QR હેલ્થ ID અને લો-ડેટા ગ્રામીણ સેવા.',
    searchPlaceholder: 'આજે તમને કઈ આરોગ્ય સહાયની જરૂર છે?',
    btnTalkAi: 'સાથી AI સાથે વાત કરો',
    btnFindDoctor: 'ડૉક્ટર શોધો',
    btnEmergency: 'કટોકટી મદદ',
    emergencyFlag: 'SOS ફ્લેગ',
    lowDataMode: 'લો-ઇન્ટરનેટ મોડ',
    blindMode: 'વૉઇસ સહાય',
    elderlyMode: 'વડીલ મોટું UI',
    demoNotice:
      'ડેમો મોડ: નમૂનાના ડૉક્ટરો અને AI જવાબો માત્ર શૈક્ષણિક હેતુ માટે છે.',
    aiGreeting:
      'નમસ્તે! હું સાથી AI છું. ટાઇપ કરીને અથવા બોલીને તમારો સ્વાસ્થ્ય પ્રશ્ન પૂછો.',
  },
  kn: {
    brandName: 'ಸರ್ವ ಕೇರ್ (Sarva Care)',
    tagline: 'ಸಂಪೂರ್ಣ ಆರೋಗ್ಯ ಸಂಗಾತಿ',
    navHome: 'ಮುಖಪುಟ',
    navAi: 'ಸಾಥಿ AI ಏಜೆಂಟ್',
    navDoctors: 'ವೈದ್ಯರನ್ನು ಹುಡುಕಿ',
    navMental: 'ಮಾನಸಿಕ ಆರೋಗ್ಯ',
    navEmergency: 'ತುರ್ತು ಸಹಾಯ',
    navMedicine: 'ಔಷಧ ಮಾರ್ಗದರ್ಶಿ',
    navRecords: 'ಆರೋಗ್ಯ ದಾಖಲೆಗಳು',
    navAwareness: 'ಆರೋಗ್ಯ ಅರಿವು',
    navProfile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    heroTitle: 'ನಿಮ್ಮ ಆರೋಗ್ಯ, ಕೇವಲ ಒಂದು ಕ್ಲಿಕ್ ದೂರದಲ್ಲಿ.',
    heroSubtitle:
      'ಎಲ್ಲರಿಗೂ ಸ್ಮಾರ್ಟ್ AI ಆರೋಗ್ಯ ಸಹಾಯ, ಮಾನಸಿಕ ಆರೋಗ್ಯ, ತುರ್ತು SOS, QR ಹೆಲ್ತ್ ID ಮತ್ತು ಕಡಿಮೆ-ಇಂಟರ್ನೆಟ್ ಗ್ರಾಮೀಣ ಸೇವೆ.',
    searchPlaceholder: 'ಇಂದು ನಿಮಗೆ ಯಾವ ಆರೋಗ್ಯ ಸಹಾಯ ಬೇಕು?',
    btnTalkAi: 'ಸಾಥಿ AI ಜೊತೆ ಮಾತನಾಡಿ',
    btnFindDoctor: 'ವೈದ್ಯರನ್ನು ಹುಡುಕಿ',
    btnEmergency: 'ತುರ್ತು ಸಹಾಯ',
    emergencyFlag: 'SOS ಫ್ಲ್ಯಾಗ್',
    lowDataMode: 'ಕಡಿಮೆ-ಡೇಟಾ ಮೋಡ್',
    blindMode: 'ಧ್ವನಿ ಸಹಾಯ',
    elderlyMode: 'ಹಿರಿಯರ ದೊಡ್ಡ UI',
    demoNotice:
      'ಡೆಮೊ ಮೋಡ್: ಮಾದರಿ ವೈದ್ಯರು ಮತ್ತು AI ಮಾಹಿತಿಯು ಕೇವಲ ಶೈಕ್ಷಣಿಕ ಪ್ರದರ್ಶನಕ್ಕಾಗಿ ಮಾತ್ರ.',
    aiGreeting:
      'ನಮಸ್ಕಾರ! ನಾನು ಸಾಥಿ AI. ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಧ್ವನಿಯ ಮೂಲಕ ನಿಮ್ಮ ಆರೋಗ್ಯ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ.',
  },
  ml: {
    brandName: 'സർവ്വ കെയർ (Sarva Care)',
    tagline: 'സമ്പൂർണ്ണ ആരോഗ്യ സഹായി',
    navHome: 'ഹോം',
    navAi: 'സാത്തി AI ഏജന്റ്',
    navDoctors: 'ഡോക്ടർമാരെ കണ്ടെത്തുക',
    navMental: 'മാനസികാരോഗ്യം',
    navEmergency: 'അടിയന്തര സഹായം',
    navMedicine: 'മരുന്ന് ഗൈഡ്',
    navRecords: 'ആരോഗ്യ രേഖകൾ',
    navAwareness: 'ആരോഗ്യ അവബോധം',
    navProfile: 'എന്റെ പ്രൊഫൈൽ',
    heroTitle: 'നിങ്ങളുടെ ആരോഗ്യം, ഒരു ക്ലിക്ക് അകലെ.',
    heroSubtitle:
      'എല്ലാവർക്കുമായി സ്മാർട്ട് AI ആരോഗ്യ സഹായം, മാനസികാരോഗ്യം, അടിയന്തര SOS, QR ഹെൽത്ത് ID, ലോ-ഡാറ്റ ഗ്രാമീണ സേവനം.',
    searchPlaceholder: 'ഇന്ന് നിങ്ങൾക്ക് എന്ത് ആരോഗ്യ സഹായമാണ് വേണ്ടത്?',
    btnTalkAi: 'സാത്തി AI-യോട് സംസാരിക്കൂ',
    btnFindDoctor: 'ഡോക്ടറെ കണ്ടെത്തുക',
    btnEmergency: 'അടിയന്തര സഹായം',
    emergencyFlag: 'SOS ഫ്ലാഗ്',
    lowDataMode: 'ലോ-ഇന്റർനെറ്റ് മോഡ്',
    blindMode: 'വോയിസ് സഹായം',
    elderlyMode: 'വലിയ UI മോഡ്',
    demoNotice:
      'ഡെമോ മോഡ്: സാമ്പിൾ ഡോക്ടർമാരും AI വിവരങ്ങളും വിദ്യാഭ്യാസ ആവശ്യങ്ങൾക്ക് മാത്രമുള്ളതാണ്.',
    aiGreeting:
      'നമസ്കാരം! ഞാൻ സാത്തി AI ആണ്. ടൈപ്പ് ചെയ്തോ ശബ്ദത്തിലൂടെയോ ആരോഗ്യ സംശയങ്ങൾ ചോദിക്കൂ.',
  },
  pa: {
    brandName: 'ਸਰਵ ਕੇਅਰ (Sarva Care)',
    tagline: 'ਸੰਪੂਰਨ ਸਿਹਤ ਸਾਥੀ',
    navHome: 'ਹੋਮ',
    navAi: 'ਸਾਥੀ AI ਏਜੰਟ',
    navDoctors: 'ਡਾਕਟਰ ਲੱਭੋ',
    navMental: 'ਮਾਨਸਿਕ ਸਿਹਤ',
    navEmergency: 'ਐਮਰਜੈਂਸੀ ਮਦਦ',
    navMedicine: 'ਦਵਾਈ ਗਾਈਡ',
    navRecords: 'ਸਿਹਤ ਰਿਕਾਰਡ',
    navAwareness: 'ਸਿਹਤ ਜਾਗਰੂਕਤਾ',
    navProfile: 'ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ',
    heroTitle: 'ਤੁਹਾਡੀ ਸਿਹਤ, ਸਿਰਫ਼ ਇੱਕ ਕਲਿੱਕ ਦੂਰ।',
    heroSubtitle:
      'ਸਭ ਲਈ ਸਮਾਰਟ AI ਸਿਹਤ ਮਦਦ, ਮਾਨਸਿਕ ਤੰਦਰੁਸਤੀ, ਐਮਰਜੈਂਸੀ SOS, QR ਹੈਲਥ ID ਅਤੇ ਘੱਟ-ਇੰਟਰਨੈੱਟ ਪੇਂਡੂ ਸੇਵਾ।',
    searchPlaceholder: 'ਅੱਜ ਤੁਹਾਨੂੰ ਕਿਹੜੀ ਸਿਹਤ ਮਦਦ ਦੀ ਲੋੜ ਹੈ?',
    btnTalkAi: 'ਸਾਥੀ AI ਨਾਲ ਗੱਲ ਕਰੋ',
    btnFindDoctor: 'ਡਾਕਟਰ ਲੱਭੋ',
    btnEmergency: 'ਐਮਰਜੈਂਸੀ ਮਦਦ',
    emergencyFlag: 'SOS ਫਲੈਗ',
    lowDataMode: 'ਘੱਟ-ਡਾਟਾ ਮੋਡ',
    blindMode: 'ਆਵਾਜ਼ ਸਹਾਇਤਾ',
    elderlyMode: 'ਬਜ਼ੁਰਗ ਵੱਡਾ UI',
    demoNotice:
      'ਡੈਮੋ ਮੋਡ: ਨਮੂਨਾ ਡਾਕਟਰ ਅਤੇ AI ਜਾਣਕਾਰੀ ਸਿਰਫ਼ ਸਿੱਖਿਆ ਲਈ ਹੈ — ਇਹ ਡਾਕਟਰੀ ਜਾਂਚ ਨਹੀਂ ਹੈ।',
    aiGreeting:
      'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਸਾਥੀ AI ਹਾਂ। ਟਾਈਪ ਕਰਕੇ ਜਾਂ ਬੋਲ ਕੇ ਆਪਣਾ ਸਿਹਤ ਸਵਾਲ ਪੁੱਛੋ।',
  },
};
