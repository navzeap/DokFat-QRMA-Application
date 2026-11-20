import React, { useState } from 'react';
import { FolderHeart, Search, Plus, ShieldCheck, UserCheck, FileText, Activity, X } from 'lucide-react';
import { Patient } from '../types/qrma';

interface MedicalRecordsViewProps {
  patients: Patient[];
  onSelectPatient: (patientName: string) => void;
}

export const MedicalRecordsView: React.FC<MedicalRecordsViewProps> = ({ patients, onSelectPatient }) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [selectedPatientName, setSelectedPatientName] = useState(patients[0]?.name || 'Juan Dela Cruz');
  const [entryType, setEntryType] = useState('Progress Note');
  const [chiefComplaint, setChiefComplaint] = useState('Occasional joint stiffness and mild fatigue');
  const [clinicalNotes, setClinicalNotes] = useState('Advised hydration, cellular detox protocol, and daily light exercise.');

  const [records, setRecords] = useState(patients);

  const filtered = records.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.code.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddMedicalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    setRecords((prev) =>
      prev.map((p) =>
        p.name === selectedPatientName
          ? { ...p, qrmaScanCount: p.qrmaScanCount + 1, lastVisit: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) }
          : p
      )
    );
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Electronic Health Records (EHR)</h1>
          <p className="text-slate-500 text-sm mt-0.5">Comprehensive clinical histories, physical examinations, and long-term wellness tracking.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Medical Entry
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search medical record by patient name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <span className="text-xs text-slate-500 font-semibold">
          Total Registered EHR Files: <span className="text-slate-900 font-bold">{patients.length}</span>
        </span>
      </div>

      {/* EHR Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((patient) => (
          <div key={patient.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md border border-emerald-200">
                {patient.code}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Last Visit: {patient.lastVisit}
              </span>
            </div>

            <div>
              <h3 className="font-black text-slate-900 text-base">{patient.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{patient.age} yrs • {patient.gender} • Blood Type: {patient.bloodType}</p>
            </div>

            <div className="space-y-1.5 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p className="text-slate-400 text-[10px] font-bold uppercase">Clinical Snapshot:</p>
              <p className="text-slate-700 font-medium">Completed {patient.qrmaScanCount} Quantum Resonance Scans.</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {patient.allergies.length > 0 ? (
                  patient.allergies.map((a) => (
                    <span key={a} className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.2 rounded border border-rose-200">
                      ⚠️ {a}
                    </span>
                  ))
                ) : (
                  <span className="text-[10px] text-emerald-700 font-bold">✓ No Known Allergies</span>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium font-mono">{patient.phone}</span>
              <button
                onClick={() => onSelectPatient(patient.name)}
                className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                Open Full EHR File →
              </button>
            </div>
          </div>
        ))}
      </div>
      {/* Modal for Adding Medical Entry */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-800" /> Add Clinical Medical Record
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMedicalEntry} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Patient *</label>
                <select
                  value={selectedPatientName}
                  onChange={(e) => setSelectedPatientName(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Entry Category</label>
                <select
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                >
                  <option value="Progress Note">Progress Note</option>
                  <option value="Initial Consultation">Initial Consultation</option>
                  <option value="Physical Examination">Physical Examination</option>
                  <option value="Follow-up Review">Follow-up Review</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Chief Complaint / Observations</label>
                <input
                  type="text"
                  required
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clinical Notes & Directions</label>
                <textarea
                  rows={3}
                  required
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl shadow-xs"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
