import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  PackageCheck,
  Pill,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_MEDICINES } from '../data/mockData';

const DEMO_INTERACTION_PAIRS: { a: string; b: string; warning: string }[] = [
  {
    a: 'aspirin',
    b: 'warfarin',
    warning:
      'Reference Demo Warning: Combining Aspirin with blood thinners like Warfarin can increase bleeding risk. Only use together if explicitly prescribed and monitored by a doctor.',
  },
  {
    a: 'aspirin',
    b: 'ibuprofen',
    warning:
      'Reference Demo Warning: Taking multiple NSAIDs together (such as Aspirin and Ibuprofen) may increase stomach irritation risk. Consult a pharmacist or doctor.',
  },
  {
    a: 'paracetamol',
    b: 'alcohol',
    warning:
      'Reference Demo Warning: Combining Paracetamol with alcohol increases liver strain risk.',
  },
];

export const MedicinePage: React.FC = () => {
  const {
    activeMember,
    reminders,
    addReminder,
    toggleReminderTaken,
    deleteReminder,
    deliveryOrders,
    placeDeliveryOrder,
  } = useApp();

  const [query, setQuery] = useState('');
  const [medA, setMedA] = useState('Aspirin');
  const [medB, setMedB] = useState('Warfarin');

  // Reminder Form
  const [remName, setRemName] = useState('');
  const [remDosage, setRemDosage] = useState('');
  const [remTime, setRemTime] = useState('08:30');
  const [notifStatus, setNotifStatus] = useState('');

  // Rural Home Delivery Form
  const [delMed, setDelMed] = useState('ORS Oral Rehydration Salts (Demo Reference)');
  const [delPin, setDelPin] = useState('');
  const [delPhone, setDelPhone] = useState('');
  const [delRx, setDelRx] = useState(true);

  const filteredMeds = useMemo(() => {
    const q = query.toLowerCase();
    return DEMO_MEDICINES.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [query]);

  const interactionMatch = useMemo(() => {
    const a = medA.toLowerCase().trim();
    const b = medB.toLowerCase().trim();
    if (!a || !b) return null;
    return (
      DEMO_INTERACTION_PAIRS.find(
        (p) => (a.includes(p.a) && b.includes(p.b)) || (a.includes(p.b) && b.includes(p.a))
      ) || null
    );
  }, [medA, medB]);

  const testBrowserNotification = async () => {
    if (!('Notification' in window)) {
      setNotifStatus('Browser notifications are not supported on this device; schedule stays visible below.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      new Notification('Sarva Care Medicine Reminder (Demo)', {
        body: `Time for scheduled health check / prescribed dose for ${activeMember.name}.`,
      });
      setNotifStatus('Test notification sent!');
    } else {
      setNotifStatus('Notification permission declined; reminders remain active on screen.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Safety Notice */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Pill className="w-6 h-6 text-teal-600" />
            Medicine Guide, Reminders & Rural Home Delivery
          </h1>
          <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 text-xs font-bold">
            Demonstration Reference Data — Never Self-Medicate
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-950 dark:text-amber-100 flex items-start gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Medicine entries shown here are <strong>demonstration educational summaries</strong> (not
            a live pharmacy database). Always follow a qualified doctor’s prescription and never start
            or change doses without medical advice.
          </span>
        </div>
      </div>

      {/* Search + Medicine Reference Cards */}
      <section className="space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search medicine name or category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMeds.map((med) => (
            <div
              key={med.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                    {med.category}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      med.prescriptionRequired
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {med.prescriptionRequired ? 'Prescription Required' : 'General Reference'}
                  </span>
                </div>
                <h2 className="font-bold text-base">{med.name}</h2>
                <p className="text-xs text-slate-500">Generic: {med.genericName}</p>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>General Use:</strong> {med.uses}
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-xl">
                  <strong>Precautions:</strong> {med.precautions}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="font-semibold text-teal-700 dark:text-teal-300">
                  Rural Delivery Eligible
                </span>
                <button
                  type="button"
                  onClick={() => setDelMed(med.name)}
                  className="font-bold text-sky-600 hover:underline cursor-pointer"
                >
                  Request Delivery →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interaction Checker + Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interaction Check */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Medicine Interaction Check (Reference Demo)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Checks against our sample reference pairs only. Always confirm every combination with a
            licensed pharmacist or physician.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={medA}
              onChange={(e) => setMedA(e.target.value)}
              placeholder="First medicine (e.g. Aspirin)"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="text"
              value={medB}
              onChange={(e) => setMedB(e.target.value)}
              placeholder="Second medicine (e.g. Warfarin)"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          {interactionMatch ? (
            <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-300 text-xs text-red-900 dark:text-red-100 font-semibold">
              {interactionMatch.warning}
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
              No warning found in the small demonstration dataset — this does not guarantee safety;
              verify with a clinical pharmacist before combining medicines.
            </div>
          )}
        </div>

        {/* Daily Medication Schedule & Reminders */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Bell className="w-5 h-5 text-teal-600" />
              Daily Medication Schedule ({activeMember.name})
            </h2>
            <button
              type="button"
              onClick={testBrowserNotification}
              className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold cursor-pointer"
            >
              Test Reminder Alert
            </button>
          </div>
          {notifStatus && <p className="text-xs text-sky-700 dark:text-sky-300">{notifStatus}</p>}

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={rem.takenToday}
                    onChange={() => toggleReminderTaken(rem.id)}
                    aria-label={`Mark ${rem.medicineName} taken`}
                    className="w-4 h-4 accent-teal-600 cursor-pointer"
                  />
                  <div>
                    <div
                      className={`text-sm font-bold ${
                        rem.takenToday ? 'line-through text-slate-400' : ''
                      }`}
                    >
                      {rem.medicineName}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {rem.time} • {rem.dosageNote}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteReminder(rem.id)}
                  aria-label="Delete reminder"
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!remName.trim()) return;
              addReminder({
                memberId: activeMember.id,
                medicineName: remName.trim(),
                dosageNote: remDosage.trim() || 'Follow doctor prescription',
                time: remTime,
              });
              setRemName('');
              setRemDosage('');
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2"
          >
            <input
              type="text"
              value={remName}
              onChange={(e) => setRemName(e.target.value)}
              placeholder="Medicine name"
              required
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={remDosage}
              onChange={(e) => setRemDosage(e.target.value)}
              placeholder="Instruction note"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="time"
              value={remTime}
              onChange={(e) => setRemTime(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>
      </div>

      {/* Remote & Rural Home Delivery for Medicines */}
      <section className="rounded-3xl bg-gradient-to-br from-sky-50 to-emerald-50 dark:from-slate-900 dark:to-slate-900 border border-sky-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Truck className="w-6 h-6 text-sky-600" />
              Rural & Remote Area Medicine Home Delivery (Demo)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Connecting villages and remote PIN codes with verified pharmacy dispatch & ASHA /
              community courier support. Prescription medicines require valid doctor prescription upload.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-sky-600 text-white text-xs font-bold">
            Rural Dispatch Simulation
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!delPin.trim() || !delPhone.trim()) return;
            placeDeliveryOrder({
              medicineName: delMed,
              villageOrPin: delPin.trim(),
              recipientName: activeMember.name,
              phone: delPhone.trim(),
              hasPrescription: delRx,
            });
            setDelPin('');
            setDelPhone('');
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <select
            aria-label="Select medicine for rural delivery"
            value={delMed}
            onChange={(e) => setDelMed(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          >
            {DEMO_MEDICINES.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name} (Est. ₹{m.demoPriceInr})
              </option>
            ))}
          </select>

          <input
            type="text"
            value={delPin}
            onChange={(e) => setDelPin(e.target.value)}
            placeholder="Village Name / PIN Code"
            required
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />

          <input
            type="tel"
            value={delPhone}
            onChange={(e) => setDelPhone(e.target.value)}
            placeholder="Mobile Number"
            required
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />

          <button
            type="submit"
            className="py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
          >
            Request Rural Delivery (Demo)
          </button>
        </form>

        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={delRx}
            onChange={(e) => setDelRx(e.target.checked)}
          />
          I confirm a valid doctor prescription will be verified on delivery for prescription-only medicines.
        </label>

        {deliveryOrders.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {deliveryOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-sky-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    <PackageCheck className="w-4 h-4 text-emerald-600" />
                    {ord.medicineName}
                  </div>
                  <div className="text-slate-500">
                    To: {ord.recipientName} • Village/PIN: {ord.villageOrPin} • {ord.createdAt}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  {ord.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
