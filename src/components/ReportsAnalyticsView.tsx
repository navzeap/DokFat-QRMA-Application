import React, { useState } from 'react';
import { BarChart3, TrendingUp, Users, Activity, Calendar, Download, DollarSign, Award, ArrowUpRight } from 'lucide-react';

export const ReportsAnalyticsView: React.FC = () => {
  const [timeRange, setTimeRange] = useState('This Month');

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clinic Analytics & Performance Reports</h1>
          <p className="text-slate-500 text-sm mt-0.5">Comprehensive insights into QRMA scan volume, patient demographics, and formulation dispensing trends.</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs cursor-pointer"
          >
            <option>Today</option>
            <option>This Week</option>
            <option>This Month</option>
            <option>This Quarter</option>
            <option>Year 2026</option>
          </select>

          <button
            onClick={() => window.print()}
            className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Analytics PDF
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Scans Executed</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900">482</span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +18.4%
            </span>
          </div>
          <p className="text-[11px] text-slate-500">vs. previous period (407 scans)</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Patients Attended</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900">124</span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +12.0%
            </span>
          </div>
          <p className="text-[11px] text-slate-500">Active clinic roster</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Average Scan Score</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-emerald-800">81.4</span>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
              Optimal
            </span>
          </div>
          <p className="text-[11px] text-slate-500">Cellular resonance average</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Formulations Dispensed</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900">312</span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> +9.2%
            </span>
          </div>
          <p className="text-[11px] text-slate-500">Herbal & mineral units</p>
        </div>
      </div>

      {/* 2 Main Visual Analytics Charts Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Most Common Cellular Imbalances (Bar Chart visual) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Top Cellular Resonance Imbalances Detected</h3>
              <p className="text-xs text-slate-500">Based on recent QRMA parameter measurements</p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md">
              482 Total Scans
            </span>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between font-bold text-slate-800 mb-1">
                <span>Cardiovascular & Blood Viscosity</span>
                <span>142 patients (29.5%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-800 rounded-full" style={{ width: '78%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-800 mb-1">
                <span>Bone Mineral Density & Calcium Deficiency</span>
                <span>118 patients (24.5%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: '64%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-800 mb-1">
                <span>Gastrointestinal & Digestive Absorption</span>
                <span>94 patients (19.5%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '51%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-800 mb-1">
                <span>Liver Fatty Content & Detox Index</span>
                <span>76 patients (15.8%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-800 mb-1">
                <span>Trace Elements & Vitamin Deficiency</span>
                <span>52 patients (10.7%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: '28%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Patient Age Distribution */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
          <div>
            <h3 className="font-bold text-slate-800 text-base">Demographics Breakdown</h3>
            <p className="text-xs text-slate-500">Age distribution among clinic visitors</p>
          </div>

          <div className="flex items-center justify-center p-4">
            <div className="space-y-3 w-full text-xs font-semibold">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-700">18 – 35 Years</span>
                <span className="font-bold text-emerald-800">28 Patients (22.5%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-700">36 – 55 Years</span>
                <span className="font-bold text-emerald-800">62 Patients (50.0%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-700">56+ Senior Patients</span>
                <span className="font-bold text-emerald-800">34 Patients (27.5%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
