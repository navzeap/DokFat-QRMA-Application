import React, { useState } from 'react';
import { FileSpreadsheet, Plus, Search, CheckCircle2, Calendar, Stethoscope, Pill, Sparkles, Filter, MoreVertical } from 'lucide-react';
import { Patient } from '../types/qrma';

interface TreatmentPlansViewProps {
  patients: Patient[];
  onSelectPatient: (patientName: string) => void;
}

export const TreatmentPlansView: React.FC<TreatmentPlansViewProps> = ({ patients, onSelectPatient }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New treatment plan form state
  const [patientName, setPatientName] = useState(patients[0]?.name || 'Juan Dela Cruz');
  const [planTitle, setPlanTitle] = useState('Calcium Balance & Cellular Detox Protocol');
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
  const [additionalNotes, setAdditionalNotes] = useState('');

  const toggleTherapy = (item: string) => {
    setSelectedTherapies((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const toggleDiet = (item: string) => {
    setSelectedDiet((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const toggleSupplement = (item: string) => {
    setSelectedSupplements((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const samplePlans = [
    {
      id: 'tp-1',
      patientName: 'Juan Dela Cruz',
      patientCode: 'PAT-2026-001',
      title: 'Calcium Balance & Cellular Detox Protocol',
      startDate: 'May 20, 2026',
      nextFollowUp: 'Jun 20, 2026',
      doctor: 'Dr. Maria Santos',
      status: 'Active',
      therapies: ['Sauna Therapy', 'Colonics'],
      diet: ['Low Sodium', 'High Fiber'],
      supplementsCount: 3
    },
    {
      id: 'tp-2',
      patientName: 'Maria Santos',
      patientCode: 'PAT-2026-002',
      title: 'Cardiovascular Electromagnetic Rejuvenation',
      startDate: 'May 18, 2026',
      nextFollowUp: 'Jun 18, 2026',
      doctor: 'Dok Fatima',
      status: 'Active',
      therapies: ['Microcurrent Bio-Resonance', 'Oxygen Therapy'],
      diet: ['Plant-based', 'Omega-3 Rich'],
      supplementsCount: 4
    },
    {
      id: 'tp-3',
      patientName: 'Pedro Reyes',
      patientCode: 'PAT-2026-003',
      title: 'Heavy Metal & Liver Detox Cleansing',
      startDate: 'May 10, 2026',
      nextFollowUp: 'Jun 10, 2026',
      doctor: 'Dr. Juan Dela Cruz',
      status: 'Completed',
      therapies: ['Lymphatic Drainage', 'Herbal Foot Spa'],
      diet: ['Keto Fasting', 'Green Juicing'],
      supplementsCount: 5
    }
  ];

  const [plans, setPlans] = useState(samplePlans);

  const filteredPlans = plans.filter((plan) => {
    const matchesSearch = plan.patientName.toLowerCase().includes(search.toLowerCase()) || plan.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || plan.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTherapies = [...selectedTherapies];
    if (additionalNotes.trim()) {
      finalTherapies.push(`Note: ${additionalNotes.trim()}`);
    }
    const newPlan = {
      id: `tp-${Date.now()}`,
      patientName,
      patientCode: `PAT-2026-${Math.floor(Math.random() * 800) + 100}`,
      title: planTitle,
      startDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      nextFollowUp: 'Jun 30, 2026',
      doctor: 'Dok Fatima',
      status: 'Active',
      therapies: finalTherapies.length > 0 ? finalTherapies : ['Holistic Therapy Regimen'],
      diet: selectedDiet.length > 0 ? selectedDiet : ['Custom Balanced Diet'],
      supplementsCount: selectedSupplements.length
    };
    setPlans([newPlan, ...plans]);
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Holistic Treatment Plans & Protocols</h1>
          <p className="text-slate-500 text-sm mt-0.5">Customized therapy regimes, dietary recommendations, and supplement programs based on QRMA scan findings.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Treatment Plan
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search plan title or patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          {['All', 'Active', 'Completed', 'Draft'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl border transition-all cursor-pointer ${
                filter === st ? 'bg-emerald-800 text-white border-emerald-800' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Treatment Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlans.map((plan) => (
          <div key={plan.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold font-mono text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md border border-emerald-200">
                  {plan.patientCode}
                </span>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${plan.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                  {plan.status}
                </span>
              </div>

              <div>
                <button
                  onClick={() => onSelectPatient(plan.patientName)}
                  className="font-black text-slate-900 text-base hover:text-emerald-700 hover:underline text-left block"
                >
                  {plan.patientName}
                </button>
                <p className="text-xs font-bold text-emerald-800 mt-1">{plan.title}</p>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between text-[11px]">
                  <span>Start Date:</span>
                  <span className="font-semibold text-slate-800">{plan.startDate}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>Next Follow-up:</span>
                  <span className="font-bold text-emerald-700">{plan.nextFollowUp}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>Attending Doctor:</span>
                  <span className="font-semibold text-slate-800">{plan.doctor}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Assigned Therapies:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {plan.therapies.map((th) => (
                      <span key={th} className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded text-[11px] font-semibold border border-emerald-100">
                        {th}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Dietary Plan:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {plan.diet.map((d) => (
                      <span key={d} className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded text-[11px] font-semibold border border-blue-100">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">{plan.supplementsCount} supplements included</span>
              <button
                onClick={() => onSelectPatient(plan.patientName)}
                className="text-emerald-800 font-bold hover:underline"
              >
                View Patient Details →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Creating Treatment Plan */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-slate-900 text-lg">Create New Treatment Plan</h3>
            <form onSubmit={handleCreatePlan} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Select Patient</label>
                  <select
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium text-slate-800"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Plan Title / Protocol *</label>
                  <select
                    value={planTitle}
                    onChange={(e) => setPlanTitle(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium text-slate-800"
                  >
                    <option value="Calcium Balance & Cellular Detox Protocol">Calcium Balance & Cellular Detox Protocol</option>
                    <option value="Cardiovascular Electromagnetic Rejuvenation">Cardiovascular Electromagnetic Rejuvenation</option>
                    <option value="Heavy Metal & Liver Detox Cleansing">Heavy Metal & Liver Detox Cleansing</option>
                    <option value="Gastrointestinal Microbiome Restoration">Gastrointestinal Microbiome Restoration</option>
                    <option value="Cellular Energy & Anti-Aging Protocol">Cellular Energy & Anti-Aging Protocol</option>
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

              {/* Dietary Guidelines Checkboxes */}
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

              {/* Supplements Checkboxes */}
              <div>
                <label className="block font-bold text-slate-800 mb-2">Select Primary Formulations & Supplements:</label>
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

              {/* Additional Notes Textarea at bottom */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Additional Notes & Unlisted Instructions
                </label>
                <p className="text-[11px] text-slate-500 mb-1.5">Add any extra details or custom items needed that are not listed on the form above.</p>
                <textarea
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="e.g. Special intake schedule, follow-up dates, or custom precautions..."
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 font-semibold">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-800 text-white rounded-xl shadow-xs hover:bg-emerald-900 transition-colors cursor-pointer"
                >
                  Save Treatment Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
