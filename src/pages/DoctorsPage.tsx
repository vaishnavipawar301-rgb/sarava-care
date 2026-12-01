import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Stethoscope,
  Video,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_DOCTORS } from '../data/mockData';
import { Doctor, Specialty } from '../types';
import { matchSpecialtyFromConcern } from '../utils/saathiAiEngine';

const ALL_SPECIALTIES: ('All' | Specialty)[] = [
  'All',
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Gynecologist',
  'Pediatrician',
  'Dentist',
  'Orthopedic',
  'Neurologist',
  'Psychiatrist',
  'Ophthalmologist',
];

export const DoctorsPage: React.FC = () => {
  const { activeMember, appointments, bookAppointment, cancelAppointment, lowDataMode } = useApp();
  const [searchParams] = useSearchParams();

  const initialSpec = (searchParams.get('specialty') as Specialty) || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [specialty, setSpecialty] = useState<'All' | Specialty>(
    ALL_SPECIALTIES.includes(initialSpec) ? initialSpec : 'All'
  );
  const [modeFilter, setModeFilter] = useState<'All' | 'Online Video' | 'In-Clinic'>('All');
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);
  const [maxFee, setMaxFee] = useState(800);

  // Smart Doctor Match
  const [concernInput, setConcernInput] = useState('');
  const [smartMatchResult, setSmartMatchResult] = useState<{
    specialty: Specialty;
    reason: string;
  } | null>(null);

  // Selected Doctor for Map / Booking
  const [selectedMapDoc, setSelectedMapDoc] = useState<Doctor>(DEMO_DOCTORS[0]);
  const [bookingDoc, setBookingDoc] = useState<Doctor | null>(null);
  const [bookDate, setBookDate] = useState('2026-12-03');
  const [bookTime, setBookTime] = useState('10:30 AM');
  const [bookMode, setBookMode] = useState<'Online Video' | 'In-Clinic'>('Online Video');
  const [bookReason, setBookReason] = useState('');
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState('');

  const filteredDoctors = useMemo(() => {
    return DEMO_DOCTORS.filter((d) => {
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.hospitalName.toLowerCase().includes(q);
      const matchesSpec = specialty === 'All' || d.specialty === specialty;
      const matchesMode = modeFilter === 'All' || d.modes.includes(modeFilter);
      const matchesAvail = !onlyAvailableToday || d.availableToday;
      const matchesFee = d.feeInr <= maxFee;
      return matchesQuery && matchesSpec && matchesMode && matchesAvail && matchesFee;
    });
  }, [query, specialty, modeFilter, onlyAvailableToday, maxFee]);

  const handleSmartMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concernInput.trim()) return;
    const match = matchSpecialtyFromConcern(concernInput);
    setSmartMatchResult(match);
    setSpecialty(match.specialty);
  };

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoc) return;
    bookAppointment({
      doctorId: bookingDoc.id,
      doctorName: bookingDoc.name,
      specialty: bookingDoc.specialty,
      hospitalName: bookingDoc.hospitalName,
      memberId: activeMember.id,
      memberName: activeMember.name,
      date: bookDate,
      timeSlot: bookTime,
      mode: bookMode,
      reason: bookReason || 'General consultation',
    });
    setBookingSuccessMsg(
      `Demonstration appointment recorded for ${activeMember.name} with ${bookingDoc.name} on ${bookDate} at ${bookTime}. (Fictional demo booking — not an actual clinic reservation.)`
    );
    setBookingDoc(null);
    setBookReason('');
  };

  return (
    <div className="space-y-8">
      {/* Header + Fictional Demo Notice */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Stethoscope className="w-6 h-6 text-teal-600" />
            Smart Doctor & Hospital Finder
          </h1>
          <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 text-xs font-bold">
            Demonstration Data — Sample Fictional Profiles
          </span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Search doctors by specialty, location, or consultation mode. Doctor profiles and bookings
          shown here are fictional demonstration data for prototype evaluation.
        </p>

        {/* Smart Doctor Match */}
        <form
          onSubmit={handleSmartMatch}
          className="mt-3 p-4 rounded-2xl bg-gradient-to-r from-teal-50 to-sky-50 dark:from-slate-800 dark:to-slate-800 border border-teal-200 dark:border-slate-700 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-teal-800 dark:text-teal-300">
            <Sparkles className="w-4 h-4" />
            Smart Doctor Match (AI Specialty Guide — Non-Diagnostic)
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={concernInput}
              onChange={(e) => setConcernInput(e.target.value)}
              placeholder="Describe your general concern (e.g., knee pain, chest discomfort, skin rash, eye blur)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-700 text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm cursor-pointer"
            >
              Suggest Specialty
            </button>
          </div>
          {smartMatchResult && (
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 pt-1">
              Suggested Specialty:{' '}
              <strong className="text-teal-700 dark:text-teal-300">{smartMatchResult.specialty}</strong>{' '}
              — {smartMatchResult.reason}
            </div>
          )}
        </form>
      </div>

      {/* Filters */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search doctor, hospital, or city..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
        </div>

        <select
          aria-label="Filter by specialty"
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value as 'All' | Specialty)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          {ALL_SPECIALTIES.map((sp) => (
            <option key={sp} value={sp}>
              {sp === 'All' ? 'All Specialties' : sp}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by consultation mode"
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as 'All' | 'Online Video' | 'In-Clinic')}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        >
          <option value="All">Online & In-Clinic</option>
          <option value="Online Video">Online Video Only</option>
          <option value="In-Clinic">In-Clinic Only</option>
        </select>

        <div className="flex flex-col justify-center gap-1">
          <label className="text-xs font-semibold flex justify-between">
            <span>Max Fee (Demo)</span>
            <span>₹{maxFee}</span>
          </label>
          <input
            type="range"
            min={200}
            max={800}
            step={50}
            value={maxFee}
            onChange={(e) => setMaxFee(Number(e.target.value))}
          />
          <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={onlyAvailableToday}
              onChange={(e) => setOnlyAvailableToday(e.target.checked)}
            />
            Available Today
          </label>
        </div>
      </div>

      {bookingSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 text-sm flex items-start gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <span>{bookingSuccessMsg}</span>
        </div>
      )}

      {/* Doctors List + Hospital Map Discovery */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDoctors.length === 0 ? (
            <div className="md:col-span-2 p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
              No demo doctors match the selected filters. Try widening fee or specialty filters.
            </div>
          ) : (
            filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold">
                      {doc.specialty}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        doc.availableToday
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {doc.availableToday ? 'Available Today' : 'Next Slot Tomorrow'}
                    </span>
                  </div>
                  <h3 className="font-bold text-base pt-1">{doc.name}</h3>
                  <p className="text-xs text-slate-500">
                    {doc.qualification} • {doc.experienceYears} yrs exp
                  </p>
                  <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                    {doc.hospitalName}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    {doc.address}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    {doc.timings}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    {doc.phone}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {doc.modes.map((m) => (
                      <span
                        key={m}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold"
                      >
                        {m === 'Online Video' && <Video className="w-3 h-3 text-sky-600" />}
                        {m}
                      </span>
                    ))}
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 text-[11px] font-bold">
                      Est. Fee: ₹{doc.feeInr} (Demo)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingDoc(doc);
                      setBookMode(doc.modes[0]);
                    }}
                    className="flex-1 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Book Demo Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMapDoc(doc)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Map
                  </button>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${doc.lat}&mlon=${doc.lng}#map=14/${doc.lat}/${doc.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Directions <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Map Discovery Panel */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4 h-fit">
          <h2 className="font-bold text-base flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sky-600" />
            Hospital Map Discovery (OpenStreetMap)
          </h2>
          <div className="text-xs">
            <div className="font-bold text-sm">{selectedMapDoc.hospitalName}</div>
            <div className="text-slate-500">{selectedMapDoc.address}</div>
          </div>

          {!lowDataMode ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 h-64 bg-slate-100 dark:bg-slate-800">
              <iframe
                title={`Map of ${selectedMapDoc.hospitalName}`}
                className="w-full h-full border-0"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                  selectedMapDoc.lng - 0.04
                }%2C${selectedMapDoc.lat - 0.03}%2C${selectedMapDoc.lng + 0.04}%2C${
                  selectedMapDoc.lat + 0.03
                }&layer=mapnik&marker=${selectedMapDoc.lat}%2C${selectedMapDoc.lng}`}
              />
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
              Map embed paused in Low-Internet Mode to save mobile data. Use the external directions link below when needed.
            </div>
          )}

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${selectedMapDoc.lat},${selectedMapDoc.lng}`}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            Open External Directions <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Appointment Booking Modal */}
      {bookingDoc && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-extrabold">Book Demonstration Appointment</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {bookingDoc.name} • {bookingDoc.specialty} ({bookingDoc.hospitalName})
            </p>
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                This is a local prototype simulation for {activeMember.name} — no real clinic
                booking is transmitted.
              </span>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Consultation Mode</label>
                <select
                  value={bookMode}
                  onChange={(e) => setBookMode(e.target.value as 'Online Video' | 'In-Clinic')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {bookingDoc.modes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Time Slot</label>
                  <select
                    value={bookTime}
                    onChange={(e) => setBookTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option>09:30 AM</option>
                    <option>10:30 AM</option>
                    <option>12:00 PM</option>
                    <option>05:30 PM</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Visit Note</label>
                <input
                  type="text"
                  value={bookReason}
                  onChange={(e) => setBookReason(e.target.value)}
                  placeholder="Brief reason for visit..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingDoc(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs cursor-pointer"
                >
                  Confirm Demo Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Appointments Confirmation & Cancellation List */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-600" />
          Scheduled Appointments (Demo Queue)
        </h2>

        {appointments.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments scheduled yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {appointments.map((appt) => (
              <div
                key={appt.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">{appt.doctorName}</div>
                  <div className="text-xs text-slate-500">
                    {appt.specialty} • {appt.mode} • Patient: {appt.memberName}
                  </div>
                  <div className="text-xs font-semibold text-teal-700 dark:text-teal-300 mt-1">
                    {appt.date} at {appt.timeSlot}
                  </div>
                  <span
                    className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      appt.status === 'Cancelled'
                        ? 'bg-slate-200 text-slate-700'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {appt.status}
                  </span>
                </div>
                {appt.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => cancelAppointment(appt.id)}
                    className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
