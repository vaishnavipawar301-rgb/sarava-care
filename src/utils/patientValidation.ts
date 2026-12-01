export interface PatientRegistrationInput {
  name: string;
  age: number | string;
  gender: 'Male' | 'Female' | 'Other';
  city: string;
  address: string;
  disease: string;
  phone: string;
  email: string;
  idType: 'ABHA 14-Digit ID' | 'Aadhaar Format (Last 4)' | 'Voter / PAN Format';
  idNumber: string;
  bloodGroup: string;
}

const FAKE_WORDS = [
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
];

function containsFakePattern(val: string): boolean {
  const lower = val.trim().toLowerCase();
  if (!lower) return true;
  if (FAKE_WORDS.some((w) => lower === w || lower.split(/\s+/).includes(w))) return true;
  // Reject repeated single character like "aaaa" or "1111"
  if (/^(.)\1{2,}$/.test(lower.replace(/\s+/g, ''))) return true;
  return false;
}

export function validatePatientRegistration(input: PatientRegistrationInput): {
  valid: boolean;
  errors: Partial<Record<keyof PatientRegistrationInput, string>>;
} {
  const errors: Partial<Record<keyof PatientRegistrationInput, string>> = {};

  const cleanName = input.name.trim();
  if (cleanName.length < 3 || !/^[a-zA-Z\s.'-]+$/.test(cleanName) || containsFakePattern(cleanName)) {
    errors.name = 'Enter a real full name (letters only, min 3 chars — no placeholder/test names).';
  } else if (!cleanName.includes(' ') && cleanName.length < 5) {
    errors.name = 'Please enter full name (First and Last name recommended).';
  }

  const ageNum = Number(input.age);
  if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 115) {
    errors.age = 'Enter a valid age between 1 and 115.';
  }

  const cleanCity = input.city.trim();
  if (cleanCity.length < 2 || !/^[a-zA-Z\s.-]+$/.test(cleanCity) || containsFakePattern(cleanCity)) {
    errors.city = 'Enter a real city, town, or village name.';
  }

  const cleanAddr = input.address.trim();
  if (cleanAddr.length < 10 || containsFakePattern(cleanAddr)) {
    errors.address = 'Enter a complete residential address (house/street/area, min 10 characters).';
  }

  const cleanDisease = input.disease.trim();
  if (cleanDisease.length < 3 || containsFakePattern(cleanDisease)) {
    errors.disease = 'Specify the actual disease, symptom, or health concern (e.g., Hypertension, Fever, Routine Checkup).';
  }

  const digitsPhone = input.phone.replace(/\D/g, '');
  const local10 = digitsPhone.length === 12 && digitsPhone.startsWith('91') ? digitsPhone.slice(2) : digitsPhone;
  if (!/^[6-9]\d{9}$/.test(local10) || /^(\d)\1{9}$/.test(local10) || local10 === '9876543210' || local10 === '1234567890') {
    errors.phone = 'Enter a valid 10-digit Indian mobile number (starting 6–9, no dummy sequences).';
  }

  const cleanEmail = input.email.trim().toLowerCase();
  const emailDomain = cleanEmail.split('@')[1] || '';
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
    emailDomain === 'example.com' ||
    emailDomain === 'test.com' ||
    emailDomain === 'fake.com' ||
    containsFakePattern(cleanEmail.split('@')[0])
  ) {
    errors.email = 'Enter a genuine email address (example.com/test.com/fake emails are blocked).';
  }

  const idClean = input.idNumber.trim().toUpperCase().replace(/[\s-]/g, '');
  if (input.idType === 'ABHA 14-Digit ID') {
    if (!/^\d{14}$/.test(idClean) || /^(\d)\1{13}$/.test(idClean)) {
      errors.idNumber = 'Enter a valid 14-digit ABHA Health ID format (no all-identical digits).';
    }
  } else if (input.idType === 'Aadhaar Format (Last 4)') {
    if (!/^\d{4}$/.test(idClean) || /^(\d)\1{3}$/.test(idClean) || idClean === '1234' || idClean === '0000') {
      errors.idNumber = 'Enter valid non-dummy last 4 digits of Aadhaar (do not enter full 12 digits).';
    }
  } else {
    if (!/^[A-Z0-9]{6,12}$/.test(idClean) || containsFakePattern(idClean)) {
      errors.idNumber = 'Enter a valid 6–12 character Voter/PAN ID format.';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function maskPatientId(idType: PatientRegistrationInput['idType'], idNumber: string): string {
  const clean = idNumber.trim().toUpperCase().replace(/[\s-]/g, '');
  if (idType === 'Aadhaar Format (Last 4)') return `XXXX-XXXX-${clean}`;
  if (clean.length <= 4) return clean;
  return `${'X'.repeat(clean.length - 4)}${clean.slice(-4)}`;
}
