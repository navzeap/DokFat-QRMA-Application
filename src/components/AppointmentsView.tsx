import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Plus, User, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Appointment } from '../types/qrma';

interface AppointmentsViewProps {
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  onOpenWalkInModal: () => void;
  onSelectPatient: (patientName: string) => void;
}

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  appointments,
  setAppointments,
  onOpenWalkInModal,
  onSelectPatient
}) => {
  const [selectedDate, setSelectedDate] = useState('May 20, 2026');

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Appointments & Schedule Calendar</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage practitioner time slots, consultation schedules, and QRMA scan bookings.</p>
        </div>

        <button
          onClick={onOpenWalkInModal}
          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Schedule Appointment
        </button>
      </div>

      {/* Date Switcher */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 font-bold text-slate-800 text-base">
            <CalendarIcon className="w-5 h-5 text-emerald-600" />
            <span>{selectedDate}</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">Today</span>
          </div>
          <button className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs font-semibold text-slate-500">
          Showing <span className="text-slate-900 font-bold">{appointments.length}</span> appointments scheduled
        </div>
      </div>

      {/* Appointment Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {appointments.map((app) => (
          <div
            key={app.id}
            className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all space-y-3 cursor-pointer group"
            onClick={() => onSelectPatient(app.patientName)}
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-emerald-900 text-emerald-100 font-mono font-bold text-xs flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                {app.time}
              </span>

              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                  app.status === 'Confirmed'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-amber-100 text-amber-800 border-amber-200'
                }`}
              >
                {app.status}
              </span>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 text-base group-hover:text-emerald-700 transition-colors">
                {app.patientName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Service: <span className="font-semibold text-slate-700">{app.service}</span></p>
              <p className="text-xs text-slate-500">Practitioner: <span className="font-semibold text-slate-700">{app.practitioner}</span></p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>Date: {app.date}</span>
              <span className="text-emerald-700 font-bold group-hover:underline">Start Session →</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
