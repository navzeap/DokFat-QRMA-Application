import React, { useState, useEffect, useMemo } from 'react';
import { useToast } from './FeedbackSystem';
import {
  Users,
  Search,
  Plus,
  Filter,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Activity,
  FileText,
  ShieldCheck,
  ChevronRight,
  UserCheck,
  X,
  Clock,
  Eye,
  Edit,
  MoreVertical,
  Upload,
  SlidersHorizontal,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Stethoscope,
  Heart,
  Thermometer,
  Wind,
  Droplets,
  Scale,
  FileSpreadsheet,
  Pill,
  Printer,
  ChevronLeft,
  ArrowLeft,
  Camera
} from 'lucide-react';
import { Patient } from '../types/qrma';

interface PatientsViewProps {
  patients: Patient[];
  selectedPatientName?: string | null;
  onSelectPatient: (patientName: string) => void;
  onOpenWalkInModal: () => void;
}

export const PatientsView: React.FC<PatientsViewProps> = ({
  patients,
  selectedPatientName,
  onSelectPatient,
  onOpenWalkInModal,
}) => {
  // Mode: 'list' (Image 3) or 'profile' (Image 2)
  const [viewMode, setViewMode] = useState<'list' | 'profile'>(
    selectedPatientName ? 'profile' : 'list'
  );

  const [activeDirectoryTab, setActiveDirectoryTab] = useState<'list' | 'archived' | 'import'>('list');
  const [activeProfileTab, setActiveProfileTab] = useState<
    'Overview' | 'Vitals' | 'Scans' | 'Treatments' | 'Prescriptions' | 'Medical History' | 'Notes & Files' | 'Activity Log'
  >('Overview');
  const { showToast } = useToast();

  // Search and Filter states for Patient Directory
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [genderFilter, setGenderFilter] = useState<string>('All');
  const [ageGroupFilter, setAgeGroupFilter] = useState<string>('All');

  // Selected Patient State
  const initialPatient = patients.find(p => p.name === selectedPatientName) || patients[0] || {
    id: 'p1',
    name: 'Patient',
    code: 'PAT-001',
    age: 30,
    gender: 'Female',
    phone: '0917 000 0000',
    email: 'patient@example.ph',
    address: 'Quezon City',
    bloodType: 'O+',
    allergies: [],
    lastVisit: 'May 20, 2026',
    qrmaScanCount: 1,
    status: 'Active'
  };
  const [selectedPatient, setSelectedPatient] = useState<Patient>(initialPatient);

  useEffect(() => {
    if (selectedPatientName) {
      const match = patients.find((p) => p.name === selectedPatientName);
      if (match) {
        setSelectedPatient(match);
        setViewMode('profile');
      }
    } else if (!selectedPatient && patients.length > 0) {
      setSelectedPatient(patients[0]);
    }
  }, [selectedPatientName, patients]);

  // Vitals recording modal state
  const [isRecordVitalsOpen, setIsRecordVitalsOpen] = useState(false);
  const [vitalBP, setVitalBP] = useState('120/80');
  const [vitalPulse, setVitalPulse] = useState(72);
  const [vitalTemp, setVitalTemp] = useState(36.6);
  const [vitalResp, setVitalResp] = useState(18);
  const [vitalO2, setVitalO2] = useState(98);
  const [vitalWeight, setVitalWeight] = useState(72);

  // Clinical Notes editing state
  const [clinicalNotes, setClinicalNotes] = useState(
    'Patient complains of occasional fatigue and knee pain. Advised to increase water intake and follow calcium-balanced diet.'
  );
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  // Active Treatment Plan State for selected patient
  const [activePlan, setActivePlan] = useState({
    title: 'Calcium Balance & Detox Protocol',
    startDate: 'May 20, 2026',
    nextFollowUp: 'Jun 20, 2026',
    doctor: 'Dr. Maria Santos',
    therapies: ['Sauna Therapy', 'Colonics / Hydrotherapy'],
    diet: ['Low Sodium', 'High Fiber & Anti-Inflammatory'],
    supplementsCount: 3
  });

  // Prescriptions State for selected patient
  const [patientPrescriptions, setPatientPrescriptions] = useState([
    { name: 'Calcium Balance Herbal Extract 500mg', dosage: '1 capsule 2x daily after meals', duration: '30 Days' },
    { name: 'Chlorophyll Detox Liquid 15ml', dosage: '15ml in 250ml warm water before sleep', duration: '14 Days' }
  ]);

  // Modal Dialog States
  const [isNewPlanModalOpen, setIsNewPlanModalOpen] = useState(false);
  const [newPlanTitle, setNewPlanTitle] = useState('Calcium Balance & Cellular Detox Protocol');
  const [newPlanDoctor, setNewPlanDoctor] = useState('Dok Fatima');
  const [newPlanStartDate, setNewPlanStartDate] = useState('May 22, 2026');
  const [newPlanFollowUp, setNewPlanFollowUp] = useState('Jun 22, 2026');

  // Checkbox selections for Treatment Plan
  const [selectedTherapies, setSelectedTherapies] = useState<string[]>([
    'Sauna Therapy',
    'Colonics / Hydrotherapy'
  ]);
  const [selectedDiet, setSelectedDiet] = useState<string[]>([
    'Low Sodium',
    'High Fiber & Anti-Inflammatory'
  ]);
  const [selectedSupplements, setSelectedSupplements] = useState<string[]>([
    'Calcium Balance Extract 500mg',
    'Chlorophyll Detox Liquid'
  ]);
  const [planAdditionalNotes, setPlanAdditionalNotes] = useState('');

  // Checkbox selections for Prescriptions
  const [isNewPrescriptionModalOpen, setIsNewPrescriptionModalOpen] = useState(false);
  const [selectedRxItems, setSelectedRxItems] = useState<string[]>([
    'Calcium Balance Herbal Extract 500mg'
  ]);
  const [selectedRxDosage, setSelectedRxDosage] = useState('1 capsule 2x daily after meals');
  const [selectedRxDuration, setSelectedRxDuration] = useState('30 Days');
  const [rxAdditionalNotes, setRxAdditionalNotes] = useState('');

  const [isEditPatientModalOpen, setIsEditPatientModalOpen] = useState(false);
  const [editName, setEditName] = useState(selectedPatient.name);
  const [editAge, setEditAge] = useState(selectedPatient.age);
  const [editGender, setEditGender] = useState(selectedPatient.gender);
  const [editPhone, setEditPhone] = useState(selectedPatient.phone);
  const [editEmail, setEditEmail] = useState(selectedPatient.email);
  const [editAddress, setEditAddress] = useState(selectedPatient.address);
  const [editBloodType, setEditBloodType] = useState(selectedPatient.bloodType);

  const toggleTherapy = (item: string) => {
    setSelectedTherapies((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const toggleDiet = (item: string) => {
    setSelectedDiet((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const toggleSupplement = (item: string) => {
    setSelectedSupplements((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const toggleRxItem = (item: string) => {
    setSelectedRxItems((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const handleCreateTreatmentPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTherapies = [...selectedTherapies];
    if (planAdditionalNotes.trim()) {
      finalTherapies.push(`Note: ${planAdditionalNotes.trim()}`);
    }
    setActivePlan({
      title: newPlanTitle,
      startDate: newPlanStartDate,
      nextFollowUp: newPlanFollowUp,
      doctor: newPlanDoctor,
      therapies: finalTherapies.length > 0 ? finalTherapies : ['Holistic Therapy Regimen'],
      diet: selectedDiet.length > 0 ? selectedDiet : ['Balanced Nutritional Diet'],
      supplementsCount: selectedSupplements.length
    });
    setIsNewPlanModalOpen(false);
  };

  const handleCreatePrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRxItems.length === 0 && !rxAdditionalNotes.trim()) return;

    const newEntries = selectedRxItems.map((item) => ({
      name: item,
      dosage: selectedRxDosage,
      duration: selectedRxDuration
    }));

    if (rxAdditionalNotes.trim()) {
      newEntries.push({
        name: `Special Note: ${rxAdditionalNotes.trim()}`,
        dosage: selectedRxDosage,
        duration: selectedRxDuration
      });
    }

    setPatientPrescriptions((prev) => [...newEntries, ...prev]);
    setIsNewPrescriptionModalOpen(false);
  };

  const handleSaveEditPatient = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedPatient((prev) => ({
      ...prev,
      name: editName,
      age: editAge,
      gender: editGender,
      phone: editPhone,
      email: editEmail,
      address: editAddress,
      bloodType: editBloodType
    }));
    setIsEditPatientModalOpen(false);
  };

  // Memoized filtering of patients list
  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const name = p.name || '';
      const code = p.code || '';
      const phone = p.phone || '';
      const matchesSearch =
        !q ||
        name.toLowerCase().includes(q) ||
        code.toLowerCase().includes(q) ||
        phone.includes(q);
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesGender = genderFilter === 'All' || p.gender === genderFilter;

      let matchesAge = true;
      const patientAge = p.age || 0;
      if (ageGroupFilter === 'under30') matchesAge = patientAge < 30;
      if (ageGroupFilter === '30to50') matchesAge = patientAge >= 30 && patientAge <= 50;
      if (ageGroupFilter === 'over50') matchesAge = patientAge > 50;

      return matchesSearch && matchesStatus && matchesGender && matchesAge;
    });
  }, [patients, search, statusFilter, genderFilter, ageGroupFilter]);

  const handleOpenProfile = (patient: Patient) => {
    setSelectedPatient(patient);
    setViewMode('profile');
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setGenderFilter('All');
    setAgeGroupFilter('All');
  };

  // Render Image 2: Detailed Patient Profile View
  if (viewMode === 'profile' && selectedPatient) {
    return (
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
        {/* Breadcrumb Navigation Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <button
              onClick={() => setViewMode('list')}
              className="hover:text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Patients
            </button>
            <span>/</span>
            <span className="font-bold text-slate-900">Patient Profile</span>
          </div>

          <button
            onClick={() => setViewMode('list')}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            ← Back to Patient List
          </button>
        </div>

        {/* Top Header Card (Image 2 Top Banner) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar Circle with Camera Overlay */}
            <div className="relative group">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-900 font-bold text-2xl flex items-center justify-center ring-4 ring-emerald-500/20 shadow-xs">
                {selectedPatient.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <button
                onClick={() => {
                  setIsEditPatientModalOpen(true);
                  showToast('Update Patient Profile', `Editing profile details for ${selectedPatient.name}.`, 'info');
                }}
                className="absolute bottom-0 right-0 p-1.5 bg-white border border-slate-200 rounded-full shadow-xs text-slate-600 hover:text-emerald-700 cursor-pointer"
                aria-label="Edit patient profile photo and details"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Patient Identity Meta Details */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">{selectedPatient.name}</h1>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-0.5 rounded-full border border-emerald-200">
                  Active Patient
                </span>
                <button
                  onClick={() => setIsEditPatientModalOpen(true)}
                  className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit Patient
                </button>
                <button className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>🎂 {selectedPatient.age} years old (May 15, 1981)</span>
                <span>•</span>
                <span>👤 {selectedPatient.gender}</span>
                <span>•</span>
                <span>🩸 Blood Type: <strong className="text-slate-800 font-bold">{selectedPatient.bloodType}</strong></span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1 font-mono text-slate-700">📞 {selectedPatient.phone}</span>
                <span>✉️ {selectedPatient.email}</span>
                <span>📍 {selectedPatient.address}</span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <span className="bg-emerald-50 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                  ✓ No Known Allergies
                </span>
                <span className="bg-blue-50 text-blue-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
                  ✓ Not Diabetic
                </span>
              </div>
            </div>
          </div>

          {/* Right Info Meta Block */}
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-4 text-xs bg-slate-50/80 p-4 rounded-2xl border border-slate-100 shrink-0">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Patient ID</p>
              <p className="font-mono font-bold text-slate-900 mt-0.5">{selectedPatient.code}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Registration Date</p>
              <p className="font-semibold text-slate-800 mt-0.5">Apr 28, 2026</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Last Visit</p>
              <p className="font-semibold text-slate-800 mt-0.5">{selectedPatient.lastVisit}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Primary Doctor</p>
              <p className="font-semibold text-emerald-800 mt-0.5">Dr. Maria Santos</p>
            </div>
          </div>
        </div>

        {/* Profile Tabs Navigation (Image 2 Sub Tabs) */}
        <div className="border-b border-slate-200 flex items-center gap-4 lg:gap-6 overflow-x-auto text-xs lg:text-sm font-semibold text-slate-500">
          {[
            { id: 'Overview', icon: FileText, label: 'Overview' },
            { id: 'Vitals', icon: Heart, label: 'Vitals' },
            { id: 'Scans', icon: Activity, label: 'Scans' },
            { id: 'Treatments', icon: Stethoscope, label: 'Treatments' },
            { id: 'Prescriptions', icon: Pill, label: 'Herbal Protocols' },
            { id: 'Medical History', icon: ShieldCheck, label: 'Medical History' },
            { id: 'Notes & Files', icon: FileSpreadsheet, label: 'Notes & Files' },
            { id: 'Activity Log', icon: Clock, label: 'Activity Log' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeProfileTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveProfileTab(tab.id as any)}
                className={`pb-3 relative transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  isActive ? 'text-emerald-800 border-b-2 border-emerald-700 font-bold' : 'hover:text-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Overview Tab Content (Matching Image 2 Grid) */}
        {activeProfileTab === 'Overview' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Column 1: Personal Info & Recent Scans (4 Cols) */}
            <div className="xl:col-span-4 space-y-5">
              {/* Personal Information Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                <h3 className="font-bold text-slate-800 text-sm">Personal Information</h3>
                <div className="divide-y divide-slate-100 text-xs">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Date of Birth</span>
                    <span className="font-semibold text-slate-900">May 15, 1981</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Age</span>
                    <span className="font-semibold text-slate-900">{selectedPatient.age} years old</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Gender</span>
                    <span className="font-semibold text-slate-900">{selectedPatient.gender}</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Civil Status</span>
                    <span className="font-semibold text-slate-900">Married</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Occupation</span>
                    <span className="font-semibold text-slate-900">Office Worker</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Height</span>
                    <span className="font-semibold text-slate-900">170 cm</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Weight</span>
                    <span className="font-semibold text-slate-900">{vitalWeight} kg</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">BMI</span>
                    <span className="font-bold text-emerald-700">24.9 (Normal)</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Blood Type</span>
                    <span className="font-bold text-slate-900">{selectedPatient.bloodType}</span>
                  </div>
                </div>
              </div>

              {/* Recent Scans Table */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-sm">Recent Scans</h3>
                  <button
                    onClick={() => onSelectPatient(selectedPatient.name)}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    View all
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-800">May 20, 2026 • 08:30 AM</p>
                      <p className="text-[11px] text-slate-500">QRMA Full Scan • <span className="text-rose-600 font-bold">3 High</span> • <span className="text-amber-600 font-bold">2 Low</span></p>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      Completed
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-800">Apr 20, 2026 • 09:15 AM</p>
                      <p className="text-[11px] text-slate-500">QRMA Full Scan • <span className="text-rose-600 font-bold">2 High</span> • <span className="text-amber-600 font-bold">1 Low</span></p>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      Completed
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-800">Mar 20, 2026 • 08:40 AM</p>
                      <p className="text-[11px] text-slate-500">QRMA Full Scan • <span className="text-rose-600 font-bold">1 High</span> • <span className="text-amber-600 font-bold">3 Low</span></p>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      Completed
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onSelectPatient(selectedPatient.name)}
                  className="w-full text-center text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-2 border-t border-slate-100 flex items-center justify-center gap-1 cursor-pointer"
                >
                  View all scan history →
                </button>
              </div>
            </div>

            {/* Column 2: Latest Vitals & Clinical Notes & Active Treatment Plan (5 Cols) */}
            <div className="xl:col-span-5 space-y-5">
              {/* Latest Vital Signs Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Latest Vital Signs</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">May 20, 2026 • 08:30 AM</p>
                  </div>
                  <button
                    onClick={() => setIsRecordVitalsOpen(true)}
                    className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-lg hover:bg-emerald-100 cursor-pointer"
                  >
                    + Record Vitals
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 font-semibold text-[10px] flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-rose-500" /> Blood Pressure
                    </span>
                    <p className="font-black text-slate-900 text-base font-mono">{vitalBP}</p>
                    <p className="text-[10px] text-slate-400">mmHg</p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 font-semibold text-[10px] flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-emerald-600" /> Pulse Rate
                    </span>
                    <p className="font-black text-slate-900 text-base font-mono">{vitalPulse}</p>
                    <p className="text-[10px] text-slate-400">bpm</p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 font-semibold text-[10px] flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5 text-amber-500" /> Temperature
                    </span>
                    <p className="font-black text-slate-900 text-base font-mono">{vitalTemp}</p>
                    <p className="text-[10px] text-slate-400">°C</p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 font-semibold text-[10px] flex items-center gap-1">
                      <Wind className="w-3.5 h-3.5 text-blue-500" /> Respiratory Rate
                    </span>
                    <p className="font-black text-slate-900 text-base font-mono">{vitalResp}</p>
                    <p className="text-[10px] text-slate-400">breaths/min</p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 font-semibold text-[10px] flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-purple-500" /> Oxygen Saturation
                    </span>
                    <p className="font-black text-slate-900 text-base font-mono">{vitalO2}</p>
                    <p className="text-[10px] text-slate-400">%</p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-slate-400 font-semibold text-[10px] flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-slate-600" /> Weight
                    </span>
                    <p className="font-black text-slate-900 text-base font-mono">{vitalWeight}</p>
                    <p className="text-[10px] text-slate-400">kg</p>
                  </div>
                </div>
              </div>

              {/* Clinical Notes Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-sm">Clinical Notes</h3>
                  <button
                    onClick={() => setIsEditingNotes(!isEditingNotes)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Edit className="w-3 h-3" /> {isEditingNotes ? 'Save' : 'Edit'}
                  </button>
                </div>

                {isEditingNotes ? (
                  <textarea
                    rows={3}
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    className="w-full p-3 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                  />
                ) : (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-2">
                    <p className="text-slate-700 leading-relaxed italic">"{clinicalNotes}"</p>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-200/60">
                      <span>— Dr. Maria Santos</span>
                      <span>May 20, 2026</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Active Treatment Plan Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 text-sm">Active Treatment Plan</h3>
                  <button onClick={() => setIsNewPlanModalOpen(true)} className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer">
                    + Modify plan
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Plan Name</span>
                    <span className="font-bold text-slate-900">{activePlan.title}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Start Date</span>
                    <span className="font-medium text-slate-800">{activePlan.startDate}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Next Follow-up</span>
                    <span className="font-bold text-emerald-700">{activePlan.nextFollowUp}</span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-500">Therapies:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {activePlan.therapies.map((th) => (
                        <span key={th} className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                          {th}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-500">Dietary Recommendations:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {activePlan.diet.map((d) => (
                        <span key={d} className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between pt-1">
                    <span className="text-slate-500">Supplements</span>
                    <span className="font-semibold text-slate-800">{activePlan.supplementsCount} supplements included</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Sidebar Widgets & BMI Gauge (3 Cols) */}
            <div className="xl:col-span-3 space-y-5">
              {/* Quick Actions Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                <h3 className="font-bold text-slate-800 text-sm flex items-center justify-between">
                  Quick Actions ⚡
                </h3>

                <div className="space-y-2">
                  <button
                    onClick={() => onSelectPatient(selectedPatient.name)}
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Activity className="w-4 h-4" /> Start QRMA Scan
                  </button>

                  <button
                    onClick={() => setIsNewPlanModalOpen(true)}
                    className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Stethoscope className="w-4 h-4 text-emerald-600" /> New Treatment Plan
                  </button>

                  <button
                    onClick={() => setIsNewPrescriptionModalOpen(true)}
                    className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Pill className="w-4 h-4 text-emerald-600" /> New Herbal Protocol
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-slate-500" /> Print Reports
                  </button>
                </div>
              </div>

              {/* BMI Summary Semi-Circle Gauge Card (Image 2 Gauge Chart) */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs text-center space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <h3 className="font-bold text-slate-800">BMI Summary</h3>
                  <span className="text-[10px] text-slate-400">As of May 20, 2026</span>
                </div>

                {/* SVG Semi-circle gauge */}
                <div className="relative w-40 h-24 mx-auto flex items-end justify-center pt-2">
                  <svg className="w-full h-full" viewBox="0 0 100 50">
                    {/* Background Arc */}
                    <path
                      d="M 10 50 A 40 40 0 0 1 90 50"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    {/* Underweight Segment (Blue) */}
                    <path
                      d="M 10 50 A 40 40 0 0 1 30 20"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    {/* Normal Segment (Green) */}
                    <path
                      d="M 30 20 A 40 40 0 0 1 70 20"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="10"
                    />
                    {/* Overweight Segment (Amber/Red) */}
                    <path
                      d="M 70 20 A 40 40 0 0 1 90 50"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    {/* Needle Indicator */}
                    <line
                      x1="50"
                      y1="50"
                      x2="50"
                      y2="15"
                      stroke="#1e293b"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="50" cy="50" r="4" fill="#1e293b" />
                  </svg>
                </div>

                <div>
                  <p className="text-2xl font-black text-slate-900 leading-none">24.9</p>
                  <p className="text-xs font-bold text-emerald-700 mt-1">Normal</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Healthy weight range: 18.5 – 24.9</p>
                </div>
              </div>

              {/* Scan Summary Card */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <h3 className="font-bold text-slate-800">Scan Summary</h3>
                  <span className="text-emerald-700 hover:underline text-[11px] font-semibold cursor-pointer">View all scans</span>
                </div>

                <div className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-xl">
                  <div>
                    <span className="text-slate-400 text-[10px]">Total Scans</span>
                    <p className="font-bold text-slate-900 text-sm">6</p>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 text-[10px]">Latest Scan</span>
                    <p className="font-semibold text-slate-800">May 20, 2026</p>
                  </div>
                </div>

                <button
                  onClick={() => onSelectPatient(selectedPatient.name)}
                  className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  View Scan History
                </button>
              </div>

              {/* Treatment & Prescription Summaries */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="font-bold text-slate-800">Treatment Summary</span>
                  <span className="text-emerald-700 font-semibold">View all</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Active Treatment Plan</span>
                  <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.2 rounded">Yes</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Next Follow-up</span>
                  <span className="font-semibold text-slate-800">Jun 20, 2026</span>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-100 pb-2">
                  <span className="font-bold text-slate-800">Herbal Protocol Summary</span>
                  <span className="text-emerald-700 font-semibold">View all</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Active Protocols</span>
                  <span className="font-bold text-slate-800">{patientPrescriptions.length}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Last Protocol</span>
                  <span className="font-semibold text-slate-800">May 20, 2026</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal for Recording Vitals */}
        {isRecordVitalsOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500" /> Record Patient Vitals
                </h3>
                <button onClick={() => setIsRecordVitalsOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Blood Pressure (mmHg)</label>
                  <input
                    type="text"
                    value={vitalBP}
                    onChange={(e) => setVitalBP(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Pulse Rate (bpm)</label>
                  <input
                    type="number"
                    value={vitalPulse}
                    onChange={(e) => setVitalPulse(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Temperature (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={vitalTemp}
                    onChange={(e) => setVitalTemp(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Respiratory Rate</label>
                  <input
                    type="number"
                    value={vitalResp}
                    onChange={(e) => setVitalResp(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Oxygen Saturation (%)</label>
                  <input
                    type="number"
                    value={vitalO2}
                    onChange={(e) => setVitalO2(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    value={vitalWeight}
                    onChange={(e) => setVitalWeight(Number(e.target.value))}
                    className="w-full p-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 text-xs font-semibold">
                <button
                  onClick={() => setIsRecordVitalsOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setIsRecordVitalsOpen(false)}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl shadow-xs"
                >
                  Save Vitals Record
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal for Creating New Treatment Plan */}
        {isNewPlanModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-emerald-700" /> New Treatment Plan for {selectedPatient.name}
                </h3>
                <button onClick={() => setIsNewPlanModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTreatmentPlan} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Plan Title / Protocol Name *</label>
                    <select
                      value={newPlanTitle}
                      onChange={(e) => setNewPlanTitle(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="Calcium Balance & Cellular Detox Protocol">Calcium Balance & Cellular Detox Protocol</option>
                      <option value="Cardiovascular Electromagnetic Rejuvenation">Cardiovascular Electromagnetic Rejuvenation</option>
                      <option value="Heavy Metal & Liver Detox Cleansing">Heavy Metal & Liver Detox Cleansing</option>
                      <option value="Gastrointestinal Microbiome Restoration">Gastrointestinal Microbiome Restoration</option>
                      <option value="Cellular Energy & Anti-Aging Protocol">Cellular Energy & Anti-Aging Protocol</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Attending Doctor</label>
                    <select
                      value={newPlanDoctor}
                      onChange={(e) => setNewPlanDoctor(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="Dok Fatima">Dok Fatima</option>
                      <option value="Dr. Maria Santos">Dr. Maria Santos</option>
                      <option value="Dr. Juan Dela Cruz">Dr. Juan Dela Cruz</option>
                    </select>
                  </div>
                </div>

                {/* Therapies Checkboxes */}
                <div>
                  <label className="block font-bold text-slate-800 mb-2">Select Recommended Therapies:</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                    {[
                      'Sauna Therapy',
                      'Colonics / Hydrotherapy',
                      'Microcurrent Bio-Resonance',
                      'Oxygen / Hydrogen Therapy',
                      'Lymphatic Drainage',
                      'Herbal Foot Spa / Detox',
                      'Acupressure & Reflexology',
                      'Far Infrared Heat Therapy'
                    ].map((th) => (
                      <label key={th} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white rounded-lg transition-colors text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={selectedTherapies.includes(th)}
                          onChange={() => toggleTherapy(th)}
                          className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-500 cursor-pointer"
                        />
                        <span>{th}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Dietary Recommendations Checkboxes */}
                <div>
                  <label className="block font-bold text-slate-800 mb-2">Select Dietary Guidelines:</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                    {[
                      'Low Sodium',
                      'High Fiber & Anti-Inflammatory',
                      'Organic Plant-Based',
                      'Low Sugar / Intermittent Fasting',
                      'Green Juicing & Alkaline Water',
                      'Gluten-Free & Dairy-Free'
                    ].map((d) => (
                      <label key={d} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white rounded-lg transition-colors text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={selectedDiet.includes(d)}
                          onChange={() => toggleDiet(d)}
                          className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-500 cursor-pointer"
                        />
                        <span>{d}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Supplements & Formulations Checkboxes */}
                <div>
                  <label className="block font-bold text-slate-800 mb-2">Select Primary Supplements:</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                    {[
                      'Calcium Balance Extract 500mg',
                      'Chlorophyll Detox Liquid',
                      'Magnesium Citrate 400mg',
                      'CoQ10 Cellular Energy Booster',
                      'Milk Thistle & Liver Cleanse',
                      'Bio-Active Curcumin Extract'
                    ].map((s) => (
                      <label key={s} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white rounded-lg transition-colors text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={selectedSupplements.includes(s)}
                          onChange={() => toggleSupplement(s)}
                          className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-500 cursor-pointer"
                        />
                        <span>{s}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Additional Notes at the end */}
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    Additional Notes & Unlisted Instructions
                  </label>
                  <p className="text-[11px] text-slate-500 mb-1.5">Add any specific details, patient allergies, or custom requirements not included in the checkboxes above.</p>
                  <textarea
                    rows={2}
                    value={planAdditionalNotes}
                    onChange={(e) => setPlanAdditionalNotes(e.target.value)}
                    placeholder="e.g. Avoid cold drinks; Drink 2L warm water daily; Re-evaluate in 2 weeks..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setIsNewPlanModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl shadow-xs"
                  >
                    Save Treatment Plan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal for Creating New Herbal & Supplement Protocol */}
        {isNewPrescriptionModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Pill className="w-5 h-5 text-emerald-700" /> Recommend Herbal & Supplement Protocol
                </h3>
                <button onClick={() => setIsNewPrescriptionModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePrescription} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Patient</label>
                  <input
                    type="text"
                    disabled
                    value={`${selectedPatient.name} (${selectedPatient.code})`}
                    className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-600"
                  />
                </div>

                {/* Formulations Checkboxes */}
                <div>
                  <label className="block font-bold text-slate-800 mb-2">Select Herbal Formulations & Supplements:</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                    {[
                      'Calcium Balance Herbal Extract 500mg',
                      'Chlorophyll Detox Liquid 15ml',
                      'Magnesium Glycinate 400mg',
                      'CoQ10 Cellular Energy Booster 100mg',
                      'Milk Thistle & Liver Detox Complex',
                      'Bio-Active Curcumin Extract',
                      'Herbal Digestive Enzymes',
                      'Organic Spirulina & Chlorella Tablets',
                      'Omega-3 Essential Fatty Acids',
                      'Vitamin C + Zinc Immunity Formula'
                    ].map((rx) => (
                      <label key={rx} className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white rounded-lg transition-colors text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={selectedRxItems.includes(rx)}
                          onChange={() => toggleRxItem(rx)}
                          className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-500 cursor-pointer"
                        />
                        <span>{rx}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Suggested Serving</label>
                    <select
                      value={selectedRxDosage}
                      onChange={(e) => setSelectedRxDosage(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="1 capsule 2x daily after meals">1 capsule 2x daily after meals</option>
                      <option value="15ml liquid in 250ml warm water before sleep">15ml liquid in 250ml warm water at bedtime</option>
                      <option value="1 capsule daily in the morning">1 capsule daily in the morning</option>
                      <option value="2 tablets 3x daily before meals">2 tablets 3x daily before meals</option>
                      <option value="1 sachet daily dissolved in water">1 sachet daily dissolved in water</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Regimen Duration</label>
                    <select
                      value={selectedRxDuration}
                      onChange={(e) => setSelectedRxDuration(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="14 Days">14 Days</option>
                      <option value="30 Days">30 Days</option>
                      <option value="60 Days">60 Days</option>
                      <option value="90 Days">90 Days</option>
                    </select>
                  </div>
                </div>

                {/* Additional Notes at the end */}
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    Wellness Notes & Lifestyle Guidance
                  </label>
                  <p className="text-[11px] text-slate-500 mb-1.5">Add hydration, dietary, or supplement timing notes.</p>
                  <textarea
                    rows={2}
                    value={rxAdditionalNotes}
                    onChange={(e) => setRxAdditionalNotes(e.target.value)}
                    placeholder="e.g. Take with warm soup; stay hydrated with alkaline water..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setIsNewPrescriptionModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl shadow-xs cursor-pointer"
                  >
                    Save Herbal Protocol
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal for Editing Patient Details */}
        {isEditPatientModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Edit className="w-5 h-5 text-emerald-700" /> Edit Patient Information
                </h3>
                <button onClick={() => setIsEditPatientModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditPatient} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Age</label>
                    <input
                      type="number"
                      value={editAge}
                      onChange={(e) => setEditAge(Number(e.target.value))}
                      className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Gender</label>
                    <select
                      value={editGender}
                      onChange={(e) => setEditGender(e.target.value as any)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Blood Type</label>
                    <select
                      value={editBloodType}
                      onChange={(e) => setEditBloodType(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setIsEditPatientModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Render Patient Directory Showcase & Table View
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#008631]">
            Clinical Registry
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-0.5">
            Patients Directory
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
            Manage patient records, QRMA scan histories, and holistic care profiles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="bg-white hover:bg-[#f3f6f4] text-slate-700 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-2xs flex items-center gap-2 cursor-pointer transition-colors">
            <Upload className="w-4 h-4 text-[#008631]" /> Import Patients
            <input
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  const fileName = e.target.files[0].name;
                  showToast(
                    'Patient Records Imported',
                    `Synchronized records from ${fileName}.`,
                    'success'
                  );
                }
              }}
            />
          </label>

          <button
            onClick={onOpenWalkInModal}
            className="bg-[#008631] hover:bg-[#00ab41] text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Patient
          </button>
        </div>
      </div>

      {/* Reference 1 Inspired Featured Patient Cards Strip ("Customers" Showcase) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-900">Recent & Priority Patients</h2>
          <span className="text-xs font-semibold text-slate-400">
            {filteredPatients.length} active profiles
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredPatients.slice(0, 4).map((pt, idx) => {
            const cornerPalette = ['#008631', '#00ab41', '#1fd655', '#00c04b'];
            const cornerColor = cornerPalette[idx % cornerPalette.length];
            const initials = pt.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2);

            return (
              <div
                key={pt.id}
                onClick={() => handleOpenProfile(pt)}
                className="bento-card p-5 flex flex-col items-center text-center relative overflow-hidden group cursor-pointer hover:-translate-y-0.5 transition-all"
              >
                {/* Top-Right Corner Accent Triangle (Reference 1 Card Motif) */}
                <div
                  style={{ backgroundColor: cornerColor }}
                  className="w-11 h-11 absolute -top-5 -right-5 rotate-45 flex items-end justify-center pb-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>

                {/* Circular Avatar */}
                <div className="w-14 h-14 rounded-full bg-[#f3f6f4] text-[#008631] font-bold text-base flex items-center justify-center mb-2.5 group-hover:bg-[#cefad0]/60 transition-colors">
                  {initials}
                </div>

                {/* Status Dot Indicator */}
                <span className="w-2.5 h-2.5 rounded-full bg-[#00ab41] ring-4 ring-[#cefad0]/60 mb-2" />

                <h3 className="text-sm font-bold text-[#008631] truncate max-w-full">
                  {pt.name}
                </h3>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                  {pt.status === 'VIP' ? 'Frequent Patient' : 'Active Patient'} •{' '}
                  <span className="font-mono tabular-nums">{pt.qrmaScanCount} scans</span>
                </p>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenProfile(pt);
                  }}
                  className="w-full mt-4 py-2 rounded-xl bg-[#008631] hover:bg-[#00ab41] text-white text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
                >
                  View
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Directory Main Tabs */}
      <div className="border-b border-slate-200/70 flex items-center gap-6 text-sm font-semibold text-slate-500">
        <button
          onClick={() => setActiveDirectoryTab('list')}
          className={`pb-3 relative transition-colors cursor-pointer ${
            activeDirectoryTab === 'list'
              ? 'text-[#008631] border-b-2 border-[#008631] font-bold'
              : 'hover:text-slate-800'
          }`}
        >
          Patient List
        </button>
        <button
          onClick={() => setActiveDirectoryTab('archived')}
          className={`pb-3 relative transition-colors cursor-pointer ${
            activeDirectoryTab === 'archived'
              ? 'text-[#008631] border-b-2 border-[#008631] font-bold'
              : 'hover:text-slate-800'
          }`}
        >
          Archived Patients
        </button>
        <button
          onClick={() => setActiveDirectoryTab('import')}
          className={`pb-3 relative transition-colors cursor-pointer ${
            activeDirectoryTab === 'import'
              ? 'text-[#008631] border-b-2 border-[#008631] font-bold'
              : 'hover:text-slate-800'
          }`}
        >
          Import / Export
        </button>
      </div>

      {/* Main Grid: Directory Table (Left 9 Cols) vs Patient Overview Card (Right 3 Cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Table & Filters (9 Cols) */}
        <div className="xl:col-span-9 bento-card overflow-hidden">
          {/* Table Search & Filter Bar */}
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by name, contact, or patient ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#f3f6f4] rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 font-medium">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="VIP">VIP</option>
              </select>

              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="All">All Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>

              <select
                value={ageGroupFilter}
                onChange={(e) => setAgeGroupFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="All">All Age Groups</option>
                <option value="under30">Under 30</option>
                <option value="30to50">30 – 50 years</option>
                <option value="over50">Over 50 years</option>
              </select>

              <button
                onClick={() =>
                  showToast(
                    'All Directory Filters Active',
                    'Filter by Status, Gender, Age Group, or search by Name, ID, and Phone.',
                    'info'
                  )
                }
                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-xl flex items-center gap-1.5 font-semibold cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" /> More Filters
              </button>

              <button
                onClick={handleClearFilters}
                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-2 rounded-xl flex items-center gap-1.5 font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" /> Clear
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Responsive Patient Cards (< 768px) */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredPatients.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No patient records match your current search or filters.
              </div>
            ) : (
              filteredPatients.map((patient) => (
                <div
                  key={patient.id}
                  onClick={() => handleOpenProfile(patient)}
                  className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0">
                      {patient.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm truncate">{patient.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${
                            patient.status === 'Active' || patient.status === 'VIP'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {patient.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {patient.code} · {patient.age} yrs · {patient.gender}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                        {patient.phone} · Last: {patient.lastVisit}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
              ))
            )}
          </div>

          {/* Desktop Table Data (>= 768px) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/70 text-slate-500 text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 w-10">
                    <input type="checkbox" className="rounded text-emerald-600 focus:ring-emerald-500" />
                  </th>
                  <th className="py-3.5 px-4">Patient ID ↕</th>
                  <th className="py-3.5 px-4">Name ↕</th>
                  <th className="py-3.5 px-4">Age ↕</th>
                  <th className="py-3.5 px-4">Gender</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Last Visit ↕</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4">
                      <input type="checkbox" className="rounded text-emerald-600 focus:ring-emerald-500" />
                    </td>
                    <td className="py-4 px-4 font-mono tabular-nums font-bold text-slate-600">{patient.code}</td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleOpenProfile(patient)}
                        className="font-bold text-slate-900 hover:text-emerald-700 hover:underline text-left cursor-pointer"
                      >
                        {patient.name}
                      </button>
                    </td>
                    <td className="py-4 px-4 font-mono tabular-nums font-semibold text-slate-700">{patient.age}</td>
                    <td className="py-4 px-4 text-slate-600">{patient.gender}</td>
                    <td className="py-4 px-4 font-mono tabular-nums text-slate-600">{patient.phone}</td>
                    <td className="py-4 px-4 font-mono tabular-nums text-slate-600">{patient.lastVisit}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
                          patient.status === 'Active' || patient.status === 'VIP'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {patient.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleOpenProfile(patient)}
                          title="View Patient Profile"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenProfile(patient)}
                          title="Edit Patient Record"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenProfile(patient)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Pagination Footer (Image 3 Footer) */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Showing <span className="font-bold text-slate-800">1</span> to <span className="font-bold text-slate-800">{filteredPatients.length}</span> of <span className="font-bold text-slate-800">124</span> patients
            </div>

            <div className="flex items-center gap-2 font-semibold">
              <button className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer">
                ‹
              </button>
              <button className="px-3 py-1 bg-emerald-800 text-white font-bold rounded-lg shadow-2xs">
                1
              </button>
              <button className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer">
                2
              </button>
              <button className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer">
                3
              </button>
              <span>...</span>
              <button className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer">
                13
              </button>
              <button className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer">
                ›
              </button>

              <select className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-slate-700 ml-2">
                <option>10 / page</option>
                <option>25 / page</option>
                <option>50 / page</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Patient Overview (3 Cols - Image 3 Sidebar) */}
        <div className="xl:col-span-3 space-y-5">
          {/* Patient Overview Metrics Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">Patient Overview</h3>
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-3 divide-y divide-slate-100 text-xs">
              <div className="pt-1 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase">Total Patients</p>
                  <p className="text-2xl font-black text-slate-900 mt-0.5">124</p>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  ↑ 12% vs last month
                </span>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase">Active Patients</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-0.5">112</p>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  ↑ 14% vs last month
                </span>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase">Inactive Patients</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-0.5">12</p>
                </div>
                <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                  ↓ 5% vs last month
                </span>
              </div>
            </div>

            {/* SVG Donut Chart representation */}
            <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    strokeWidth="4"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-emerald-800"
                    strokeDasharray="90, 100"
                    strokeWidth="4"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-800"></span>
                  <span className="text-slate-600">Active</span>
                  <span className="font-bold text-slate-900 ml-auto">112 (90%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                  <span className="text-slate-600">Inactive</span>
                  <span className="font-bold text-slate-900 ml-auto">12 (10%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Card (Image 3 Sidebar Quick Actions) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center justify-between">
              Quick Actions ⚡
            </h3>

            <div className="space-y-2 text-xs">
              <button
                onClick={onOpenWalkInModal}
                className="w-full p-2.5 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 border border-slate-200 rounded-xl flex items-center justify-between font-semibold text-slate-700 hover:text-emerald-900 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-emerald-600" />
                  <span>New Patient</span>
                </div>
                <span className="text-slate-400 text-sm">+</span>
              </button>

              <button
                onClick={() => setIsRecordVitalsOpen(true)}
                className="w-full p-2.5 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 border border-slate-200 rounded-xl flex items-center justify-between font-semibold text-slate-700 hover:text-emerald-900 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-500" />
                  <span>Vital Signs</span>
                </div>
                <span className="text-slate-400 text-sm">+</span>
              </button>

              <button
                onClick={() => handleOpenProfile(patients[0])}
                className="w-full p-2.5 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 border border-slate-200 rounded-xl flex items-center justify-between font-semibold text-slate-700 hover:text-emerald-900 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <span>Queue</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => {
                  const target = patients[0];
                  if (target) {
                    setSelectedPatient(target);
                    setActiveProfileTab('Scans');
                    setViewMode('profile');
                  }
                  showToast('Opened Clinical Scan Reports', 'Viewing patient diagnostic scan history.', 'info');
                }}
                className="w-full p-2.5 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 border border-slate-200 rounded-xl flex items-center justify-between font-semibold text-slate-700 hover:text-emerald-900 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>Reports</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
