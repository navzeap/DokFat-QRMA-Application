import React, { useState, useMemo } from 'react';
import { FileText, Search, Download, Eye, Upload, X, Printer, Building2, UserCheck, Calendar } from 'lucide-react';
import { Patient } from '../types/qrma';
import { useToast } from './FeedbackSystem';

interface LabReportItem {
  id: string;
  patientName: string;
  date: string;
  testType: string;
  facility: string;
  technician: string;
  status: string;
  findings: string;
}

interface LabReportsViewProps {
  patients: Patient[];
  onSelectPatient: (patientName: string) => void;
}

export const LabReportsView: React.FC<LabReportsViewProps> = ({ patients, onSelectPatient }) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState<LabReportItem | null>(null);

  const { showToast } = useToast();

  // Upload Form State
  const [patientName, setPatientName] = useState(patients[0]?.name || 'Juan Dela Cruz');
  const [testType, setTestType] = useState('QRMA Electromagnetic Cellular Resonance');
  const [facility, setFacility] = useState('QRMA Main Clinic Diagnostic Lab');
  const [technician, setTechnician] = useState('Tech Maria Dela Cruz');
  const [findings, setFindings] = useState(
    'Cellular resonance scan complete. All primary indicators within stable baseline.'
  );
  const [fileName, setFileName] = useState('');

  const [labReports, setLabReports] = useState<LabReportItem[]>([
    {
      id: 'lab-201',
      patientName: 'Juan Dela Cruz',
      date: 'May 20, 2026',
      testType: 'QRMA Electromagnetic Cellular Resonance',
      facility: 'QRMA Main Clinic Diagnostic Lab',
      technician: 'Tech Maria Dela Cruz',
      status: 'Final Report',
      findings: 'Elevated blood viscosity indicator (3 High, 2 Low parameters).',
    },
    {
      id: 'lab-202',
      patientName: 'Maria Santos',
      date: 'May 18, 2026',
      testType: '12-Lead ECG Analysis & Heart Rhythm',
      facility: 'Cardio Core Diagnostics',
      technician: 'Dr. Maria Santos',
      status: 'Normal',
      findings: 'Sinus rhythm 72 bpm, no ST segment elevation observed.',
    },
    {
      id: 'lab-203',
      patientName: 'Pedro Reyes',
      date: 'May 15, 2026',
      testType: 'Full Blood Chemistry & Lipid Profile',
      facility: 'National Health Pathology',
      technician: 'Tech Ramon',
      status: 'Reviewed',
      findings: 'Total cholesterol 210 mg/dL, Fasting blood glucose 95 mg/dL.',
    },
  ]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labReports.filter((r) => {
      const matchesSearch =
        !q ||
        r.patientName.toLowerCase().includes(q) ||
        r.testType.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || r.testType.includes(typeFilter);
      return matchesSearch && matchesType;
    });
  }, [labReports, search, typeFilter]);

  const handleUploadReport = (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum = 201 + labReports.length;
    const newReport: LabReportItem = {
      id: `lab-${nextNum}`,
      patientName,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      testType,
      facility,
      technician,
      status: 'Final Report',
      findings,
    };
    setLabReports((prev) => [newReport, ...prev]);
    setIsModalOpen(false);
    showToast(
      `Lab Report ${newReport.id.toUpperCase()} Filed`,
      `Uploaded ${testType} for ${patientName}.`,
      'success'
    );
  };

  const handleDownloadReport = (report: LabReportItem) => {
    const content = [
      `DOKFAT NATUROPATHIC HEALTH SERVICES — DIAGNOSTIC LAB REPORT`,
      `===========================================================`,
      `Report ID:    ${report.id.toUpperCase()}`,
      `Patient Name: ${report.patientName}`,
      `Date:         ${report.date}`,
      `Test Type:    ${report.testType}`,
      `Facility:     ${report.facility}`,
      `Specialist:   ${report.technician}`,
      `Status:       ${report.status}`,
      `-----------------------------------------------------------`,
      `CLINICAL FINDINGS SUMMARY:`,
      `${report.findings}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.id}_${report.patientName.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(
      `Report Downloaded (${report.id.toUpperCase()})`,
      `Diagnostic summary exported for ${report.patientName}.`,
      'success'
    );
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Lab Reports & Diagnostic Scans
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
            Centralized repository for QRMA scan files, ECG tracings, blood chemistry, and pathology reports.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        >
          <Upload className="w-4 h-4" /> Upload New Lab Report
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search test name, ID, or patient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold overflow-x-auto pb-1 md:pb-0">
          {['All', 'QRMA', 'ECG', 'Blood'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                typeFilter === t
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t} Reports
            </button>
          ))}
        </div>
      </div>

      {/* Mobile & Tablet Responsive Cards (< 768px) */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-slate-500 text-xs">
            No lab reports match your filter criteria.
          </div>
        ) : (
          filtered.map((r) => (
            <div
              key={r.id}
              className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono tabular-nums text-[11px] font-bold text-slate-400">
                    {r.id.toUpperCase()} · {r.date}
                  </span>
                  <button
                    onClick={() => onSelectPatient(r.patientName)}
                    className="block font-bold text-slate-900 text-sm hover:text-emerald-700 hover:underline text-left mt-0.5 cursor-pointer"
                  >
                    {r.patientName}
                  </button>
                  <p className="text-xs font-semibold text-emerald-800 mt-0.5">{r.testType}</p>
                </div>
                <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-md text-[11px] font-bold border border-emerald-200 shrink-0">
                  {r.status}
                </span>
              </div>

              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                {r.findings}
              </p>

              <div className="flex items-center justify-between pt-1 gap-2">
                <span className="text-[11px] text-slate-400 truncate">{r.facility}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setPreviewReport(r)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                  <button
                    onClick={() => handleDownloadReport(r)}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (>= 768px) */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 text-slate-500 text-[11px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Report ID</th>
                <th className="py-3.5 px-4">Patient Name</th>
                <th className="py-3.5 px-4">Diagnostic Test Type</th>
                <th className="py-3.5 px-4">Test Date</th>
                <th className="py-3.5 px-4">Diagnostic Findings Summary</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-4 font-mono tabular-nums font-bold text-slate-500">{r.id}</td>
                  <td className="py-4 px-4 font-bold text-slate-900">
                    <button
                      onClick={() => onSelectPatient(r.patientName)}
                      className="hover:text-emerald-700 hover:underline cursor-pointer text-left"
                    >
                      {r.patientName}
                    </button>
                  </td>
                  <td className="py-4 px-4 font-bold text-emerald-900">{r.testType}</td>
                  <td className="py-4 px-4 font-mono tabular-nums text-slate-600">{r.date}</td>
                  <td className="py-4 px-4 text-slate-600 max-w-xs truncate">{r.findings}</td>
                  <td className="py-4 px-4">
                    <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-md text-[11px] font-bold border border-emerald-200 whitespace-nowrap">
                      {r.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap space-x-2">
                    <button
                      onClick={() => setPreviewReport(r)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      onClick={() => handleDownloadReport(r)}
                      className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Export
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Report Preview Modal (replaces window.alert) */}
      {previewReport && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setPreviewReport(null)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono tabular-nums font-bold text-emerald-800">
                  {previewReport.id.toUpperCase()} · {previewReport.status}
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-0.5">{previewReport.testType}</h3>
              </div>
              <button
                onClick={() => setPreviewReport(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold">Patient</p>
                  <p className="font-bold text-slate-800">{previewReport.patientName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold">Test Date</p>
                  <p className="font-bold font-mono tabular-nums text-slate-800">{previewReport.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold">Diagnostic Facility</p>
                  <p className="font-bold text-slate-800">{previewReport.facility}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold">Attending Specialist</p>
                  <p className="font-bold text-slate-800">{previewReport.technician}</p>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-bold text-slate-700">Clinical Findings & Resonance Summary</p>
              <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200 text-slate-800 leading-relaxed">
                {previewReport.findings}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2 text-xs font-semibold">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
              <button
                onClick={() => handleDownloadReport(previewReport)}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal for Uploading New Lab Report */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Upload className="w-5 h-5 text-emerald-800" /> Upload Diagnostic Lab Report
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadReport} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Select Patient *</label>
                  <select
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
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
                  <label className="block font-semibold text-slate-700 mb-1">Diagnostic Test Type *</label>
                  <select
                    value={testType}
                    onChange={(e) => setTestType(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="QRMA Electromagnetic Cellular Resonance">QRMA Scan Report</option>
                    <option value="12-Lead ECG Analysis & Heart Rhythm">12-Lead ECG Analysis</option>
                    <option value="Full Blood Chemistry & Lipid Profile">Full Blood Chemistry</option>
                    <option value="Pathology & Cellular Biopsy">Pathology & Biopsy</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Facility / Lab</label>
                  <input
                    type="text"
                    required
                    value={facility}
                    onChange={(e) => setFacility(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Technician / Specialist</label>
                  <input
                    type="text"
                    required
                    value={technician}
                    onChange={(e) => setTechnician(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Diagnostic Findings Summary</label>
                <textarea
                  rows={2}
                  required
                  value={findings}
                  onChange={(e) => setFindings(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
                  placeholder="Summary of results, abnormal flags, or medical impressions..."
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Attach PDF / Diagnostic Scan File</label>
                <div className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-2xl p-4 text-center cursor-pointer bg-slate-50">
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                  <p className="font-semibold text-slate-700 text-xs">
                    {fileName ? fileName : 'Click or drop PDF / Image scan files here'}
                  </p>
                  <input
                    type="file"
                    className="hidden"
                    id="lab-file-input"
                    onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                  />
                  <label
                    htmlFor="lab-file-input"
                    className="text-[11px] text-emerald-800 font-bold cursor-pointer underline mt-1 block"
                  >
                    Select File
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl shadow-xs cursor-pointer"
                >
                  Upload & File Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
