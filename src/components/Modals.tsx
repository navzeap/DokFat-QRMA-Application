import React, { useState, useEffect, useMemo } from 'react';
import { DokfatLogo } from './DokfatLogo';
import { X, Search, Activity, Calendar, Stethoscope, Users, FileText, Pill, UserPlus, ArrowRight } from 'lucide-react';
import { QueueItem, QueueStatus, ServiceType, Patient } from '../types/qrma';

interface WalkInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddWalkIn: (newItem: QueueItem) => void;
  nextQueueNumber?: number;
}

export const WalkInModal: React.FC<WalkInModalProps> = ({
  isOpen,
  onClose,
  onAddWalkIn,
  nextQueueNumber = 8,
}) => {
  const [patientName, setPatientName] = useState('');
  const [age, setAge] = useState<number>(35);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [phone, setPhone] = useState('0917 000 0000');
  const [service, setService] = useState<ServiceType>('Consultation');
  const [practitioner, setPractitioner] = useState('Dok Fatima');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = patientName.trim();
    if (!trimmedName) return;

    const initials = trimmedName
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const nowFormatted = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newItem: QueueItem = {
      id: `q-${Date.now()}`,
      queueNumber: nextQueueNumber,
      patientId: `p-${Date.now()}`,
      patientName: trimmedName,
      patientInitials: initials || 'PT',
      age: Math.max(1, Math.min(120, Number(age) || 35)),
      gender,
      phone: phone.trim() || '0917 000 0000',
      scheduledTime: nowFormatted,
      service,
      status: 'Waiting' as QueueStatus,
      roomOrWaitTime: 'Est. wait: 15 mins',
      practitioner,
      notes: notes.trim(),
      createdTime: nowFormatted,
    };

    onAddWalkIn(newItem);
    setPatientName('');
    setNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3 min-w-0">
            <DokfatLogo variant="icon-only" size="sm" />
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 text-base truncate">Register Walk-in Patient</h3>
              <p className="text-xs font-semibold text-emerald-800 truncate">
                DOKFAT Naturopathic Health Services • Ticket #{nextQueueNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Patient Name *</label>
            <input
              type="text"
              required
              autoFocus
              maxLength={100}
              placeholder="e.g. Roberto Cruz"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Age</label>
              <input
                type="number"
                min={1}
                max={120}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-medium font-mono tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-medium font-mono tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Service Type</label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value as ServiceType)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Consultation">Consultation</option>
                <option value="QRMA Scan">QRMA Scan</option>
                <option value="Follow-up">Follow-up</option>
                <option value="ECG Review">ECG Review</option>
                <option value="Lab Review">Lab Review</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assigned Practitioner / Staff</label>
              <select
                value={practitioner}
                onChange={(e) => setPractitioner(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Dok Fatima">Dok Fatima, ND (Chief Naturopathic Practitioner)</option>
                <option value="Clinical Staff">Clinical Staff (Authorized QRMA Operator)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Initial Clinical Notes</label>
            <textarea
              rows={2}
              placeholder="Chief complaint or symptoms..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shadow-xs cursor-pointer"
            >
              Add to Today's Queue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  patients?: Patient[];
  onSelectPatient: (patientName: string) => void;
  onNavigateTab: (tab: string) => void;
  onOpenWalkIn?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  patients = [],
  onSelectPatient,
  onNavigateTab,
  onOpenWalkIn,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const quickLinks = useMemo(
    () => [
      { label: 'Upload QRMA Result', action: () => onNavigateTab('qrma-scanner'), icon: Activity },
      { label: "View Today's Patient Queue", action: () => onNavigateTab('dashboard'), icon: Calendar },
      { label: 'Register Walk-In Patient', action: () => onOpenWalkIn?.(), icon: UserPlus },
      { label: 'View Patients Directory', action: () => onNavigateTab('patients'), icon: Users },
      { label: "Dok Fatima's Herbal & Supplement Protocols", action: () => onNavigateTab('prescriptions'), icon: Pill },
      { label: 'Lab Reports & Diagnostic Scans', action: () => onNavigateTab('lab-reports'), icon: FileText },
      { label: 'View Clinic Inventory & Formulations', action: () => onNavigateTab('inventory'), icon: Stethoscope },
    ],
    [onNavigateTab, onOpenWalkIn]
  );

  const filteredLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickLinks;
    return quickLinks.filter((item) => item.label.toLowerCase().includes(q));
  }, [query, quickLinks]);

  const matchingPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients.slice(0, 4);
    return patients
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query, patients]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-start justify-center pt-12 sm:pt-20 p-3 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-xl w-full p-4 space-y-3 animate-in zoom-in-95 duration-150 max-h-[82vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-3 py-2 border-b border-slate-100 shrink-0">
          <Search className="w-5 h-5 text-emerald-600 shrink-0" />
          <input
            autoFocus
            type="text"
            placeholder="Search patients by name/ID or jump to a module... (ESC to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-sm font-medium text-slate-800 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-4 pr-1 text-xs">
          {/* Matching Patients Section */}
          {matchingPatients.length > 0 && (
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-slate-400 px-3 pt-1">
                {query.trim() ? 'Matching Patients' : 'Recent Patients'}
              </p>
              {matchingPatients.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => {
                    onSelectPatient(patient.name);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-800 hover:text-emerald-950 font-semibold text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {patient.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{patient.name}</p>
                      <p className="text-[11px] text-slate-500 font-mono tabular-nums truncate">
                        {patient.code} · {patient.age} yrs · {patient.phone}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Quick Actions Section */}
          {filteredLinks.length > 0 && (
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-slate-400 px-3 pt-1">Clinical Workspace Actions</p>
              {filteredLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => {
                      item.action();
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 font-semibold text-left transition-colors cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {matchingPatients.length === 0 && filteredLinks.length === 0 && (
            <div className="py-8 text-center text-slate-400">
              <p className="text-sm font-medium">No matching patients or modules found for "{query}".</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
