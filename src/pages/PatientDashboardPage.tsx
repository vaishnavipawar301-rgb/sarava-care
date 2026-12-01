import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  HeartPulse,
  Lock,
  MapPin,
  Navigation,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Stethoscope,
  UserCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_DOCTORS } from '../data/mockData';
import { BedReservation, Specialty } from '../types';
import {
  PatientRegistrationInput,
  validatePatientRegistration,
} from '../utils/patientValidation';

const SYMPTOM_CHIPS: { label: string; specialty: Specialty; emergency?: boolean }[] = [
  { label: 'Fever / Chills', specialty: 'General Physician' },
  { label: 'Severe Chest Pain', specialty: 'Cardiologist', emergency: true },
  { label: 'Breathing Difficulty', specialty: 'General Physician', emergency: true },
  { label: 'Headache / Migraine', specialty: 'Neurologist' },
  { label: 'Dizziness / Fainting', specialty: 'Neurologist', emergency: true },
  { label: 'Joint / Knee / Back Pain', specialty: 'Orthopedic' },
  { label: 'Skin Rash / Itching', specialty: 'Dermatologist' },
  { label: 'Eye Irritation / Blur', specialty: 'Ophthalmologist' },
  { label: 'Tooth / Gum Pain', specialty: 'Dentist' },
  { label: 'Stress / Sleeplessness', specialty: 'Psychiatrist' },
  { label: 'Pregnancy / Cycle Issue', specialty: 'Gynecologist' },
  { label: 'Child Fever / Cough', specialty: 'Pediatrician' },
];

export const PatientDashboardPage: React.FC = () => {
  const {
    registeredPatients,
    activePatient,
    setActivePatientId,
    registerPatient,
    hospitals,
    bedReservations,
    reserveBed,
    appointments,
    bookAppointment,
    cancelAppointment,
    lowDataMode,
  } = useApp();

  // Registration Form State
  const [showRegisterForm, setShowRegisterForm] = useState(!activePatient);
  const [form, setForm] = useState<PatientRegistrationInput>({
    name: '',
    age: '',
    gender: 'Male',
    city: '',
    address: '',
    disease: '',
    phone: '',
    email: '',
    idType: 'ABHA 14-Digit ID',
    idNumber: '',
    bloodGroup: 'O+',
  });
  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [regErrors, setRegErrors] = useState<
    Partial<Record<keyof PatientRegistrationInput, string>>
  >({});
  const [regStatus, setRegStatus] = useState<{ type: 'error' | 'success'; msg: string } | null>(
    null
  );
  const [submittingReg, setSubmittingReg] = useState(false);

  // Smart Symptom Checkup State
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [symptomDays, setSymptomDays] = useState('1-2 days');
  const [symptomSeverity, setSymptomSeverity] = useState<'Mild' | 'Moderate' | 'Severe'>('Mild');
  const [tempF, setTempF] = useState('98.6');
  const [checkupResult, setCheckupResult] = useState<{
    urgency: 'Routine' | 'Prompt (24h)' | 'Emergency 112';
    specialty: Specialty;
    guidance: string;
  } | null>(null);

  // Hospital Navigation & Bed Availability State
  const [cityFilter, setCityFilter] = useState('All');
  const [selectedHospitalId, setSelectedHospitalId] = useState(hospitals[0]?.id || 'hosp-1');
  const [selectedDeptIdx, setSelectedDeptIdx] = useState(0);
  const [bedMessage, setBedMessage] = useState('');

  // Integrated Appointment Booking State
  const [selectedDoctorId, setSelectedDoctorId] = useState(DEMO_DOCTORS[0].id);
  const [apptDate, setApptDate] = useState('2026-12-03');
  const [apptTime, setApptTime] = useState('10:30 AM');
  const [apptMode, setApptMode] = useState<'In-Clinic' | 'Online Video'>('In-Clinic');
  const [apptNotice, setApptNotice] = useState('');

  const selectedHospital =
    hospitals.find((h) => h.id === selectedHospitalId) || hospitals[0];

  const filteredHospitals = useMemo(() => {
    if (cityFilter === 'All') return hospitals;
    return hospitals.filter((h) => h.city.toLowerCase() === cityFilter.toLowerCase());
  }, [hospitals, cityFilter]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegStatus(null);
    const check = validatePatientRegistration(form);
    setRegErrors(check.errors);
    if (!check.valid) {
      setRegStatus({
        type: 'error',
        msg: 'Fake, incomplete, or placeholder patient fields were rejected. Please review highlighted fields.',
      });
      return;
    }
    if (!declarationChecked) {
      setRegStatus({
        type: 'error',
        msg: 'You must confirm the truthfulness declaration before generating a Patient ID.',
      });
      return;
    }

    setSubmittingReg(true);
    const res = await registerPatient(form);
    setSubmittingReg(false);

    if (!res.ok) {
      setRegStatus({ type: 'error', msg: res.error || 'Registration rejected.' });
      return;
    }

    setRegStatus({
      type: 'success',
      msg: `Patient verified & registered! Assigned ID: ${res.patient?.patientCode}`,
    });
    setShowRegisterForm(false);
    setForm({
      name: '',
      age: '',
      gender: 'Male',
      city: '',
      address: '',
      disease: '',
      phone: '',
      email: '',
      idType: 'ABHA 14-Digit ID',
      idNumber: '',
      bloodGroup: 'O+',
    });
    setDeclarationChecked(false);
    setRegErrors({});
  };

  const toggleSymptom = (label: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const runSmartSymptomCheckup = () => {
    if (selectedSymptoms.length === 0) return;
    const pickedMeta = SYMPTOM_CHIPS.filter((c) => selectedSymptoms.includes(c.label));
    const hasRedFlag = pickedMeta.some((c) => c.emergency) || symptomSeverity === 'Severe';
    const primarySpec = pickedMeta[0]?.specialty || 'General Physician';
    const highFever = Number(tempF) >= 102;

    if (hasRedFlag) {
      setCheckupResult({
        urgency: 'Emergency 112',
        specialty: pickedMeta.find((c) => c.emergency)?.specialty || primarySpec,
        guidance:
          'Red-flag symptom or severe intensity detected. Please call 112 / 108 immediately or proceed directly to the nearest Emergency & Trauma Ward instead of waiting.',
      });
    } else if (symptomSeverity === 'Moderate' || highFever || symptomDays === '3+ days') {
      setCheckupResult({
        urgency: 'Prompt (24h)',
        specialty: primarySpec,
        guidance: `Non-diagnostic educational check: Based on ${selectedSymptoms.join(
          ', '
        )}, scheduling an evaluation with a ${primarySpec} within 24 hours is recommended.`,
      });
    } else {
      setCheckupResult({
        urgency: 'Routine',
        specialty: primarySpec,
        guidance: `Mild symptoms noted (${selectedSymptoms.join(
          ', '
        )}). Monitor hydration and rest; book a routine ${primarySpec} consultation if symptoms persist beyond 2–3 days.`,
      });
    }

    const matchedDoc = DEMO_DOCTORS.find((d) => d.specialty === primarySpec);
    if (matchedDoc) setSelectedDoctorId(matchedDoc.id);
  };

  const handleBedReserve = (ward: BedReservation['wardType']) => {
    if (!activePatient) {
      setBedMessage('Strict Registry Gate: Please register a verified patient profile first.');
      return;
    }
    const result = reserveBed(
      selectedHospital.id,
      ward,
      activePatient.name,
      activePatient.patientCode,
      activePatient.disease
    );
    setBedMessage(result.message);
  };

  const handleBookFromDashboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient) {
      setApptNotice('Please complete verified patient registration before booking an appointment.');
      return;
    }
    const doc = DEMO_DOCTORS.find((d) => d.id === selectedDoctorId) || DEMO_DOCTORS[0];
    bookAppointment({
      doctorId: doc.id,
      doctorName: doc.name,
      specialty: doc.specialty,
      hospitalName: doc.hospitalName,
      memberId: activePatient.id,
      memberName: `${activePatient.name} (${activePatient.patientCode})`,
      date: apptDate,
      timeSlot: apptTime,
      mode: apptMode,
      reason: `${activePatient.disease} — City: ${activePatient.city}`,
    });
    setApptNotice(
      `Appointment booked (Demo) for ${activePatient.name} (${activePatient.patientCode}) with ${doc.name} on ${apptDate} at ${apptTime}.`
    );
  };

  const activeDept =
    selectedHospital.departments[selectedDeptIdx] || selectedHospital.departments[0];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-teal-700 via-sky-700 to-emerald-700 text-white p-6 sm:p-8 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-200" />
            Verified Patient Intake • Anti-Fake ID Validation Active
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Patient Registration, Hospital Navigation & Bed Availability Dashboard
          </h1>
          <p className="text-sm text-teal-50/90 max-w-3xl">
            Register genuine patient details (Name, Age, City, Full Address, Disease & ID format),
            run a Smart Symptom Checkup, navigate hospitals indoors & outdoors, check live demo bed
            availability, and book appointments in one workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowRegisterForm((s) => !s)}
            className="px-4 py-2.5 rounded-2xl bg-white text-teal-800 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            {showRegisterForm ? 'Hide Registration Form' : 'Register New Patient'}
          </button>
          <Link
            to="/emergency"
            className="px-4 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow"
          >
            <Siren className="w-4 h-4" /> Emergency 112
          </Link>
        </div>
      </div>

      {/* Active Registered Patient Strip OR Gate Warning */}
      {activePatient ? (
        <div className="rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeCheck className="w-5 h-5 text-emerald-600" />
              <span className="font-extrabold text-base text-emerald-950 dark:text-emerald-100">
                Active Registered Patient: {activePatient.name}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                {activePatient.patientCode}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 border text-xs font-semibold">
                {activePatient.idType}: {activePatient.idNumberMasked}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
              Age: <strong>{activePatient.age}</strong> ({activePatient.gender}, Blood{' '}
              {activePatient.bloodGroup}) • City: <strong>{activePatient.city}</strong> • Address:{' '}
              <strong>{activePatient.address}</strong> • Condition/Disease:{' '}
              <strong>{activePatient.disease}</strong>
            </p>
          </div>

          {registeredPatients.length > 1 && (
            <select
              aria-label="Switch registered patient"
              value={activePatient.id}
              onChange={(e) => setActivePatientId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-emerald-300 bg-white dark:bg-slate-900 text-xs font-bold"
            >
              {registeredPatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.patientCode})
                </option>
              ))}
            </select>
          )}
        </div>
      ) : (
        <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-800 p-5 flex items-start gap-3">
          <Lock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-950 dark:text-amber-100">
            <strong>Strict Patient Registration Required:</strong> No verified patient is currently
            registered. Please complete the real-detail registration form below (Name, Age, City,
            Address, Disease, Mobile & ID format) to unlock Appointment Booking and Bed Hold
            requests. Fake/placeholder entries are automatically blocked.
          </div>
        </div>
      )}

      {/* 1. STRICT PATIENT REGISTRATION FORM */}
      {showRegisterForm && (
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-teal-600" />
                Verified Patient Registration (Anti-Fake Check Enabled)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All fields are validated against placeholder words, invalid phone sequences, dummy
                emails, and duplicate accounts. Note: ID format is validated locally; live UIDAI/ABHA
                government KYC requires official API integration.
              </p>
            </div>
          </div>

          {regStatus && (
            <div
              role="alert"
              className={`p-3.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${
                regStatus.type === 'error'
                  ? 'bg-red-50 dark:bg-red-950/60 border border-red-300 text-red-800 dark:text-red-200'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 text-emerald-800 dark:text-emerald-200'
              }`}
            >
              {regStatus.type === 'error' ? (
                <ShieldAlert className="w-5 h-5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              )}
              <span>{regStatus.msg}</span>
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold mb-1">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Ramesh Kumar Verma"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              {regErrors.name && <p className="text-[11px] text-red-600 mt-1">{regErrors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold mb-1">Age *</label>
                <input
                  type="number"
                  min={1}
                  max={115}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  placeholder="e.g., 42"
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                {regErrors.age && <p className="text-[11px] text-red-600 mt-1">{regErrors.age}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Gender *</label>
                <select
                  value={form.gender}
                  onChange={(e) =>
                    setForm({ ...form, gender: e.target.value as PatientRegistrationInput['gender'] })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">City / Town / Village *</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g., Lucknow"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              {regErrors.city && <p className="text-[11px] text-red-600 mt-1">{regErrors.city}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold mb-1">Full Residential Address *</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="House No., Street / Mohalla, Landmark, PIN Code"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              {regErrors.address && (
                <p className="text-[11px] text-red-600 mt-1">{regErrors.address}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Disease / Primary Health Concern *</label>
              <input
                type="text"
                value={form.disease}
                onChange={(e) => setForm({ ...form, disease: e.target.value })}
                placeholder="e.g., Hypertension, High Fever, Knee Pain"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              {regErrors.disease && (
                <p className="text-[11px] text-red-600 mt-1">{regErrors.disease}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">10-Digit Mobile Number *</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="e.g., 9823456712"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              {regErrors.phone && <p className="text-[11px] text-red-600 mt-1">{regErrors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Email Address *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="e.g., ramesh.verma@gmail.com"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              {regErrors.email && <p className="text-[11px] text-red-600 mt-1">{regErrors.email}</p>}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold mb-1">Blood Group *</label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">ID Type *</label>
                <select
                  value={form.idType}
                  onChange={(e) =>
                    setForm({ ...form, idType: e.target.value as PatientRegistrationInput['idType'] })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="ABHA 14-Digit ID">ABHA 14-Digit ID</option>
                  <option value="Aadhaar Format (Last 4)">Aadhaar Last 4 Digits</option>
                  <option value="Voter / PAN Format">Voter / PAN Format</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold mb-1">
                Identity Number ({form.idType}) *
              </label>
              <input
                type="text"
                value={form.idNumber}
                onChange={(e) => setForm({ ...form, idNumber: e.target.value })}
                placeholder={
                  form.idType === 'ABHA 14-Digit ID'
                    ? 'Enter 14 digits (e.g., 91234567890123)'
                    : form.idType === 'Aadhaar Format (Last 4)'
                      ? 'Enter only last 4 digits (e.g., 4829)'
                      : 'Enter Voter/PAN alphanumeric format'
                }
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              {regErrors.idNumber && (
                <p className="text-[11px] text-red-600 mt-1">{regErrors.idNumber}</p>
              )}
            </div>

            <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="inline-flex items-start gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={declarationChecked}
                  onChange={(e) => setDeclarationChecked(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I declare that the patient name, age, city, address, disease, and ID details above
                  are genuine and not a fake/duplicate registration.
                </span>
              </label>

              <button
                type="submit"
                disabled={submittingReg}
                className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow cursor-pointer shrink-0"
              >
                {submittingReg ? 'Validating...' : 'Verify & Register Patient'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* 2. SMART SYMPTOM CHECKUP + INTEGRATED APPOINTMENT BOOKING */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Smart Symptom Checkup */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-rose-600" />
              Smart Symptom Checkup
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
              Triage Guide (Non-Diagnostic)
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Select your current symptoms, duration, and severity to check urgency and match the right
            specialist before booking.
          </p>

          <div className="flex flex-wrap gap-2">
            {SYMPTOM_CHIPS.map((chip) => {
              const active = selectedSymptoms.includes(chip.label);
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => toggleSymptom(chip.label)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    active
                      ? chip.emergency
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-teal-600 text-white border-teal-600'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold mb-1">Duration</label>
              <select
                value={symptomDays}
                onChange={(e) => setSymptomDays(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option>Today</option>
                <option>1-2 days</option>
                <option>3+ days</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Severity</label>
              <select
                value={symptomSeverity}
                onChange={(e) => setSymptomSeverity(e.target.value as 'Mild' | 'Moderate' | 'Severe')}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option>Mild</option>
                <option>Moderate</option>
                <option>Severe</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Temp (°F)</label>
              <input
                type="number"
                step="0.2"
                min={94}
                max={107}
                value={tempF}
                onChange={(e) => setTempF(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={selectedSymptoms.length === 0}
            onClick={runSmartSymptomCheckup}
            className={`w-full py-2.5 rounded-xl font-bold text-sm ${
              selectedSymptoms.length > 0
                ? 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Run Smart Symptom Checkup
          </button>

          {checkupResult && (
            <div
              className={`p-4 rounded-2xl border space-y-2 text-xs ${
                checkupResult.urgency === 'Emergency 112'
                  ? 'bg-red-50 dark:bg-red-950/50 border-red-400 text-red-900 dark:text-red-100'
                  : 'bg-teal-50 dark:bg-teal-950/40 border-teal-300 text-slate-800 dark:text-slate-100'
              }`}
            >
              <div className="flex items-center justify-between font-extrabold text-sm">
                <span>Urgency: {checkupResult.urgency}</span>
                <span>Recommended: {checkupResult.specialty}</span>
              </div>
              <p>{checkupResult.guidance}</p>
              {checkupResult.urgency === 'Emergency 112' && (
                <a
                  href="tel:112"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold"
                >
                  <Phone className="w-3.5 h-3.5" /> Call 112 Immediately
                </a>
              )}
            </div>
          )}
        </section>

        {/* Integrated Appointment Booking */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-teal-600" />
            Appointment Booking (Pre-Filled Patient Record)
          </h2>

          {!activePatient ? (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              Complete verified Patient Registration above to book appointments under your Patient ID.
            </div>
          ) : (
            <form onSubmit={handleBookFromDashboard} className="space-y-3 text-sm">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs space-y-0.5">
                <div>
                  <strong>Patient:</strong> {activePatient.name} ({activePatient.patientCode}) •{' '}
                  {activePatient.age} yrs
                </div>
                <div>
                  <strong>City & Condition:</strong> {activePatient.city} — {activePatient.disease}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Select Specialist Doctor (Demo)</label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {DEMO_DOCTORS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {d.specialty} ({d.city}) • ₹{d.feeInr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold mb-1">Date</label>
                  <input
                    type="date"
                    value={apptDate}
                    onChange={(e) => setApptDate(e.target.value)}
                    required
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Time</label>
                  <select
                    value={apptTime}
                    onChange={(e) => setApptTime(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option>09:30 AM</option>
                    <option>10:30 AM</option>
                    <option>12:30 PM</option>
                    <option>05:00 PM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Mode</label>
                  <select
                    value={apptMode}
                    onChange={(e) => setApptMode(e.target.value as 'In-Clinic' | 'Online Video')}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="In-Clinic">In-Clinic</option>
                    <option value="Online Video">Online Video</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm cursor-pointer"
              >
                Confirm Appointment (Demo)
              </button>
            </form>
          )}

          {apptNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              {apptNotice}
            </div>
          )}

          <div className="space-y-2 max-h-36 overflow-y-auto pt-1">
            {appointments.slice(0, 3).map((a) => (
              <div
                key={a.id}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold">
                    {a.doctorName} ({a.specialty})
                  </div>
                  <div className="text-slate-500">
                    {a.memberName} • {a.date} {a.timeSlot} • {a.status}
                  </div>
                </div>
                {a.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => cancelAppointment(a.id)}
                    className="text-red-600 font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. HOSPITAL BED AVAILABILITY + HOSPITAL NAVIGATION SYSTEM */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold flex items-center gap-2">
              <BedDouble className="w-6 h-6 text-sky-600" />
              Hospital Bed Availability & Indoor/Outdoor Navigation System
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Check Ward, ICU, Emergency, and Oxygen bed counts (Demo Hospital Capacity Data) and
              follow step-by-step indoor wing navigation + outdoor map directions.
            </p>
          </div>

          <select
            aria-label="Filter hospitals by city"
            value={cityFilter}
            onChange={(e) => {
              setCityFilter(e.target.value);
              const first = hospitals.find(
                (h) => e.target.value === 'All' || h.city === e.target.value
              );
              if (first) {
                setSelectedHospitalId(first.id);
                setSelectedDeptIdx(0);
              }
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
          >
            <option value="All">All Cities</option>
            {Array.from(new Set(hospitals.map((h) => h.city))).map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Hospital Cards with Live Demo Bed Counts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHospitals.map((hosp) => {
            const isSelected = hosp.id === selectedHospital.id;
            return (
              <div
                key={hosp.id}
                className={`rounded-2xl border p-5 transition space-y-3 ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/40 dark:bg-teal-950/20 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-base flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-teal-600 shrink-0" />
                      {hosp.name}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" /> {hosp.address} • {hosp.phone}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedHospitalId(hosp.id);
                      setSelectedDeptIdx(0);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      isSelected
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-teal-100'
                    }`}
                  >
                    {isSelected ? 'Navigating' : 'Select Hospital'}
                  </button>
                </div>

                {/* 4 Bed Categories */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {(
                    [
                      { label: 'General', avail: hosp.generalAvail, total: hosp.generalTotal },
                      { label: 'ICU', avail: hosp.icuAvail, total: hosp.icuTotal },
                      { label: 'Emergency', avail: hosp.emergencyAvail, total: hosp.emergencyTotal },
                      { label: 'Oxygen', avail: hosp.oxygenAvail, total: hosp.oxygenTotal },
                    ] as const
                  ).map((b) => (
                    <div
                      key={b.label}
                      className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center"
                    >
                      <div className="text-[11px] text-slate-500">{b.label}</div>
                      <div
                        className={`text-base font-extrabold ${
                          b.avail === 0
                            ? 'text-red-600'
                            : b.avail <= 4
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                        }`}
                      >
                        {b.avail}/{b.total}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedHospitalId(hosp.id);
                          handleBedReserve(b.label);
                        }}
                        className="mt-1 w-full py-1 rounded-lg bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold text-[10px] hover:bg-sky-100 cursor-pointer"
                      >
                        Hold Bed
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {bedMessage && (
          <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 text-xs font-semibold text-sky-900 dark:text-sky-100">
            {bedMessage}
          </div>
        )}

        {/* Indoor + Outdoor Hospital Navigation Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Indoor Wayfinding */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Compass className="w-5 h-5 text-teal-600" />
                Indoor Hospital Wayfinding — {selectedHospital.name}
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedHospital.departments.map((dept, idx) => (
                <button
                  key={dept.department}
                  type="button"
                  onClick={() => setSelectedDeptIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    selectedDeptIdx === idx
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {dept.department}
                </button>
              ))}
            </div>

            {activeDept && (
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-sm">
                  <span>
                    {activeDept.floor} • {activeDept.wing}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px]">
                    ~{activeDept.walkTimeMins} min walk •{' '}
                    {activeDept.wheelchairAccessible ? 'Wheelchair Ramp/Lift' : 'Stairs'}
                  </span>
                </div>
                <ol className="list-decimal pl-5 space-y-1.5 text-slate-700 dark:text-slate-300">
                  {activeDept.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* Outdoor GPS / Map Navigation */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Navigation className="w-5 h-5 text-sky-600" />
                Outdoor Route & Map Navigation
              </h3>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedHospital.lat},${selectedHospital.lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline"
              >
                Start Turn-by-Turn GPS <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {!lowDataMode ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 h-56">
                <iframe
                  title={`Hospital navigation map for ${selectedHospital.name}`}
                  className="w-full h-full border-0"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                    selectedHospital.lng - 0.04
                  }%2C${selectedHospital.lat - 0.03}%2C${selectedHospital.lng + 0.04}%2C${
                    selectedHospital.lat + 0.03
                  }&layer=mapnik&marker=${selectedHospital.lat}%2C${selectedHospital.lng}`}
                />
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 text-xs">
                Low-Internet Mode enabled — external turn-by-turn link available above without heavy
                map tiles.
              </div>
            )}
          </div>
        </div>

        {/* Bed Hold Log */}
        {bedReservations.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-600" />
              Patient Bed Hold Requests (Demo Queue)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {bedReservations.map((r) => (
                <div
                  key={r.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold">
                      {r.wardType} Bed — {r.hospitalName}
                    </div>
                    <div className="text-slate-500">
                      Patient: {r.patientName} ({r.patientCode}) • Disease: {r.disease}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. REGISTERED PATIENTS REGISTRY (VERIFIED NON-FAKE RECORDS) */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-teal-600" />
          Verified Registered Patients Registry ({registeredPatients.length})
        </h2>
        {registeredPatients.length === 0 ? (
          <p className="text-sm text-slate-500">
            No patients registered yet. Use the verified Patient Registration form above to add a
            genuine patient record.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 text-xs">
                  <th className="py-2 pr-3">Patient ID</th>
                  <th className="py-2 pr-3">Name & Age</th>
                  <th className="py-2 pr-3">City & Address</th>
                  <th className="py-2 pr-3">Disease / Concern</th>
                  <th className="py-2 pr-3">Verified ID Format</th>
                </tr>
              </thead>
              <tbody>
                {registeredPatients.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="py-2.5 pr-3 font-bold text-teal-700 dark:text-teal-300">
                      {p.patientCode}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-bold">{p.name}</div>
                      <div className="text-xs text-slate-500">
                        {p.age} yrs • {p.gender} • {p.bloodGroup}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold">{p.city}</div>
                      <div className="text-xs text-slate-500 max-w-xs">{p.address}</div>
                    </td>
                    <td className="py-2.5 pr-3 font-medium">{p.disease}</td>
                    <td className="py-2.5 pr-3 text-xs">
                      {p.idType} ({p.idNumberMasked})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
