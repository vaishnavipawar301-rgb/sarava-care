import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Activity,
  Camera,
  CheckCircle2,
  Droplets,
  FileCheck2,
  FileHeart,
  Footprints,
  Moon,
  Printer,
  QrCode,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { HealthRecord } from '../types';
import { verifyReportWithLiveAi } from '../utils/saathiAiEngine';

export const RecordsPage: React.FC = () => {
  const {
    activeMember,
    appointments,
    records,
    addRecord,
    deleteRecord,
    waterGlasses,
    setWaterGlasses,
    sleepHours,
    setSleepHours,
    activityMins,
    setActivityMins,
    goals,
    moods,
    gameScores,
  } = useApp();

  const [consentChecked, setConsentChecked] = useState(true);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<HealthRecord['type']>('Blood Test');
  const [docNotes, setDocNotes] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | undefined>(undefined);
  const [scanningState, setScanningState] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [qrCopied, setQrCopied] = useState(false);

  const memberRecords = records.filter((r) => r.memberId === activeMember.id);

  const qrPayload = JSON.stringify({
    platform: 'Sarva Care Health ID (Demo)',
    id: activeMember.abhaDemoId,
    name: activeMember.name,
    age: activeMember.age,
    bloodGroup: activeMember.bloodGroup,
    allergies: activeMember.allergies,
    conditions: activeMember.conditions,
    emergency: `${activeMember.emergencyContactName} (${activeMember.emergencyContactPhone})`,
  });

  const handleFileOrPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    if (!docTitle) setDocTitle(file.name.replace(/\.[^/.]+$/, ''));

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setScanPreviewUrl(String(reader.result));
      reader.readAsDataURL(file);
    } else {
      setScanPreviewUrl(undefined);
    }

    setScanningState('scanning');
    setTimeout(() => setScanningState('done'), 700);
  };

  const handleUploadRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked || !docTitle.trim()) return;

    setScanningState('scanning');
    const aiResult = await verifyReportWithLiveAi({
      title: docTitle.trim(),
      type: docType,
      notes: docNotes.trim(),
      imageBase64: scanPreviewUrl,
    });

    addRecord({
      memberId: activeMember.id,
      title: docTitle.trim(),
      type: docType,
      date: new Date().toISOString().slice(0, 10),
      fileName: selectedFileName || 'scanned_document.jpg',
      scanPreviewUrl,
      aiVerificationStatus: aiResult.aiVerificationStatus,
      aiPlainExplanation: aiResult.aiPlainExplanation,
      notes: docNotes.trim() || 'Uploaded via Sarva Care Scanner',
    });

    setDocTitle('');
    setDocNotes('');
    setSelectedFileName('');
    setScanPreviewUrl(undefined);
    setScanningState('idle');
  };

  const progressChartData = [
    { metric: 'Hydration %', value: Math.min(100, Math.round((waterGlasses / 8) * 100)) },
    { metric: 'Sleep %', value: Math.min(100, Math.round((sleepHours / 8) * 100)) },
    { metric: 'Activity %', value: Math.min(100, Math.round((activityMins / 30) * 100)) },
    {
      metric: 'Mood Avg %',
      value: moods.length
        ? Math.round((moods.reduce((a, b) => a + b.score, 0) / moods.length / 5) * 100)
        : 75,
    },
    {
      metric: 'Mind Score %',
      value: gameScores.length
        ? Math.round(gameScores.reduce((a, b) => a + b.accuracyPct, 0) / gameScores.length)
        : 80,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Personal Profile + QR Health ID Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold flex items-center gap-2">
                <FileHeart className="w-6 h-6 text-teal-600" />
                Personal Health Dashboard & Records
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Profile: <strong>{activeMember.name}</strong> ({activeMember.age} yrs,{' '}
                {activeMember.gender}) • Blood Group: <strong>{activeMember.bloodGroup}</strong>
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold">
              Upcoming Appointments: {appointments.filter((a) => a.status !== 'Cancelled').length}
            </span>
          </div>

          {/* Trackers: Water, Sleep, Activity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-300">
                <Droplets className="w-4 h-4" /> Water Intake
              </div>
              <div className="text-2xl font-extrabold">{waterGlasses} / 8 Glasses</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setWaterGlasses((w) => Math.max(0, w - 1))}
                  className="px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border text-xs font-bold cursor-pointer"
                >
                  -1
                </button>
                <button
                  type="button"
                  onClick={() => setWaterGlasses((w) => Math.min(16, w + 1))}
                  className="px-3 py-1 rounded-lg bg-sky-600 text-white text-xs font-bold cursor-pointer"
                >
                  +1 Glass
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                <Moon className="w-4 h-4" /> Sleep Tracker
              </div>
              <div className="text-2xl font-extrabold">{sleepHours.toFixed(1)} hrs</div>
              <input
                type="range"
                min={3}
                max={11}
                step={0.5}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                aria-label="Hours of sleep"
                className="w-full"
              />
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <Footprints className="w-4 h-4" /> Physical Activity
              </div>
              <div className="text-2xl font-extrabold">{activityMins} mins</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActivityMins((m) => m + 10)}
                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  +10 min Walk
                </button>
                <button
                  type="button"
                  onClick={() => setActivityMins(0)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border text-xs font-bold cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Health Goals Progress Bars */}
          <div className="space-y-2 pt-1">
            <h2 className="text-sm font-bold">Daily Health Goals</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {goals.map((g) => {
                const pct = Math.min(100, Math.round((g.current / g.target) * 100));
                return (
                  <div key={g.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs">
                    <div className="flex justify-between font-semibold mb-1">
                      <span>{g.title}</span>
                      <span>
                        {g.current}/{g.target} {g.unit}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-teal-500 to-emerald-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* QR Health ID Card */}
        <div className="rounded-3xl bg-gradient-to-br from-teal-700 via-sky-700 to-emerald-700 text-white p-6 shadow-xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-extrabold text-base">
              <QrCode className="w-5 h-5" />
              QR Health ID Card
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20">
              Offline Ready
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl mx-auto shadow-inner">
            <QRCodeSVG value={qrPayload} size={148} level="M" />
          </div>

          <div className="text-xs space-y-1 bg-white/10 rounded-2xl p-3">
            <div>
              <strong>ID:</strong> {activeMember.abhaDemoId}
            </div>
            <div>
              <strong>Name:</strong> {activeMember.name} ({activeMember.bloodGroup})
            </div>
            <div>
              <strong>Allergies:</strong> {activeMember.allergies}
            </div>
            <div>
              <strong>ICE:</strong> {activeMember.emergencyContactPhone}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(activeMember.abhaDemoId);
                setQrCopied(true);
                setTimeout(() => setQrCopied(false), 2000);
              }}
              className="flex-1 py-2 rounded-xl bg-white text-teal-800 text-xs font-bold cursor-pointer"
            >
              {qrCopied ? 'ID Copied!' : 'Copy Health ID'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
          </div>
        </div>
      </div>

      {/* Recovery & Progress Report Visualization */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600" />
            Overall Wellness & Recovery Progress Report
          </h2>
          <span className="text-xs text-slate-500">
            Combines Hydration, Sleep, Activity, Mood & Mind Game Recovery Scores
          </span>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={progressChartData}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#0d9488" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* AI Report Verification & Photo Scanner */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Camera className="w-5 h-5 text-sky-600" />
            Photo Scanner & AI Report Verification (Demo)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Scan a prescription or lab report using your camera or upload a file. Sarva Care verifies
            readability and provides a plain-language educational guide (never diagnoses from reports).
          </p>

          <form onSubmit={handleUploadRecord} className="space-y-3 text-sm">
            <label className="flex items-start gap-2 text-xs font-semibold p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I consent to storing this health document locally in my browser profile. I can delete
                it anytime.
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="Document title (e.g., Thyroid Panel)"
                required
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as HealthRecord['type'])}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option value="Blood Test">Blood Test</option>
                <option value="Prescription">Prescription</option>
                <option value="Medical Document">Medical Document</option>
                <option value="Consultation Note">Consultation Note</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center justify-center gap-2 p-3 rounded-2xl border-2 border-dashed border-sky-300 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/20 text-xs font-bold text-sky-700 dark:text-sky-300 cursor-pointer hover:bg-sky-50">
                <Camera className="w-4 h-4" />
                Photo Scanner (Camera)
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileOrPhotoSelect}
                  className="hidden"
                />
              </label>

              <label className="flex items-center justify-center gap-2 p-3 rounded-2xl border-2 border-dashed border-teal-300 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/20 text-xs font-bold text-teal-700 dark:text-teal-300 cursor-pointer hover:bg-teal-50">
                <Upload className="w-4 h-4" />
                Upload PDF / Image
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileOrPhotoSelect}
                  className="hidden"
                />
              </label>
            </div>

            {scanningState !== 'idle' && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs flex items-center justify-between">
                <span>
                  {scanningState === 'scanning'
                    ? 'Running AI document readability & format check...'
                    : `AI Verification Ready: ${selectedFileName}`}
                </span>
                {scanningState === 'done' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              </div>
            )}

            {scanPreviewUrl && (
              <img
                src={scanPreviewUrl}
                alt="Scanned document preview"
                className="max-h-36 rounded-xl border border-slate-200 object-contain"
              />
            )}

            <input
              type="text"
              value={docNotes}
              onChange={(e) => setDocNotes(e.target.value)}
              placeholder="Optional note (e.g., clinic name or date)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />

            <button
              type="submit"
              disabled={!consentChecked}
              className={`w-full py-2.5 rounded-xl font-bold text-sm ${
                consentChecked
                  ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              Verify & Save Medical Record
            </button>
          </form>
        </div>

        {/* Saved Records List */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-emerald-600" />
            Verified Records Vault ({memberRecords.length})
          </h2>

          <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
            {memberRecords.length === 0 ? (
              <p className="text-sm text-slate-500">No medical documents uploaded for {activeMember.name} yet.</p>
            ) : (
              memberRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                        {rec.type}
                      </span>
                      <h3 className="font-bold text-sm mt-1">{rec.title}</h3>
                      <div className="text-[11px] text-slate-500">
                        {rec.date} • {rec.fileName}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteRecord(rec.id)}
                      aria-label={`Delete ${rec.title}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {rec.aiVerificationStatus}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl">
                    {rec.aiPlainExplanation}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
