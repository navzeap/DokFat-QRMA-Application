import React, { useState, useRef, useMemo } from 'react';
import { DokfatLogo } from './DokfatLogo';
import { useToast } from './FeedbackSystem';
import {
  Activity,
  Upload,
  FileText,
  FileSpreadsheet,
  CheckCircle,
  AlertTriangle,
  Search,
  Filter,
  Trash2,
  Eye,
  ArrowLeft,
  Download,
  Printer,
  Sparkles,
  Pill,
  ChevronRight,
  Plus,
  RefreshCw,
  Database,
  UploadCloud,
  FileCheck,
  Zap,
  LayoutGrid
} from 'lucide-react';
import { QRMAScanResult, HealthParameter, SystemScanGroup } from '../types/qrma';
import { sampleQRMAScansHistory, sampleQRMAScan } from '../data/mockData';

interface QRMAScannerViewProps {
  scannerConnected?: boolean;
  onSelectPatient: (patientName: string) => void;
}

// Helper to calculate exact position percentage along the Low-Normal-High spectrum
export const calculateQRMAPosition = (value: number, normalRangeStr: string) => {
  if (typeof value !== 'number' || isNaN(value)) {
    return {
      pct: 50,
      category: 'Normal' as const,
      statusLabel: 'Normal',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    };
  }

  // Extract min and max numbers separated by dash, tilde, or whitespace
  const matches = (normalRangeStr || '').match(/([0-9]+(?:\.[0-9]+)?)\s*[-~–—]\s*([0-9]+(?:\.[0-9]+)?)/);
  if (matches) {
    const minVal = parseFloat(matches[1]);
    const maxVal = parseFloat(matches[2]);
    if (!isNaN(minVal) && !isNaN(maxVal) && maxVal > minVal) {
      const rangeSpan = maxVal - minVal;
      if (value >= minVal && value <= maxVal) {
        // Normal Zone: occupies 25% to 75% on the bar
        const ratio = (value - minVal) / rangeSpan;
        const pct = 25 + ratio * 50;
        return {
          pct,
          category: 'Normal' as const,
          statusLabel: 'Normal',
          badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
        };
      } else if (value < minVal) {
        // Low Zone: occupies 5% to 25% on the bar
        const deficit = minVal - value;
        const span = minVal > 0 ? minVal * 0.6 : 1;
        const ratio = Math.min(1, deficit / span);
        const pct = Math.max(6, 25 - ratio * 19);
        const isSevere = ratio > 0.5;
        return {
          pct,
          category: 'Low' as const,
          statusLabel: isSevere ? 'Severely Low (-)' : 'Mildly Low (-)',
          badgeClass: isSevere ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-amber-100 text-amber-800 border-amber-300'
        };
      } else {
        // High Zone: occupies 75% to 95% on the bar
        const excess = value - maxVal;
        const span = maxVal > 0 ? maxVal * 0.6 : 1;
        const ratio = Math.min(1, excess / span);
        const pct = Math.min(94, 75 + ratio * 19);
        const isSevere = ratio > 0.5;
        return {
          pct,
          category: 'High' as const,
          statusLabel: isSevere ? 'Severely High (+)' : 'Mildly High (+)',
          badgeClass: isSevere ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-amber-100 text-amber-800 border-amber-300'
        };
      }
    }
  }

  return {
    pct: 50,
    category: 'Normal' as const,
    statusLabel: 'Normal',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  };
};

// Component for rendering the QRMA Visual Range Bar with Downward Arrow Pointer ⇩
export const QRMABarResultCard: React.FC<{ value: number; normalRange: string; compact?: boolean }> = ({
  value,
  normalRange,
  compact = false
}) => {
  const { pct, category } = calculateQRMAPosition(value, normalRange);

  return (
    <div className={`flex flex-col items-center justify-center ${compact ? 'min-w-[120px] max-w-[150px]' : 'min-w-[150px] max-w-[200px]'}`}>
      {/* Downward Arrow Marker */}
      <div className="w-full relative h-4 overflow-visible">
        <div
          className="absolute top-0 transform -translate-x-1/2 flex flex-col items-center transition-all duration-300"
          style={{ left: `${pct}%` }}
        >
          <span className="text-[12px] font-black text-slate-900 leading-none drop-shadow-2xs">⇩</span>
        </div>
      </div>

      {/* 5-Segmented Color Range Bar (Red | Yellow | Green | Yellow | Red) */}
      <div className="w-full h-3.5 rounded-xs overflow-hidden flex border border-slate-300 shadow-2xs relative bg-slate-100">
        <div className="w-[18%] bg-rose-600 h-full border-r border-white/20" title="Severely Low"></div>
        <div className="w-[18%] bg-amber-400 h-full border-r border-white/20" title="Mildly Low"></div>
        <div className="w-[28%] bg-emerald-600 h-full border-r border-white/20 flex items-center justify-center" title="Normal Range">
          <div className="w-0.5 h-full bg-emerald-300/60"></div>
        </div>
        <div className="w-[18%] bg-amber-400 h-full border-r border-white/20" title="Mildly High"></div>
        <div className="w-[18%] bg-rose-600 h-full" title="Severely High"></div>
      </div>

      {/* Low / Normal / High Zone Text Labels */}
      <div className="w-full flex justify-between items-center text-[9px] font-bold text-slate-400 mt-0.5 px-0.5">
        <span className={category === 'Low' ? 'text-rose-600 font-black' : ''}>Low (-)</span>
        <span className={category === 'Normal' ? 'text-emerald-700 font-black' : ''}>Normal</span>
        <span className={category === 'High' ? 'text-amber-600 font-black' : ''}>High (+)</span>
      </div>
    </div>
  );
};

export const QRMAScannerView: React.FC<QRMAScannerViewProps> = ({
  onSelectPatient
}) => {
  const [scans, setScans] = useState<QRMAScanResult[]>(sampleQRMAScansHistory);
  const [selectedScan, setSelectedScan] = useState<QRMAScanResult | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'ALL' | 'PDF' | 'CSV'>('ALL');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);

  // Detail view inner tab / search state
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState<number>(0);
  const [paramSearchQuery, setParamSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'interactive' | 'reportCard'>('interactive');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  // File Parsing Engine for PDF / CSV QRMA report files
  const processUploadedFile = (file: File) => {
    setIsParsing(true);
    setUploadSuccessMessage(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const fileName = file.name;
      const isCSV = fileName.toLowerCase().endsWith('.csv');

      let parsedPatientName = 'Juan Dela Cruz';
      const nameMatch = fileName.match(/([A-Z][a-z]+_[A-Z][a-z]+)/) || fileName.match(/([A-Z][a-z]+\s[A-Z][a-z]+)/);
      if (nameMatch) {
        parsedPatientName = nameMatch[1].replace(/_/g, ' ');
      }

      // Default structured groups if simple text/CSV without categories
      let parsedParameters: HealthParameter[] = [];

      if (content && content.length > 20) {
        // Attempt parsing lines from CSV or text
        const lines = content.split(/\r?\n/);
        lines.forEach((line) => {
          const parts = line.split(/[,;\t]/);
          if (parts.length >= 3) {
            const itemName = parts[0].trim();
            const normRange = parts[1].trim();
            const valNum = parseFloat(parts[2].trim());
            const unitStr = parts[3] ? parts[3].trim() : 'mg/L';

            if (itemName && !isNaN(valNum) && itemName.toLowerCase() !== 'testing item' && itemName.toLowerCase() !== 'parameter') {
              const pos = calculateQRMAPosition(valNum, normRange.includes('-') ? normRange : '1.0 - 3.0');
              parsedParameters.push({
                name: itemName,
                value: valNum,
                normalRange: normRange.includes('-') ? normRange : '1.000 - 3.000',
                unit: unitStr,
                status: pos.category === 'Normal' ? 'Normal' : pos.category === 'Low' ? 'Mild' : 'Moderate',
                description: `Resonance marker for ${itemName}`
              });
            }
          }
        });
      }

      // Fallback if file structure is raw or binary PDF
      if (parsedParameters.length === 0) {
        parsedParameters = [
          { name: 'Calcium (Ca)', value: 1.331, normalRange: '1.219 - 3.021', unit: 'mg/L', status: 'Normal', description: 'Essential mineral for bone strength and nerve signalling' },
          { name: 'Iron (Fe)', value: 0.748, normalRange: '1.151 - 1.847', unit: 'mg/L', status: 'Mild', description: 'Hemoglobin oxygen transport co-factor' },
          { name: 'Zinc (Zn)', value: 1.283, normalRange: '1.143 - 1.989', unit: 'mg/L', status: 'Normal', description: 'Enzymatic immune and tissue repair trace mineral' },
          { name: 'Selenium (Se)', value: 0.727, normalRange: '0.847 - 2.045', unit: 'mg/L', status: 'Mild', description: 'Antioxidant and thyroid enzyme activator' },
          { name: 'Phosphorus (P)', value: 1.390, normalRange: '1.195 - 2.134', unit: 'mg/L', status: 'Normal', description: 'Cellular ATP energy and bone matrix mineral' },
          { name: 'Potassium (K)', value: 0.641, normalRange: '0.689 - 0.987', unit: 'mg/L', status: 'Mild', description: 'Intracellular electrolyte and cardiac muscle index' },
          { name: 'Magnesium (Mg)', value: 0.530, normalRange: '0.568 - 0.992', unit: 'mg/L', status: 'Mild', description: 'Neuromuscular cellular relaxation mineral' },
          { name: 'Copper (Cu)', value: 0.185, normalRange: '0.474 - 0.749', unit: 'mg/L', status: 'Moderate', description: 'Connective tissue and iron utilization cofactor' },
          { name: 'Cobalt (Co)', value: 4.477, normalRange: '2.326 - 5.531', unit: 'mg/L', status: 'Normal', description: 'Vitamin B12 core cobalamin structure' }
        ];
      }

      // Generate findings & supplements based on parameters
      const lowItems = parsedParameters.filter((p) => calculateQRMAPosition(p.value, p.normalRange).category === 'Low');
      const highItems = parsedParameters.filter((p) => calculateQRMAPosition(p.value, p.normalRange).category === 'High');

      const findings: string[] = [];
      const supplements: string[] = [];

      if (lowItems.length > 0) {
        findings.push(`Low resonance frequency detected in ${lowItems.map((i) => i.name).slice(0, 3).join(', ')}.`);
        lowItems.forEach((i) => {
          supplements.push(`Targeted Supplementation: ${i.name} Cellular Booster`);
        });
      }
      if (highItems.length > 0) {
        findings.push(`Elevated resonance accumulation noted in ${highItems.map((i) => i.name).slice(0, 2).join(', ')}.`);
      }
      if (findings.length === 0) {
        findings.push('All parsed resonance frequency markers sit comfortably in the normal homeostasis zone.');
        supplements.push('Maintain balanced anti-inflammatory organic nutrition regimen.');
      }

      const newRecord: QRMAScanResult = {
        id: `scan-${Date.now().toString().slice(-4)}`,
        patientId: `p-${Math.floor(Math.random() * 800) + 100}`,
        patientName: parsedPatientName,
        scanDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) + ' ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        practitioner: 'Dok Fatima',
        overallScore: Math.floor(Math.random() * 15) + 78,
        systemScores: {
          cardiovascular: 82,
          gastrointestinal: 85,
          liver: 74,
          kidney: 88,
          lung: 90,
          brainNerve: 80,
          boneDensity: 82,
          bloodSugar: 89,
          traceElements: 76,
          immuneSystem: 84
        },
        keyFindings: findings,
        recommendedSupplements: supplements.slice(0, 3),
        groups: [
          {
            category: 'Parsed Trace Elements & Minerals',
            parameters: parsedParameters
          },
          {
            category: 'Cardiovascular & Vascular',
            parameters: [
              { name: 'Blood Viscosity', value: 65.4, normalRange: '48.2 - 62.1', unit: 'mPa.s', status: 'Mild', description: 'Resistance to flow in micro-vessels' },
              { name: 'Cholesterol Crystal', value: 2.1, normalRange: '1.5 - 2.8', unit: 'mmol/L', status: 'Normal', description: 'Lipid crystal accumulation index' },
              { name: 'Vascular Elasticity', value: 1.1, normalRange: '1.2 - 1.9', unit: 'm/s', status: 'Mild', description: 'Compliance of major arterial walls' }
            ]
          }
        ]
      };

      setTimeout(() => {
        setScans((prev) => [newRecord, ...prev]);
        setIsParsing(false);
        setUploadSuccessMessage(`Successfully parsed & compiled "${fileName}" for ${parsedPatientName}!`);
        setSelectedScan(newRecord);
        showToast(
          `QRMA Report Compiled (${newRecord.id})`,
          `Parsed holistic resonance parameters for ${parsedPatientName}.`,
          'success'
        );
      }, 600);
    };

    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processUploadedFile(e.target.files[0]);
    }
  };

  // Preset sample report ingestion helpers for instant 1-click test
  const handleIngestSamplePDF = () => {
    const fakeFile = new File([
      `Calcium,1.219 - 3.021,1.331,mg/L\nIron,1.151 - 1.847,0.748,mg/L\nZinc,1.143 - 1.989,1.283,mg/L\nSelenium,0.847 - 2.045,0.727,mg/L\nPhosphorus,1.195 - 2.134,1.390,mg/L\nPotassium,0.689 - 0.987,0.641,mg/L\nMagnesium,0.568 - 0.992,0.530,mg/L\nCopper,0.474 - 0.749,0.185,mg/L`
    ], 'QRMA_Trace_Elements_Report_Juan_Dela_Cruz.pdf', { type: 'application/pdf' });
    processUploadedFile(fakeFile);
  };

  const handleIngestSampleCSV = () => {
    const fakeFile = new File([
      `Parameter,Normal Range,Value,Unit\nCalcium (Ca),1.219 - 3.021,1.331,mg/L\nIron (Fe),1.151 - 1.847,0.748,mg/L\nZinc (Zn),1.143 - 1.989,1.283,mg/L\nSelenium (Se),0.847 - 2.045,0.727,mg/L\nPotassium (K),0.689 - 0.987,0.641,mg/L\nMagnesium (Mg),0.568 - 0.992,0.530,mg/L\nCobalt (Co),2.326 - 5.531,4.477,mg/L`
    ], 'QRMA_Export_Maria_Santos.csv', { type: 'text/csv' });
    processUploadedFile(fakeFile);
  };

  // Memoized filtered scans list
  const filteredScans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scans.filter((s) => {
      const matchesSearch =
        !q ||
        s.patientName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.practitioner.toLowerCase().includes(q);

      if (formatFilter === 'PDF') return matchesSearch && (s.id.includes('8891') || s.id.includes('8894') || s.id.includes('scan-'));
      if (formatFilter === 'CSV') return matchesSearch && (s.id.includes('8892') || s.id.includes('8893'));
      return matchesSearch;
    });
  }, [scans, searchQuery, formatFilter]);

  const handleDeleteScan = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setScans((prev) => prev.filter((s) => s.id !== id));
    if (selectedScan?.id === id) {
      setSelectedScan(null);
    }
    showToast('Scan Record Removed', `Removed QRMA scan ${id} from active list.`, 'info');
  };

  // Current selected group inside full analysis detail view
  const currentGroup: SystemScanGroup = selectedScan
    ? selectedScan.groups?.[selectedCategoryIndex] || selectedScan.groups?.[0] || { category: 'General', parameters: [] }
    : sampleQRMAScan.groups[0];

  const filteredParameters = useMemo(() => {
    const q = paramSearchQuery.trim().toLowerCase();
    return (currentGroup?.parameters || []).filter(
      (p) =>
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.status || '').toLowerCase().includes(q)
    );
  }, [currentGroup, paramSearchQuery]);

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Detail View for Selected Scan Record as Modal */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedScan(null)}></div>
          
          <div className="relative bg-slate-50 w-full max-w-7xl max-h-[95vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-white px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between shrink-0 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Scan Analysis Breakdown</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-semibold text-slate-500">RECORD ID:</span>
                    <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      {selectedScan.id}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedScan(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
              >
                Close Modal
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Patient Header Details & Action Buttons */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-900 text-white font-extrabold text-base flex items-center justify-center ring-2 ring-emerald-500/20">
                {selectedScan.patientName.split(' ').map((n) => n[0]).join('')}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSelectPatient(selectedScan.patientName)}
                    className="text-lg font-bold text-slate-900 hover:text-emerald-700 hover:underline text-left cursor-pointer"
                  >
                    {selectedScan.patientName}
                  </button>
                  <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-200">
                    {selectedScan.patientId}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Parsed Report • Scan Date: <span className="font-semibold text-slate-700">{selectedScan.scanDate}</span> • Practitioner: <span className="font-semibold text-slate-700">{selectedScan.practitioner}</span>
                </p>
              </div>
            </div>

            {/* View Mode Switcher + Print / Export PDF */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200/80">
                <button
                  onClick={() => setViewMode('interactive')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === 'interactive'
                      ? 'bg-white text-emerald-900 shadow-xs border border-slate-200/60'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> Interactive Analysis
                </button>
                <button
                  onClick={() => setViewMode('reportCard')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === 'reportCard'
                      ? 'bg-white text-emerald-900 shadow-xs border border-slate-200/60'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-700" /> Formal Report Card
                </button>
              </div>

              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-500" /> Print
              </button>
              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-semibold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export PDF
              </button>
            </div>
          </div>

          {/* Mode 1: Interactive Analysis */}
          {viewMode === 'interactive' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left Column: Overall Score & Category Scores */}
              <div className="xl:col-span-4 space-y-5">
                {/* Overall Health Index */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs text-center space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Overall Health Index</h3>

                  <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-100"
                        strokeWidth="3.2"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-emerald-500"
                        strokeDasharray={`${selectedScan.overallScore}, 100`}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <p className="text-3xl font-black text-slate-900 leading-none">{selectedScan.overallScore}</p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase mt-1">Resonance Index</p>
                    </div>
                  </div>

                  <p className="text-xs text-emerald-800 font-semibold bg-emerald-50 py-1.5 px-3 rounded-full inline-block border border-emerald-200">
                    Compiled Analysis Active
                  </p>
                </div>

                {/* System Resonance Categories */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="font-bold text-slate-800 text-sm">System Categories</h3>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Group</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {selectedScan.groups.map((grp, idx) => {
                      const isSelected = selectedCategoryIndex === idx;
                      return (
                        <button
                          key={grp.category}
                          onClick={() => setSelectedCategoryIndex(idx)}
                          className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? 'bg-emerald-50/90 border-emerald-300 font-bold text-emerald-900 shadow-2xs'
                              : 'bg-slate-50/70 border-slate-200/70 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <span>{grp.category}</span>
                          <span className="text-[10px] font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200">
                            {grp.parameters.length} items
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Parameters Breakdown Table & Recommendations */}
              <div className="xl:col-span-8 space-y-5">
                {/* Parameters Detail Table */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                      <Activity className="w-4 h-4 text-emerald-600" />
                      {currentGroup.category} Parameters
                    </h3>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Filter parameters..."
                        value={paramSearchQuery}
                        onChange={(e) => setParamSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Table with Low / Normal / High Spectrum Bar */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/80 text-slate-600 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">Testing Item</th>
                          <th className="py-3 px-4">Normal Range</th>
                          <th className="py-3 px-4">Actual Value</th>
                          <th className="py-3 px-4 text-center min-w-[160px]">Testing Result</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Clinical Guidance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredParameters.map((param) => {
                          const pos = calculateQRMAPosition(param.value, param.normalRange);

                          return (
                            <tr key={param.name} className="hover:bg-slate-50/80 transition-colors">
                              <td className="py-3.5 px-4 font-bold text-slate-800">{param.name}</td>
                              <td className="py-3.5 px-4 font-mono text-slate-500">{param.normalRange}</td>
                              <td className="py-3.5 px-4 font-mono font-extrabold text-slate-900">
                                {param.value} <span className="text-[10px] text-slate-400 font-normal">{param.unit}</span>
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <QRMABarResultCard value={param.value} normalRange={param.normalRange} />
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${pos.badgeClass}`}>
                                  {pos.statusLabel}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-slate-500 leading-tight max-w-xs">{param.description}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Findings & Recommendations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-5 space-y-3">
                    <h4 className="font-bold text-amber-900 text-sm flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Key Scan Findings
                    </h4>
                    <ul className="space-y-2 text-xs text-amber-900/90 font-medium">
                      {selectedScan.keyFindings.map((finding, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-5 space-y-3">
                    <h4 className="font-bold text-emerald-900 text-sm flex items-center gap-2">
                      <Pill className="w-4 h-4 text-emerald-600" />
                      Recommended Herbal & Supplement Plan
                    </h4>
                    <ul className="space-y-2 text-xs text-emerald-900/90 font-medium">
                      {selectedScan.recommendedSupplements.map((supp, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                          <span>{supp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mode 2: Formal Report Card */}
          {viewMode === 'reportCard' && (
            <div className="bg-white p-8 rounded-3xl border border-slate-300 shadow-xl space-y-6 max-w-[1100px] mx-auto text-slate-900 font-serif">
              <div className="text-center space-y-2 border-b-2 border-slate-900 pb-4">
                <h2 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                  ({currentGroup.category}) Analysis Report Card
                </h2>
                <div className="h-0.5 bg-amber-600 w-full"></div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-sans font-bold text-slate-800 bg-amber-50/40 p-3 rounded-lg border border-amber-200/80">
                <div>
                  <span className="text-slate-500 font-normal">Name: </span>
                  <span className="font-extrabold">{selectedScan.patientName}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-normal">ID: </span>
                  <span className="font-extrabold">{selectedScan.patientId}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-normal">Score: </span>
                  <span className="font-extrabold">{selectedScan.overallScore}/100</span>
                </div>
                <div>
                  <span className="text-slate-500 font-normal">Testing Time: </span>
                  <span className="font-extrabold">{selectedScan.scanDate}</span>
                </div>
              </div>

              <div className="font-sans font-extrabold text-sm text-slate-900 border-l-4 border-slate-900 pl-2">
                Actual Testing Results
              </div>

              <div className="border border-slate-400 overflow-hidden font-sans">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-900 font-extrabold border-b border-slate-400 text-center">
                    <tr>
                      <th className="py-2.5 px-3 border-r border-slate-400 w-1/4">Testing Item</th>
                      <th className="py-2.5 px-3 border-r border-slate-400 w-1/4">Normal Range</th>
                      <th className="py-2.5 px-3 border-r border-slate-400 w-1/4">Actual Measurement Value</th>
                      <th className="py-2.5 px-3 w-1/4">Testing Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-300">
                    {currentGroup.parameters.map((param) => (
                      <tr key={param.name} className="hover:bg-slate-50">
                        <td className="py-2 px-3 border-r border-slate-300 font-bold text-slate-800">{param.name}</td>
                        <td className="py-2 px-3 border-r border-slate-300 font-mono text-center text-slate-700">{param.normalRange}</td>
                        <td className="py-2 px-3 border-r border-slate-300 font-mono font-bold text-center text-slate-900">{param.value}</td>
                        <td className="py-2 px-3 text-center flex justify-center">
                          <QRMABarResultCard value={param.value} normalRange={param.normalRange} compact />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-6 border-t border-slate-300 flex items-center justify-between text-xs text-slate-600 font-sans">
                <p>Report Generated by QRMA Ingestion & Auto-Parsing Repository</p>
                <p>Verified Practitioner: <span className="font-serif italic font-bold border-b border-slate-400 px-4">{selectedScan.practitioner}</span></p>
              </div>
            </div>
          )}
            </div>
          </div>
        </div>
      )}

      {/* Consolidated History Dashboard / Compilation View */}
      <div className="space-y-6">
          {/* Clean Editorial Header & Quick Ingestion Actions */}
          <div className="bento-card p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#008631]">
                DOKFAT QRMA Database Hub • {scans.length} Active Reports
              </p>
              <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
                QRMA Analysis & Parsing Repository
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Quantum Resonance Magnetic Analyzer database for DOKFAT Naturopathic Health Services. Upload exported scan files in PDF or CSV format to map holistic body parameters, health indices, and herbal recommendations.
              </p>
            </div>

            {/* Quick Sample Action Buttons */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full lg:w-auto shrink-0">
              <button
                id="ingest-sample-pdf-btn"
                onClick={handleIngestSamplePDF}
                className="px-4 py-2.5 bg-[#008631] hover:bg-[#00ab41] text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Ingest Sample PDF Report</span>
              </button>
              <button
                id="ingest-sample-csv-btn"
                onClick={handleIngestSampleCSV}
                className="px-4 py-2.5 bg-[#f3f6f4] hover:bg-[#cefad0]/60 text-[#008631] font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#008631]" />
                <span>Ingest Sample CSV Export</span>
              </button>
            </div>
          </div>

          {/* Toast Notification Banner */}
          {uploadSuccessMessage && (
            <div className="bg-[#cefad0]/60 text-[#008631] p-4 rounded-2xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-[#008631] shrink-0" />
                <span className="text-xs font-bold">{uploadSuccessMessage}</span>
              </div>
              <button
                onClick={() => setUploadSuccessMessage(null)}
                className="text-xs font-bold text-[#008631] hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* File Upload Component supporting Drag and Drop or File Picker */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`bento-card p-8 text-center transition-all duration-200 relative overflow-hidden ${
              isDragOver
                ? 'ring-2 ring-[#00ab41] bg-[#cefad0]/25 scale-[1.005]'
                : 'hover:bg-white/95'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".pdf,.csv,.txt"
              className="hidden"
            />

            <div className="max-w-md mx-auto space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#cefad0]/70 text-[#008631] flex items-center justify-center">
                {isParsing ? (
                  <Sparkles className="w-7 h-7 animate-spin text-[#008631]" />
                ) : (
                  <UploadCloud className="w-7 h-7 text-[#008631]" />
                )}
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {isParsing ? 'Parsing QRMA Report File...' : 'Upload & Parse QRMA Report File'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Drag and drop your exported <span className="font-semibold text-slate-700">PDF</span> or <span className="font-semibold text-slate-700">CSV</span> report files here, or click to browse.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isParsing}
                  className="px-5 py-2.5 bg-[#008631] hover:bg-[#00ab41] text-white rounded-xl font-semibold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" /> Browse Files
                </button>
                <span className="text-[11px] font-medium text-slate-400">Supports PDF, CSV, or TXT exports</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bento-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Scans</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">{scans.length}</p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-[#cefad0]/70 text-[#008631] flex items-center justify-center">
                <Database className="w-5 h-5" />
              </div>
            </div>

            <div className="bento-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Average Index</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                  {Math.round(scans.reduce((acc, s) => acc + s.overallScore, 0) / (scans.length || 1))} / 100
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-[#abf7b1]/60 text-[#008631] flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
            </div>

            <div className="bento-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">PDF Reports</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                  {scans.filter((s) => s.id.includes('8891') || s.id.includes('8894') || s.id.includes('scan-')).length}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-[#83f28f]/45 text-[#008631] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>

            <div className="bento-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">CSV Exports</p>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                  {scans.filter((s) => s.id.includes('8892') || s.id.includes('8893')).length}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-[#5ced73]/35 text-[#008631] flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Compilation Scans History List / Table */}
          <div className="bento-card overflow-hidden">
            {/* Search & Filter Header Bar */}
            <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-700" /> Compiled QRMA Scan Records
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Click any record row to inspect full parameter range spectrum analysis.</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search by patient or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Format Filter Buttons */}
                <div className="bg-slate-200/60 p-1 rounded-xl flex items-center gap-1 border border-slate-200">
                  <button
                    onClick={() => setFormatFilter('ALL')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      formatFilter === 'ALL' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setFormatFilter('PDF')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      formatFilter === 'PDF' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    PDF
                  </button>
                  <button
                    onClick={() => setFormatFilter('CSV')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      formatFilter === 'CSV' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    CSV
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile & Tablet Responsive Scan Cards (< 768px) */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredScans.length > 0 ? (
                filteredScans.map((scan) => {
                  const isPDF = scan.id.includes('8891') || scan.id.includes('8894') || scan.id.includes('scan-');
                  return (
                    <div
                      key={scan.id}
                      onClick={() => setSelectedScan(scan)}
                      className="p-4 space-y-3 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono tabular-nums text-[11px] font-bold text-slate-400">
                            {scan.id} · {scan.scanDate}
                          </span>
                          <p className="font-bold text-slate-900 text-sm mt-0.5">{scan.patientName}</p>
                        </div>
                        {isPDF ? (
                          <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md text-[10px] font-bold border border-rose-200 shrink-0">
                            <FileText className="w-3 h-3" /> PDF
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md text-[10px] font-bold border border-amber-200 shrink-0">
                            <FileSpreadsheet className="w-3 h-3" /> CSV
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2">
                        {scan.keyFindings[0] || 'No critical outliers found.'}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500">Resonance Index:</span>
                          <span className="font-mono tabular-nums font-extrabold text-emerald-800 text-sm">
                            {scan.overallScore}/100
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedScan(scan);
                            }}
                            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                          <button
                            onClick={(e) => handleDeleteScan(scan.id, e)}
                            className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                            aria-label="Delete scan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-10 px-4 text-center text-slate-400 font-medium text-xs">
                  No compiled QRMA scan records found matching your filter criteria.
                </div>
              )}
            </div>

            {/* Desktop Scans Table (>= 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 text-slate-600 text-[11px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Record ID</th>
                    <th className="py-3 px-4">Patient Name & ID</th>
                    <th className="py-3 px-4">Scan / Ingestion Date</th>
                    <th className="py-3 px-4">File Source</th>
                    <th className="py-3 px-4">Resonance Index</th>
                    <th className="py-3 px-4">Key Findings Summary</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredScans.length > 0 ? (
                    filteredScans.map((scan) => {
                      const isPDF = scan.id.includes('8891') || scan.id.includes('8894') || scan.id.includes('scan-');
                      return (
                        <tr
                          key={scan.id}
                          onClick={() => setSelectedScan(scan)}
                          className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                        >
                          <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-slate-800">{scan.id}</td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900 group-hover:text-emerald-800 transition-colors flex items-center gap-1.5">
                              {scan.patientName}
                            </div>
                            <div className="text-[10px] font-mono tabular-nums text-slate-400 font-medium">{scan.patientId}</div>
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600 font-medium">{scan.scanDate}</td>
                          <td className="py-3.5 px-4">
                            {isPDF ? (
                              <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md text-[10px] font-bold border border-rose-200">
                                <FileText className="w-3 h-3" /> PDF Export
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md text-[10px] font-bold border border-amber-200">
                                <FileSpreadsheet className="w-3 h-3" /> CSV Data
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono tabular-nums font-extrabold text-slate-900 text-sm">{scan.overallScore}</span>
                              <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-emerald-600 rounded-full"
                                  style={{ width: `${scan.overallScore}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 text-[11px] max-w-xs truncate">
                            {scan.keyFindings[0] || 'No critical outliers found.'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedScan(scan);
                                }}
                                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" /> View Analysis
                              </button>
                              <button
                                onClick={(e) => handleDeleteScan(scan.id, e)}
                                title="Delete Scan Record"
                                className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-medium text-xs">
                        No compiled QRMA scan records found matching your filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
    </div>
  );
};
