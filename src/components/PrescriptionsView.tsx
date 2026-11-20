import React, { useState } from 'react';
import { Plus, Search, Printer, X, Sparkles, Award } from 'lucide-react';
import { Patient } from '../types/qrma';
import { DokfatLogo } from './DokfatLogo';
import { useToast } from './FeedbackSystem';

interface PrescriptionsViewProps {
  patients: Patient[];
  onSelectPatient: (patientName: string) => void;
}

export const PrescriptionsView: React.FC<PrescriptionsViewProps> = ({ patients, onSelectPatient }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { showToast } = useToast();

  // Modal Form State
  const [patientName, setPatientName] = useState(patients[0]?.name || 'Juan Dela Cruz');
  const [selectedProtocolItems, setSelectedProtocolItems] = useState<string[]>([
    'Calcium Balance Herbal Extract 500mg',
    'Chlorophyll Detox Liquid 15ml',
  ]);
  const [selectedDosage, setSelectedDosage] = useState('1 capsule 2x daily after meals');
  const [selectedDuration, setSelectedDuration] = useState('30 Days');
  const [additionalNotes, setAdditionalNotes] = useState(
    'DOKFAT Wellness Guide: Avoid cold beverages, drink 2.5L warm alkaline water daily.'
  );
  const [cycles, setCycles] = useState(2);

  const toggleProtocolItem = (item: string) => {
    setSelectedProtocolItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  // Quick Naturopathic Protocols crafted by Dok Fatima based on QRMA Body Systems
  const loadDokfatProtocol = (protocolType: 'liver' | 'cardio' | 'gastro' | 'alkaline') => {
    if (protocolType === 'liver') {
      setSelectedProtocolItems([
        'Milk Thistle & Liver Detox Complex',
        'Chlorophyll Detox Liquid 15ml',
        'Bio-Active Curcumin Extract',
      ]);
      setSelectedDosage('1 capsule 2x daily after meals');
      setSelectedDuration('30 Days');
      setAdditionalNotes(
        'Dok Fatima Wellness Guide: Take Liver Detox Complex before meals. Strictly limit fried food intake.'
      );
    } else if (protocolType === 'cardio') {
      setSelectedProtocolItems([
        'CoQ10 Cellular Energy Booster 100mg',
        'Omega-3 Essential Fatty Acids',
        'Magnesium Glycinate 400mg',
      ]);
      setSelectedDosage('1 capsule daily in the morning');
      setSelectedDuration('60 Days');
      setAdditionalNotes(
        'Dok Fatima Wellness Guide: 30 minutes light morning walk daily, take CoQ10 with morning breakfast.'
      );
    } else if (protocolType === 'gastro') {
      setSelectedProtocolItems([
        'Herbal Digestive Enzymes',
        'Chlorophyll Detox Liquid 15ml',
        'Organic Spirulina & Chlorella Tablets',
      ]);
      setSelectedDosage('2 tablets 3x daily before meals');
      setSelectedDuration('14 Days');
      setAdditionalNotes(
        'Dok Fatima Wellness Guide: Warm water broth regimen. Avoid raw vegetables after 6 PM.'
      );
    } else if (protocolType === 'alkaline') {
      setSelectedProtocolItems([
        'Calcium Balance Herbal Extract 500mg',
        'Magnesium Glycinate 400mg',
        'Vitamin C + Zinc Immunity Formula',
      ]);
      setSelectedDosage('1 capsule 2x daily after meals');
      setSelectedDuration('30 Days');
      setAdditionalNotes(
        'Dok Fatima Wellness Guide: Alkaline water hydration schedule (8 glasses/day). Add fresh lemon juice upon waking.'
      );
    }
  };

  const [protocols, setProtocols] = useState([
    {
      id: 'HP-101',
      patientName: 'Juan Dela Cruz',
      patientCode: 'PAT-2026-001',
      date: 'May 20, 2026',
      practitioner: 'Dok Fatima, ND',
      items: [
        {
          name: 'Calcium Balance Herbal Extract 500mg',
          dosage: '1 capsule 2x daily after meals',
          duration: '30 Days',
        },
        {
          name: 'Chlorophyll Detox Liquid',
          dosage: '15ml in 250ml warm water before sleep',
          duration: '14 Days',
        },
      ],
      notes: 'DOKFAT Liver & Alkaline Balance Protocol',
      status: 'Active',
      cyclesRemaining: 2,
    },
    {
      id: 'HP-102',
      patientName: 'Maria Santos',
      patientCode: 'PAT-2026-002',
      date: 'May 18, 2026',
      practitioner: 'Dok Fatima, ND',
      items: [
        {
          name: 'Cardio-Flow CoQ10 Support',
          dosage: '1 tablet in the morning',
          duration: '60 Days',
        },
        {
          name: 'Magnesium Glycinate 400mg',
          dosage: '1 tablet at bedtime',
          duration: '30 Days',
        },
      ],
      notes: 'Dok Fatima Cardiovascular Fortification Protocol',
      status: 'Active',
      cyclesRemaining: 1,
    },
    {
      id: 'HP-103',
      patientName: 'Pedro Reyes',
      patientCode: 'PAT-2026-003',
      date: 'May 10, 2026',
      practitioner: 'Dok Fatima, ND',
      items: [
        {
          name: 'Milk Thistle & Liver Detox Complex',
          dosage: '2 capsules daily',
          duration: '30 Days',
        },
      ],
      notes: 'Post-QRMA Hepatic Cleansing Regimen',
      status: 'Completed',
      cyclesRemaining: 0,
    },
  ]);

  const filteredProtocols = protocols.filter((protocol) => {
    const matchesSearch =
      protocol.patientName.toLowerCase().includes(search.toLowerCase()) ||
      protocol.id.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || protocol.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleCreateProtocol = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProtocolItems.length === 0 && !additionalNotes.trim()) return;

    const matchedPat = patients.find((p) => p.name === patientName);
    const items = selectedProtocolItems.map((item) => ({
      name: item,
      dosage: selectedDosage,
      duration: selectedDuration,
    }));

    const newProtocol = {
      id: `HP-${Math.floor(Math.random() * 800) + 104}`,
      patientName,
      patientCode: matchedPat ? matchedPat.code : 'PAT-2026-009',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      practitioner: 'Dok Fatima, ND',
      items,
      notes: additionalNotes.trim() || 'Dok Fatima Custom Naturopathic Formulation Guide',
      status: 'Active',
      cyclesRemaining: Number(cycles),
    };

    setProtocols([newProtocol, ...protocols]);
    setIsModalOpen(false);
    showToast(
      `Herbal Protocol ${newProtocol.id} Saved`,
      `Wellness supplement guide created for ${newProtocol.patientName}.`,
      'success'
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="bento-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <DokfatLogo variant="full" size="md" className="shrink-0 hidden sm:inline-flex" />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#008631]">
              DOKFAT Wellness & Herbal Formulations
            </p>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
              Naturopathic Herbal & Supplement Protocols
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
              Non-pharmaceutical herbal extracts, trace mineral supplements, and holistic detox guides prepared by Dok Fatima, ND.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#008631] hover:bg-[#00ab41] text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Create Herbal Protocol
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bento-card p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search protocol ID or patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#f3f6f4] rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          {['All', 'Active', 'Completed'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                filter === st
                  ? 'bg-[#008631] text-white shadow-2xs'
                  : 'bg-[#f3f6f4] text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Herbal Protocols */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProtocols.map((protocol) => (
          <div key={protocol.id} className="bento-card p-6 space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums text-xs font-bold text-[#008631] bg-[#cefad0]/60 px-2.5 py-1 rounded-xl">
                  {protocol.id}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  Prepared: {protocol.date}
                </span>
              </div>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-xl ${
                  protocol.status === 'Active'
                    ? 'bg-[#cefad0]/60 text-[#008631]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {protocol.status}
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div>
                <button
                  onClick={() => onSelectPatient(protocol.patientName)}
                  className="font-bold text-slate-900 text-base hover:text-[#008631] hover:underline text-left block cursor-pointer"
                >
                  {protocol.patientName}
                </button>
                <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                  Patient Code: {protocol.patientCode}
                </p>
                <div className="flex items-center gap-1.5 mt-1.5 text-[#008631] text-xs font-semibold">
                  <Award className="w-3.5 h-3.5 text-[#008631]" />
                  <span>Prepared by: {protocol.practitioner}</span>
                </div>
              </div>

              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-[#f3f6f4] hover:bg-[#cefad0]/50 text-slate-700 hover:text-[#008631] rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" /> Print Wellness Guide
              </button>
            </div>

            <div className="space-y-2 bg-[#f3f6f4] p-3.5 rounded-2xl text-xs">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Recommended Herbal Formulations & Supplements:
              </span>
              {protocol.items.map((item, idx) => (
                <div key={idx} className="p-3 bg-white rounded-xl space-y-0.5 shadow-2xs">
                  <p className="font-bold text-slate-800">{item.name}</p>
                  <p className="text-[#008631] font-medium text-[11px]">
                    Suggested Serving: {item.dosage}
                  </p>
                  <p className="text-slate-400 text-[10px]">Regimen Duration: {item.duration}</p>
                </div>
              ))}
            </div>

            {protocol.notes && (
              <div className="p-3 bg-[#cefad0]/35 rounded-2xl text-xs">
                <span className="font-bold text-[#008631]">Practitioner Wellness Guidance:</span>
                <p className="text-slate-700 text-[11px] mt-0.5 font-medium">{protocol.notes}</p>
              </div>
            )}

            {/* Practitioner Footer */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-[#008631] text-white flex items-center justify-center font-bold text-xs">
                  DF
                </div>
                <div>
                  <p className="font-bold text-slate-800 text-[11px] leading-tight">
                    Dok Fatima, ND
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Naturopathic Wellness Practitioner
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px]">
                  Follow-up Cycles:{' '}
                  <strong className="font-mono tabular-nums text-slate-800">
                    {protocol.cyclesRemaining}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Creating New Herbal Protocol */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-4 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <DokfatLogo variant="icon-only" size="sm" />
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Create Herbal & Supplement Protocol
                  </h3>
                  <p className="text-xs text-[#008631] font-semibold">
                    DOKFAT Naturopathic Health Services • Wellness Guide
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preset Protocol Generator Buttons */}
            <div className="bg-[#f3f6f4] p-3.5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#008631] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#008631]" />
                  Load Dok Fatima QRMA Wellness Preset:
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => loadDokfatProtocol('liver')}
                  className="p-2 bg-white hover:bg-[#cefad0]/50 text-[#008631] rounded-xl text-center transition-colors cursor-pointer shadow-2xs"
                >
                  Liver Detox
                </button>
                <button
                  type="button"
                  onClick={() => loadDokfatProtocol('cardio')}
                  className="p-2 bg-white hover:bg-[#cefad0]/50 text-[#008631] rounded-xl text-center transition-colors cursor-pointer shadow-2xs"
                >
                  Cardio Flow
                </button>
                <button
                  type="button"
                  onClick={() => loadDokfatProtocol('gastro')}
                  className="p-2 bg-white hover:bg-[#cefad0]/50 text-[#008631] rounded-xl text-center transition-colors cursor-pointer shadow-2xs"
                >
                  Digestive Health
                </button>
                <button
                  type="button"
                  onClick={() => loadDokfatProtocol('alkaline')}
                  className="p-2 bg-white hover:bg-[#cefad0]/50 text-[#008631] rounded-xl text-center transition-colors cursor-pointer shadow-2xs"
                >
                  Alkaline Mineral
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateProtocol} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Select Patient *
                  </label>
                  <select
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Wellness Practitioner
                  </label>
                  <input
                    type="text"
                    disabled
                    value="Dok Fatima, ND (Naturopathic Practitioner)"
                    className="w-full p-2.5 bg-slate-100 rounded-xl font-bold text-slate-700"
                  />
                </div>
              </div>

              {/* Formulations Checkboxes */}
              <div>
                <label className="block font-bold text-slate-800 mb-2">
                  Select Herbal Formulations & Supplements:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#f3f6f4] p-3 rounded-2xl">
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
                    'Vitamin C + Zinc Immunity Formula',
                  ].map((item) => (
                    <label
                      key={item}
                      className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-white rounded-xl transition-colors text-slate-700 font-medium"
                    >
                      <input
                        type="checkbox"
                        checked={selectedProtocolItems.includes(item)}
                        onChange={() => toggleProtocolItem(item)}
                        className="w-4 h-4 rounded text-[#008631] focus:ring-[#00ab41] cursor-pointer"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Suggested Serving
                  </label>
                  <select
                    value={selectedDosage}
                    onChange={(e) => setSelectedDosage(e.target.value)}
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  >
                    <option value="1 capsule 2x daily after meals">
                      1 capsule 2x daily after meals
                    </option>
                    <option value="15ml liquid in 250ml warm water before sleep">
                      15ml liquid at bedtime
                    </option>
                    <option value="1 capsule daily in the morning">
                      1 capsule daily in morning
                    </option>
                    <option value="2 tablets 3x daily before meals">
                      2 tablets 3x daily before meals
                    </option>
                    <option value="1 sachet daily in water">1 sachet daily in water</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Regimen Duration
                  </label>
                  <select
                    value={selectedDuration}
                    onChange={(e) => setSelectedDuration(e.target.value)}
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  >
                    <option value="14 Days">14 Days</option>
                    <option value="30 Days">30 Days</option>
                    <option value="60 Days">60 Days</option>
                    <option value="90 Days">90 Days</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Follow-up Cycles
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={cycles}
                    onChange={(e) => setCycles(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                  />
                </div>
              </div>

              {/* Additional Notes at the bottom */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Wellness Notes & Dietary Guidance
                </label>
                <textarea
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="e.g. Take with warm meal; maintain 2.5L alkaline water hydration..."
                  className="w-full p-2.5 bg-[#f3f6f4] rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#00ab41]"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-[#f3f6f4] hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#008631] hover:bg-[#00ab41] text-white rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5 font-semibold"
                >
                  <Award className="w-4 h-4" /> Save Herbal Protocol
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
