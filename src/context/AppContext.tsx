import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Appointment,
  AuthUser,
  BedReservation,
  DeliveryOrder,
  EmergencyContact,
  FamilyMember,
  GameScoreEntry,
  HealthGoal,
  HealthRecord,
  HospitalFacility,
  JournalEntry,
  LanguageCode,
  MedicineReminder,
  MoodEntry,
  MoodType,
  PreventiveAlert,
  RegisteredPatient,
} from '../types';
import {
  DEMO_FAMILY_MEMBERS,
  DEMO_HOSPITALS,
  INITIAL_ALERTS,
  INITIAL_EMERGENCY_CONTACTS,
  INITIAL_GAME_SCORES,
  INITIAL_GOALS,
  INITIAL_MOODS,
  INITIAL_REMINDERS,
} from '../data/mockData';
import { TRANSLATIONS, UIStrings } from '../data/translations';
import { speakText } from '../utils/speech';
import {
  maskPatientId,
  PatientRegistrationInput,
  validatePatientRegistration,
} from '../utils/patientValidation';

interface AppContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: UIStrings;

  darkMode: boolean;
  toggleDarkMode: () => void;

  lowDataMode: boolean;
  toggleLowDataMode: () => void;

  elderlyMode: boolean;
  toggleElderlyMode: () => void;

  blindMode: boolean;
  toggleBlindMode: () => void;
  announceIfBlind: (text: string) => void;

  isOnline: boolean;

  user: AuthUser | null;
  loginDemo: () => void;
  loginUser: (name: string, email: string) => void;
  logoutUser: () => void;

  familyMembers: FamilyMember[];
  activeMemberId: string;
  activeMember: FamilyMember;
  setActiveMemberId: (id: string) => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id' | 'abhaDemoId'>) => void;

  appointments: Appointment[];
  bookAppointment: (appt: Omit<Appointment, 'id' | 'status' | 'createdAt'>) => Appointment;
  cancelAppointment: (id: string) => void;

  moods: MoodEntry[];
  addMood: (mood: MoodType, note?: string) => void;

  journalEntries: JournalEntry[];
  addJournalEntry: (text: string) => void;
  deleteJournalEntry: (id: string) => void;

  reminders: MedicineReminder[];
  addReminder: (rem: Omit<MedicineReminder, 'id' | 'takenToday'>) => void;
  toggleReminderTaken: (id: string) => void;
  deleteReminder: (id: string) => void;

  deliveryOrders: DeliveryOrder[];
  placeDeliveryOrder: (order: Omit<DeliveryOrder, 'id' | 'status' | 'createdAt'>) => void;

  records: HealthRecord[];
  addRecord: (rec: Omit<HealthRecord, 'id'>) => void;
  deleteRecord: (id: string) => void;

  emergencyContacts: EmergencyContact[];
  addEmergencyContact: (c: Omit<EmergencyContact, 'id'>) => void;
  deleteEmergencyContact: (id: string) => void;

  gameScores: GameScoreEntry[];
  addGameScore: (entry: Omit<GameScoreEntry, 'id' | 'playedAt'>) => void;

  waterGlasses: number;
  setWaterGlasses: React.Dispatch<React.SetStateAction<number>>;
  sleepHours: number;
  setSleepHours: React.Dispatch<React.SetStateAction<number>>;
  activityMins: number;
  setActivityMins: React.Dispatch<React.SetStateAction<number>>;

  goals: HealthGoal[];
  alerts: PreventiveAlert[];
  toggleAlert: (id: string) => void;

  registeredPatients: RegisteredPatient[];
  activePatient: RegisteredPatient | null;
  setActivePatientId: (id: string | null) => void;
  registerPatient: (input: PatientRegistrationInput) => Promise<{
    ok: boolean;
    error?: string;
    patient?: RegisteredPatient;
  }>;

  hospitals: HospitalFacility[];
  bedReservations: BedReservation[];
  reserveBed: (
    hospitalId: string,
    wardType: BedReservation['wardType'],
    patientName: string,
    patientCode: string,
    disease: string
  ) => { ok: boolean; message: string };

  deleteAllPersonalData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEY = 'sarva_care_state_v1';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<LanguageCode>(() => loadStored('lang', 'en'));
  const [darkMode, setDarkMode] = useState<boolean>(() => loadStored('dark', false));
  const [lowDataMode, setLowDataMode] = useState<boolean>(() => loadStored('lowData', false));
  const [elderlyMode, setElderlyMode] = useState<boolean>(() => loadStored('elderly', false));
  const [blindMode, setBlindMode] = useState<boolean>(() => loadStored('blind', false));
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

  const [user, setUser] = useState<AuthUser | null>(() =>
    loadStored('user', {
      id: 'demo-user-1',
      name: 'Aarav Sharma (Demo)',
      email: 'demo.aarav@sarvacare.example',
      isDemo: true,
      consentAccepted: true,
    })
  );

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() =>
    loadStored('family', DEMO_FAMILY_MEMBERS)
  );
  const [activeMemberId, setActiveMemberId] = useState<string>(() =>
    loadStored('activeMember', DEMO_FAMILY_MEMBERS[0].id)
  );

  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    loadStored('appointments', [
      {
        id: 'appt-demo-1',
        doctorId: 'doc-1',
        doctorName: 'Dr. Ananya Verma (Demo Profile)',
        specialty: 'General Physician',
        hospitalName: 'JanSeva Community Clinic (Demo)',
        memberId: 'mem-1',
        memberName: 'Aarav Sharma (Demo)',
        date: '2026-12-03',
        timeSlot: '10:30 AM',
        mode: 'Online Video',
        reason: 'Routine seasonal health checkup',
        status: 'Confirmed (Demo)',
        createdAt: '2026-12-01',
      },
    ])
  );

  const [moods, setMoods] = useState<MoodEntry[]>(() => loadStored('moods', INITIAL_MOODS));
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    loadStored('journal', [
      {
        id: 'j-1',
        createdAt: '2026-11-30 20:15',
        text: 'Practiced 4-7-8 breathing before dinner. Felt noticeably calmer.',
      },
    ])
  );
  const [reminders, setReminders] = useState<MedicineReminder[]>(() =>
    loadStored('reminders', INITIAL_REMINDERS)
  );
  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>(() =>
    loadStored('deliveries', [])
  );
  const [records, setRecords] = useState<HealthRecord[]>(() =>
    loadStored('records', [
      {
        id: 'rec-demo-1',
        memberId: 'mem-1',
        title: 'Complete Blood Count (Demo Sample)',
        type: 'Blood Test',
        date: '2026-11-20',
        fileName: 'cbc_sample_report.pdf',
        aiVerificationStatus: 'Verified Readable Format (Demo)',
        aiPlainExplanation:
          'Demo Educational Summary: Hemoglobin, WBC, and platelet values are typical markers checked for oxygen transport and infection defense. Always review exact lab ranges with your physician.',
        notes: 'Annual preventive checkup sample',
      },
    ])
  );
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(() =>
    loadStored('emergencyContacts', INITIAL_EMERGENCY_CONTACTS)
  );
  const [gameScores, setGameScores] = useState<GameScoreEntry[]>(() =>
    loadStored('gameScores', INITIAL_GAME_SCORES)
  );

  const [waterGlasses, setWaterGlasses] = useState<number>(() => loadStored('water', 5));
  const [sleepHours, setSleepHours] = useState<number>(() => loadStored('sleep', 7.2));
  const [activityMins, setActivityMins] = useState<number>(() => loadStored('activity', 25));
  const [alerts, setAlerts] = useState<PreventiveAlert[]>(() => loadStored('alerts', INITIAL_ALERTS));
  const [registeredPatients, setRegisteredPatients] = useState<RegisteredPatient[]>(() =>
    loadStored('registeredPatients', [])
  );
  const [activePatientId, setActivePatientId] = useState<string | null>(() =>
    loadStored('activePatientId', null)
  );
  const [hospitals, setHospitals] = useState<HospitalFacility[]>(() =>
    loadStored('hospitals', DEMO_HOSPITALS)
  );
  const [bedReservations, setBedReservations] = useState<BedReservation[]>(() =>
    loadStored('bedReservations', [])
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkMode);
    root.classList.toggle('elderly-mode', elderlyMode);
    root.classList.toggle('high-contrast', blindMode);
    root.classList.toggle('low-data-mode', lowDataMode);
  }, [darkMode, elderlyMode, blindMode, lowDataMode]);

  useEffect(() => {
    const persist = (k: string, v: unknown) => {
      try {
        localStorage.setItem(`${STORAGE_KEY}_${k}`, JSON.stringify(v));
      } catch {
        // Ignore quota errors
      }
    };
    persist('lang', language);
    persist('dark', darkMode);
    persist('lowData', lowDataMode);
    persist('elderly', elderlyMode);
    persist('blind', blindMode);
    persist('user', user);
    persist('family', familyMembers);
    persist('activeMember', activeMemberId);
    persist('appointments', appointments);
    persist('moods', moods);
    persist('journal', journalEntries);
    persist('reminders', reminders);
    persist('deliveries', deliveryOrders);
    persist('records', records);
    persist('emergencyContacts', emergencyContacts);
    persist('gameScores', gameScores);
    persist('water', waterGlasses);
    persist('sleep', sleepHours);
    persist('activity', activityMins);
    persist('alerts', alerts);
    persist('registeredPatients', registeredPatients);
    persist('activePatientId', activePatientId);
    persist('hospitals', hospitals);
    persist('bedReservations', bedReservations);
  }, [
    language,
    darkMode,
    lowDataMode,
    elderlyMode,
    blindMode,
    user,
    familyMembers,
    activeMemberId,
    appointments,
    moods,
    journalEntries,
    reminders,
    deliveryOrders,
    records,
    emergencyContacts,
    gameScores,
    waterGlasses,
    sleepHours,
    activityMins,
    alerts,
    registeredPatients,
    activePatientId,
    hospitals,
    bedReservations,
  ]);

  const activeMember = familyMembers.find((m) => m.id === activeMemberId) || familyMembers[0];

  const announceIfBlind = (text: string) => {
    if (blindMode) {
      speakText(text, language);
    }
  };

  const toggleDarkMode = () => setDarkMode((d) => !d);
  const toggleLowDataMode = () => setLowDataMode((v) => !v);
  const toggleElderlyMode = () => setElderlyMode((v) => !v);
  const toggleBlindMode = () => {
    setBlindMode((prev) => {
      const next = !prev;
      if (next) {
        speakText(
          'Blind and low-vision voice assistance enabled on Sarva Care. Navigation and cards will read aloud when selected.',
          language
        );
      }
      return next;
    });
  };

  const loginDemo = () => {
    setUser({
      id: 'demo-user-1',
      name: 'Aarav Sharma (Demo)',
      email: 'demo.aarav@sarvacare.example',
      isDemo: true,
      consentAccepted: true,
    });
  };

  const loginUser = (name: string, email: string) => {
    setUser({
      id: `user-${Date.now()}`,
      name,
      email,
      isDemo: false,
      consentAccepted: true,
    });
  };

  const logoutUser = () => setUser(null);

  const addFamilyMember = (member: Omit<FamilyMember, 'id' | 'abhaDemoId'>) => {
    const newMem: FamilyMember = {
      ...member,
      id: `mem-${Date.now()}`,
      abhaDemoId: `SC-DEMO-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    setFamilyMembers((prev) => [...prev, newMem]);
    setActiveMemberId(newMem.id);
  };

  const bookAppointment = (appt: Omit<Appointment, 'id' | 'status' | 'createdAt'>): Appointment => {
    const created: Appointment = {
      ...appt,
      id: `appt-${Date.now()}`,
      status: 'Confirmed (Demo)',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setAppointments((prev) => [created, ...prev]);
    return created;
  };

  const cancelAppointment = (id: string) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'Cancelled' } : a)));
  };

  const addMood = (mood: MoodType, note?: string) => {
    const scoreMap: Record<MoodType, number> = {
      happy: 5,
      calm: 4,
      tired: 3,
      anxious: 2,
      stressed: 2,
      sad: 1,
    };
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    setMoods((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        date: now.toISOString().slice(0, 10),
        dayLabel: days[now.getDay()],
        mood,
        score: scoreMap[mood],
        note,
      },
    ]);
  };

  const addJournalEntry = (text: string) => {
    const now = new Date();
    setJournalEntries((prev) => [
      {
        id: `j-${Date.now()}`,
        createdAt: `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`,
        text,
      },
      ...prev,
    ]);
  };

  const deleteJournalEntry = (id: string) => {
    setJournalEntries((prev) => prev.filter((j) => j.id !== id));
  };

  const addReminder = (rem: Omit<MedicineReminder, 'id' | 'takenToday'>) => {
    setReminders((prev) => [...prev, { ...rem, id: `rem-${Date.now()}`, takenToday: false }]);
  };

  const toggleReminderTaken = (id: string) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, takenToday: !r.takenToday } : r)));
  };

  const deleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const placeDeliveryOrder = (order: Omit<DeliveryOrder, 'id' | 'status' | 'createdAt'>) => {
    setDeliveryOrders((prev) => [
      {
        ...order,
        id: `del-${Date.now()}`,
        status: 'Queued for Rural Dispatch (Demo)',
        createdAt: new Date().toLocaleString(),
      },
      ...prev,
    ]);
  };

  const addRecord = (rec: Omit<HealthRecord, 'id'>) => {
    setRecords((prev) => [{ ...rec, id: `rec-${Date.now()}` }, ...prev]);
  };

  const deleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const addEmergencyContact = (c: Omit<EmergencyContact, 'id'>) => {
    setEmergencyContacts((prev) => [...prev, { ...c, id: `ec-${Date.now()}` }]);
  };

  const deleteEmergencyContact = (id: string) => {
    setEmergencyContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const addGameScore = (entry: Omit<GameScoreEntry, 'id' | 'playedAt'>) => {
    setGameScores((prev) => [
      ...prev,
      {
        ...entry,
        id: `gs-${Date.now()}`,
        playedAt: new Date().toISOString().slice(0, 10),
      },
    ]);
  };

  const toggleAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  };

  const activePatient =
    registeredPatients.find((p) => p.id === activePatientId) || registeredPatients[0] || null;

  const registerPatient = async (
    input: PatientRegistrationInput
  ): Promise<{ ok: boolean; error?: string; patient?: RegisteredPatient }> => {
    const check = validatePatientRegistration(input);
    if (!check.valid) {
      const firstErr = Object.values(check.errors)[0] || 'Please fill valid patient details.';
      return { ok: false, error: firstErr };
    }

    const phone10 = input.phone.replace(/\D/g, '').slice(-10);
    const emailClean = input.email.trim().toLowerCase();
    const masked = maskPatientId(input.idType, input.idNumber);

    const duplicateLocal = registeredPatients.find(
      (p) =>
        p.phone === phone10 ||
        p.email === emailClean ||
        (p.idType === input.idType && p.idNumberMasked === masked)
    );
    if (duplicateLocal) {
      return {
        ok: false,
        error:
          'Duplicate registration blocked: this phone number, email, or ID is already registered.',
      };
    }

    let createdPatient: RegisteredPatient | null = null;
    try {
      const res = await fetch('http://127.0.0.1:4000/api/patients/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...input,
          age: Number(input.age),
          phone: phone10,
          email: emailClean,
          idNumberMasked: masked,
        }),
      });
      if (res.status === 409 || res.status === 400) {
        const errData = (await res.json()) as { error?: string };
        return { ok: false, error: errData.error || 'Server rejected duplicate or invalid patient.' };
      }
      if (res.ok) {
        const data = (await res.json()) as { patient: RegisteredPatient };
        createdPatient = data.patient;
      }
    } catch {
      // Optional backend offline: proceed with validated local registration
    }

    if (!createdPatient) {
      createdPatient = {
        id: `pat-${Date.now()}`,
        patientCode: `SC-PAT-${Math.floor(100000 + Math.random() * 900000)}`,
        name: input.name.trim(),
        age: Number(input.age),
        gender: input.gender,
        city: input.city.trim(),
        address: input.address.trim(),
        disease: input.disease.trim(),
        phone: phone10,
        email: emailClean,
        idType: input.idType,
        idNumberMasked: masked,
        bloodGroup: input.bloodGroup,
        registeredAt: new Date().toISOString().slice(0, 10),
      };
    }

    setRegisteredPatients((prev) => [createdPatient!, ...prev]);
    setActivePatientId(createdPatient.id);

    const famMemId = `mem-pat-${createdPatient.id}`;
    setFamilyMembers((prev) => [
      {
        id: famMemId,
        name: createdPatient!.name,
        relation: 'Registered Patient',
        age: createdPatient!.age,
        gender: createdPatient!.gender,
        bloodGroup: createdPatient!.bloodGroup,
        allergies: 'Verified at registration',
        conditions: createdPatient!.disease,
        abhaDemoId: createdPatient!.patientCode,
        emergencyContactName: 'Primary Mobile',
        emergencyContactPhone: `+91 ${createdPatient!.phone}`,
        isElderly: createdPatient!.age >= 60,
      },
      ...prev,
    ]);
    setActiveMemberId(famMemId);
    setUser({
      id: createdPatient.id,
      name: createdPatient.name,
      email: createdPatient.email,
      isDemo: false,
      consentAccepted: true,
    });

    return { ok: true, patient: createdPatient };
  };

  const reserveBed = (
    hospitalId: string,
    wardType: BedReservation['wardType'],
    patientName: string,
    patientCode: string,
    disease: string
  ): { ok: boolean; message: string } => {
    const target = hospitals.find((h) => h.id === hospitalId);
    if (!target) return { ok: false, message: 'Hospital not found.' };

    const availKey: Record<BedReservation['wardType'], keyof HospitalFacility> = {
      General: 'generalAvail',
      ICU: 'icuAvail',
      Emergency: 'emergencyAvail',
      Oxygen: 'oxygenAvail',
    };
    const key = availKey[wardType];
    if ((target[key] as number) <= 0) {
      return { ok: false, message: `No ${wardType} beds currently available at ${target.name}.` };
    }

    setHospitals((prev) =>
      prev.map((h) => (h.id === hospitalId ? { ...h, [key]: (h[key] as number) - 1 } : h))
    );
    setBedReservations((prev) => [
      {
        id: `bed-${Date.now()}`,
        hospitalId: target.id,
        hospitalName: target.name,
        wardType,
        patientName,
        patientCode,
        disease,
        status: 'Requested (Demo Hold)',
        createdAt: new Date().toLocaleString(),
      },
      ...prev,
    ]);
    return {
      ok: true,
      message: `${wardType} bed hold requested for ${patientName} (${patientCode}) at ${target.name}.`,
    };
  };

  const deleteAllPersonalData = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_KEY))
      .forEach((k) => localStorage.removeItem(k));
    setAppointments([]);
    setMoods([]);
    setJournalEntries([]);
    setRecords([]);
    setDeliveryOrders([]);
    setReminders([]);
    setRegisteredPatients([]);
    setActivePatientId(null);
    setBedReservations([]);
  };

  const goals: HealthGoal[] = [
    { id: 'g-1', title: 'Daily Water Intake', current: waterGlasses, target: 8, unit: 'glasses' },
    { id: 'g-2', title: 'Sleep Duration', current: sleepHours, target: 8, unit: 'hours' },
    { id: 'g-3', title: 'Active Movement', current: activityMins, target: 30, unit: 'mins' },
  ];

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        darkMode,
        toggleDarkMode,
        lowDataMode,
        toggleLowDataMode,
        elderlyMode,
        toggleElderlyMode,
        blindMode,
        toggleBlindMode,
        announceIfBlind,
        isOnline,
        user,
        loginDemo,
        loginUser,
        logoutUser,
        familyMembers,
        activeMemberId,
        activeMember,
        setActiveMemberId,
        addFamilyMember,
        appointments,
        bookAppointment,
        cancelAppointment,
        moods,
        addMood,
        journalEntries,
        addJournalEntry,
        deleteJournalEntry,
        reminders,
        addReminder,
        toggleReminderTaken,
        deleteReminder,
        deliveryOrders,
        placeDeliveryOrder,
        records,
        addRecord,
        deleteRecord,
        emergencyContacts,
        addEmergencyContact,
        deleteEmergencyContact,
        gameScores,
        addGameScore,
        waterGlasses,
        setWaterGlasses,
        sleepHours,
        setSleepHours,
        activityMins,
        setActivityMins,
        goals,
        alerts,
        toggleAlert,
        registeredPatients,
        activePatient,
        setActivePatientId,
        registerPatient,
        hospitals,
        bedReservations,
        reserveBed,
        deleteAllPersonalData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
