export type LanguageCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'ta'
  | 'te'
  | 'mr'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa';

export type Specialty =
  | 'General Physician'
  | 'Cardiologist'
  | 'Dermatologist'
  | 'Gynecologist'
  | 'Pediatrician'
  | 'Dentist'
  | 'Orthopedic'
  | 'Neurologist'
  | 'Psychiatrist'
  | 'Ophthalmologist';

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  allergies: string;
  conditions: string;
  abhaDemoId: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  isElderly?: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: Specialty;
  qualification: string;
  experienceYears: number;
  hospitalName: string;
  address: string;
  city: string;
  phone: string;
  timings: string;
  feeInr: number;
  modes: ('Online Video' | 'In-Clinic')[];
  availableToday: boolean;
  languages: string[];
  lat: number;
  lng: number;
  emergencyOnCall?: boolean;
  emergencyConditionTag?: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: Specialty;
  hospitalName: string;
  memberId: string;
  memberName: string;
  date: string;
  timeSlot: string;
  mode: 'Online Video' | 'In-Clinic';
  reason: string;
  status: 'Confirmed (Demo)' | 'Cancelled';
  createdAt: string;
}

export type MoodType = 'happy' | 'calm' | 'tired' | 'anxious' | 'stressed' | 'sad';

export interface MoodEntry {
  id: string;
  date: string;
  dayLabel: string;
  mood: MoodType;
  score: number;
  note?: string;
}

export interface JournalEntry {
  id: string;
  createdAt: string;
  text: string;
}

export interface MedicineInfo {
  id: string;
  name: string;
  genericName: string;
  category: string;
  uses: string;
  precautions: string;
  prescriptionRequired: boolean;
  ruralDeliveryEligible: boolean;
  demoPriceInr: number;
  interactions: string[];
}

export interface MedicineReminder {
  id: string;
  memberId: string;
  medicineName: string;
  dosageNote: string;
  time: string;
  takenToday: boolean;
}

export interface DeliveryOrder {
  id: string;
  medicineName: string;
  villageOrPin: string;
  recipientName: string;
  phone: string;
  hasPrescription: boolean;
  status: 'Queued for Rural Dispatch (Demo)' | 'Out via Community Courier (Demo)';
  createdAt: string;
}

export interface HealthRecord {
  id: string;
  memberId: string;
  title: string;
  type: 'Blood Test' | 'Prescription' | 'Medical Document' | 'Consultation Note';
  date: string;
  fileName: string;
  scanPreviewUrl?: string;
  aiVerificationStatus: string;
  aiPlainExplanation: string;
  notes: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

export interface GameScoreEntry {
  id: string;
  gameName: string;
  score: number;
  accuracyPct: number;
  calmMinutes: number;
  playedAt: string;
}

export interface HealthGoal {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string;
}

export interface PreventiveAlert {
  id: string;
  title: string;
  category: 'Checkup' | 'Vaccination' | 'Medicine' | 'Water' | 'Exercise' | 'Sleep';
  schedule: string;
  enabled: boolean;
}

export interface HealthReel {
  id: string;
  title: string;
  titleHi: string;
  category: string;
  durationSec: number;
  summary: string;
  summaryHi: string;
  keyTakeaways: string[];
  source: string;
  gradient: string;
  likes: number;
}

export interface AwarenessArticle {
  id: string;
  category:
    | 'Common Diseases'
    | 'Healthy Eating'
    | 'Daily Exercise'
    | 'Personal Hygiene'
    | 'First Aid'
    | 'Mental Health'
    | "Women's Health"
    | 'Child Health'
    | 'Seasonal Illness';
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  tipsEn: string[];
  tipsHi: string[];
  source: string;
  readTime: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isDemo: boolean;
  consentAccepted: boolean;
}

export interface RegisteredPatient {
  id: string;
  patientCode: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  city: string;
  address: string;
  disease: string;
  phone: string;
  email: string;
  idType: 'ABHA 14-Digit ID' | 'Aadhaar Format (Last 4)' | 'Voter / PAN Format';
  idNumberMasked: string;
  bloodGroup: string;
  registeredAt: string;
}

export interface HospitalDepartmentRoute {
  department: string;
  floor: string;
  wing: string;
  walkTimeMins: number;
  wheelchairAccessible: boolean;
  steps: string[];
}

export interface HospitalFacility {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  generalTotal: number;
  generalAvail: number;
  icuTotal: number;
  icuAvail: number;
  emergencyTotal: number;
  emergencyAvail: number;
  oxygenTotal: number;
  oxygenAvail: number;
  departments: HospitalDepartmentRoute[];
}

export interface BedReservation {
  id: string;
  hospitalId: string;
  hospitalName: string;
  wardType: 'General' | 'ICU' | 'Emergency' | 'Oxygen';
  patientName: string;
  patientCode: string;
  disease: string;
  status: 'Requested (Demo Hold)';
  createdAt: string;
}
