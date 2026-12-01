import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  CheckCircle2,
  HeartPulse,
  MapPin,
  PhoneCall,
  Plus,
  Share2,
  ShieldAlert,
  Siren,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_AMBULANCES, DEMO_DOCTORS } from '../data/mockData';
import { Specialty } from '../types';

interface EmergencyGuide {
  category: string;
  specialist: Specialty;
  specialistLabel: string;
  firstAidSteps: string[];
  warning: string;
}

const EMERGENCY_GUIDES: EmergencyGuide[] = [
  {
    category: 'Severe chest pain',
    specialist: 'Cardiologist',
    specialistLabel: 'Emergency Cardiologist',
    warning: 'Could indicate a heart emergency. Call 112 / 108 immediately!',
    firstAidSteps: [
      'Stop all physical exertion and help the person sit upright or semi-reclined.',
      'Loosen tight clothing around the neck and chest.',
      'Do not leave the person alone; keep emergency services on the line.',
    ],
  },
  {
    category: 'Breathing difficulty',
    specialist: 'General Physician',
    specialistLabel: 'Emergency Physician / Pulmonology Desk',
    warning: 'Severe shortness of breath or blue lips requires urgent 112 support.',
    firstAidSteps: [
      'Help the person sit upright in a well-ventilated area.',
      'Loosen tight collars or scarves.',
      'If they have a prescribed rescue inhaler, assist them in using it as directed.',
    ],
  },
  {
    category: 'Accident',
    specialist: 'Orthopedic',
    specialistLabel: 'Trauma & Orthopedic Surgeon',
    warning: 'Do not move a person with suspected neck or spine injury unless in immediate danger.',
    firstAidSteps: [
      'Ensure the scene is safe from traffic or hazards before approaching.',
      'Keep the injured limb still and supported; avoid straightening deformed bones.',
      'Call 112 / 108 immediately and keep the person warm.',
    ],
  },
  {
    category: 'Severe bleeding',
    specialist: 'General Physician',
    specialistLabel: 'Emergency Trauma Physician',
    warning: 'Uncontrolled bleeding can cause shock — call 112 immediately.',
    firstAidSteps: [
      'Apply firm, continuous pressure directly on the wound with a clean cloth or sterile gauze.',
      'If blood soaks through, add another cloth on top without removing the first.',
      'Keep the person lying down and calm until the ambulance arrives.',
    ],
  },
  {
    category: 'Burns',
    specialist: 'Dermatologist',
    specialistLabel: 'Burns & Emergency Care Unit',
    warning: 'Large, deep, electrical, or facial burns require immediate hospital care.',
    firstAidSteps: [
      'Cool the burned area gently with clean cool (not ice-cold) running water for 10–20 minutes.',
      'Never apply butter, oil, toothpaste, or ice.',
      'Cover loosely with a clean, non-fluffy cloth or cling wrap.',
    ],
  },
  {
    category: 'Unconsciousness',
    specialist: 'Neurologist',
    specialistLabel: 'Emergency Neurologist',
    warning: 'Check responsiveness and breathing — call 112 immediately.',
    firstAidSteps: [
      'Tap shoulders and shout gently to check response.',
      'If breathing normally, place in the side recovery position.',
      'If not breathing normally, begin hands-only CPR (100–120 chest compressions/min) if trained and stay with 112.',
    ],
  },
  {
    category: 'Other urgent situations',
    specialist: 'Psychiatrist',
    specialistLabel: 'On-Call Emergency & Crisis Desk',
    warning: 'For sudden poisoning, allergic swelling, or mental health crisis, call 112 or 14416.',
    firstAidSteps: [
      'Call 112 for medical crises or 14416 for mental health crises immediately.',
      'Keep any medicine/substance packet nearby to show paramedics.',
      'Stay beside the person until qualified help takes over.',
    ],
  },
];

export const EmergencyPage: React.FC = () => {
  const { emergencyContacts, addEmergencyContact, deleteEmergencyContact } = useApp();
  const [selectedGuide, setSelectedGuide] = useState<EmergencyGuide>(EMERGENCY_GUIDES[0]);
  const [sosActivated, setSosActivated] = useState(false);
  const [dispatchedAmbulance, setDispatchedAmbulance] = useState<string | null>(null);
  const [connectedDocId, setConnectedDocId] = useState<string | null>(null);

  const [locationConsent, setLocationConsent] = useState(false);
  const [locationText, setLocationText] = useState('');
  const [locationError, setLocationError] = useState('');

  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const matchedEmergencyDoctors = DEMO_DOCTORS.filter(
    (d) => d.specialty === selectedGuide.specialist || d.emergencyOnCall
  );

  const handleShareLocation = () => {
    if (!locationConsent) return;
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        setLocationText(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`);
      },
      () => {
        setLocationError('Location permission denied or unavailable. Share your landmark verbally on 112.');
      }
    );
  };

  return (
    <div className="space-y-8">
      {/* Immediate Life-Threatening Instruction Banner */}
      <div className="rounded-3xl bg-red-600 text-white p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold uppercase tracking-wide">
              <ShieldAlert className="w-4 h-4" />
              Works Offline • Do Not Wait For Forms Or AI Chat
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold">
              Emergency SOS & Problem-Specific Doctor Connect
            </h1>
            <p className="text-red-50 text-sm sm:text-base">
              In life-threatening situations, tap <strong>Call 112</strong> or <strong>108 Ambulance</strong>{' '}
              immediately. Choose a problem below for urgent specialist routing and offline first-aid steps.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSosActivated(true)}
              className="sos-pulse px-8 py-5 rounded-3xl bg-white text-red-700 font-extrabold text-xl shadow-lg hover:bg-red-50 flex items-center justify-center gap-3 cursor-pointer"
            >
              <Siren className="w-7 h-7 text-red-600" />
              TAP SOS ALERT
            </button>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="tel:112"
                className="px-4 py-3 rounded-2xl bg-red-900 hover:bg-red-950 text-white font-bold text-sm text-center flex items-center justify-center gap-1.5"
              >
                <PhoneCall className="w-4 h-4" /> Call 112
              </a>
              <a
                href="tel:108"
                className="px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm text-center flex items-center justify-center gap-1.5"
              >
                <Ambulance className="w-4 h-4" /> Call 108
              </a>
            </div>
          </div>
        </div>

        {sosActivated && (
          <div className="mt-5 p-4 rounded-2xl bg-red-950/70 border border-red-300 text-sm flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong>SOS Demo Alert Ready:</strong> Tap{' '}
              <a href="tel:112" className="underline font-bold text-amber-300">
                112
              </a>{' '}
              to place an actual call from your phone, or share your GPS link below with trusted contacts.
            </div>
            <button
              type="button"
              onClick={() => setSosActivated(false)}
              className="px-3 py-1 rounded-lg bg-white/20 text-xs font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Problem-Specific Emergency Categories + Specialist Connectivity */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-red-600" />
            Select Emergency Category (Offline First-Aid & Specialist Connect)
          </h2>

          <div className="flex flex-wrap gap-2">
            {EMERGENCY_GUIDES.map((g) => (
              <button
                key={g.category}
                type="button"
                onClick={() => {
                  setSelectedGuide(g);
                  setConnectedDocId(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  selectedGuide.category === g.category
                    ? 'bg-red-600 text-white border-red-600'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {g.category}
              </button>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-red-800 dark:text-red-200">
                {selectedGuide.category} — Immediate Steps
              </h3>
              <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold">
                Matched Specialist: {selectedGuide.specialistLabel}
              </span>
            </div>
            <p className="text-sm font-semibold text-red-700 dark:text-red-300">
              {selectedGuide.warning}
            </p>
            <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
              {selectedGuide.firstAidSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          {/* Condition-Specific Emergency Doctor Connectivity */}
          <div className="space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-teal-600" />
              On-Call Emergency Specialists for “{selectedGuide.category}” (Demo)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchedEmergencyDoctors.slice(0, 4).map((doc) => (
                <div
                  key={doc.id}
                  className={`p-4 rounded-2xl border ${
                    doc.specialty === selectedGuide.specialist
                      ? 'border-red-300 bg-red-50/40 dark:bg-red-950/20 dark:border-red-800'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm">{doc.name}</div>
                      <div className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                        {doc.specialty} • {doc.city}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{doc.hospitalName}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      On-Call (Demo)
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setConnectedDocId(doc.id)}
                      className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {connectedDocId === doc.id ? 'Priority Ping Sent (Demo)' : 'Urgent Doctor Connect (Demo)'}
                    </button>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        doc.hospitalName + ' ' + doc.city
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Hospital Map ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Ambulance Availability Demo + Trusted Contacts */}
        <div className="space-y-6">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Ambulance className="w-5 h-5 text-red-600" />
                Ambulance Availability
              </h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                Demo Tracker
              </span>
            </div>

            <div className="space-y-2.5">
              {DEMO_AMBULANCES.map((amb) => (
                <div
                  key={amb.id}
                  className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold">{amb.unit}</div>
                    <div className="text-[11px] text-slate-500">
                      {amb.distanceKm} km away • ETA ~{amb.etaMins} min • {amb.status}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDispatchedAmbulance(amb.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      dispatchedAmbulance === amb.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-red-600 hover:bg-red-700 text-white'
                    }`}
                  >
                    {dispatchedAmbulance === amb.id ? 'Requested (Demo)' : 'Request'}
                  </button>
                </div>
              ))}
            </div>
            {dispatchedAmbulance && (
              <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Demonstration dispatch simulated. For real emergencies, always dial 108 or 112.
              </p>
            )}
          </div>

          {/* Share Location with Consent */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <h2 className="font-bold text-base flex items-center gap-2">
              <MapPin className="w-4 h-4 text-sky-600" />
              Share Location With Trusted Contact
            </h2>
            <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={locationConsent}
                onChange={(e) => setLocationConsent(e.target.checked)}
                className="mt-0.5"
              />
              I give permission to read my device GPS coordinates to generate a shareable map link.
            </label>
            <button
              type="button"
              disabled={!locationConsent}
              onClick={handleShareLocation}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                locationConsent
                  ? 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Share2 className="w-4 h-4" /> Get Live Location Link
            </button>
            {locationText && (
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-xs break-all">
                <a href={locationText} target="_blank" rel="noreferrer" className="underline font-bold">
                  {locationText}
                </a>
              </div>
            )}
            {locationError && <p className="text-xs text-red-600">{locationError}</p>}
          </div>
        </div>
      </section>

      {/* Emergency Contact Management */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600" />
            Trusted Emergency Contacts
          </h2>
          <Link to="/doctors" className="text-xs font-bold text-teal-600 hover:underline">
            Find Nearby Hospitals →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {emergencyContacts.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between"
            >
              <div>
                <div className="font-bold text-sm">{c.name}</div>
                <div className="text-xs text-slate-500">{c.relation}</div>
                <a href={`tel:${c.phone}`} className="text-xs font-bold text-teal-600 underline">
                  {c.phone}
                </a>
              </div>
              <button
                type="button"
                onClick={() => deleteEmergencyContact(c.id)}
                aria-label={`Delete ${c.name}`}
                className="p-2 rounded-lg text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim() || !newPhone.trim()) return;
            addEmergencyContact({
              name: newName.trim(),
              relation: newRelation.trim() || 'Family',
              phone: newPhone.trim(),
            });
            setNewName('');
            setNewRelation('');
            setNewPhone('');
          }}
          className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Contact Name"
            required
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <input
            type="text"
            value={newRelation}
            onChange={(e) => setNewRelation(e.target.value)}
            placeholder="Relation (e.g., Sister)"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <input
            type="tel"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="Phone (+91 ...)"
            required
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Contact
          </button>
        </form>
      </section>
    </div>
  );
};
