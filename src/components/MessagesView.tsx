import React, { useState } from 'react';
import { Send, CheckCheck, ArrowLeft } from 'lucide-react';
import { Patient } from '../types/qrma';
import { useToast } from './FeedbackSystem';

interface MessagesViewProps {
  patients: Patient[];
  onSelectPatient: (patientName: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({ patients, onSelectPatient }) => {
  const [selectedPatient, setSelectedPatient] = useState(patients[0] || null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const { showToast } = useToast();

  const [chatLog, setChatLog] = useState([
    {
      id: 'm1',
      sender: 'Clinic System',
      text: 'Reminder: Hello Juan Dela Cruz! Your QRMA Follow-up Scan is scheduled for today at 08:30 AM at DOKFAT Main Clinic.',
      time: '07:00 AM',
      isMe: false,
    },
    {
      id: 'm2',
      sender: 'Juan Dela Cruz',
      text: 'Good morning Dok! Yes I am on my way to the clinic now.',
      time: '07:15 AM',
      isMe: true,
    },
    {
      id: 'm3',
      sender: 'Dok Fatima',
      text: 'Great! Please avoid drinking coffee or heavy meals right before the probe resonance test.',
      time: '07:20 AM',
      isMe: false,
    },
  ]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedPatient) return;

    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'Dok Fatima (Administrator)',
      text: messageInput.trim(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      isMe: false,
    };

    setChatLog((prev) => [...prev, newMsg]);
    setMessageInput('');
    showToast(
      `SMS Dispatched to ${selectedPatient.name}`,
      `Delivered to ${selectedPatient.phone}.`,
      'success'
    );
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Patient Communications & SMS Reminders
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
          Send appointment reminders, QRMA scan preparation guidelines, and direct practitioner messaging.
        </p>
      </div>

      {/* Main Messaging Interface (Adaptive Master-Detail on Mobile, Split Grid on Desktop) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-[540px] lg:h-[660px]">
        {/* Patient Conversations Sidebar (4 Cols) */}
        <div
          className={`lg:col-span-4 border-r border-slate-200/80 flex-col bg-slate-50/50 ${
            mobileShowChat ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-slate-200/80 bg-white flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm">Patient Contacts ({patients.length})</h3>
          </div>

          <div className="divide-y divide-slate-100 overflow-y-auto flex-1 max-h-[520px] lg:max-h-none">
            {patients.map((p) => {
              const isSelected = selectedPatient?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedPatient(p);
                    setMobileShowChat(true);
                  }}
                  className={`p-3.5 flex items-center justify-between gap-2 hover:bg-slate-100/80 transition-colors cursor-pointer ${
                    isSelected ? 'bg-emerald-50/80 ring-1 ring-inset ring-emerald-500/30' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-emerald-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {p.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-xs truncate">{p.name}</h4>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500 truncate">
                        {p.phone}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md shrink-0">
                    SMS Active
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chat Thread Area (8 Cols) */}
        <div
          className={`lg:col-span-8 flex-col h-full bg-slate-50/30 ${
            mobileShowChat ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {selectedPatient ? (
            <>
              {/* Active Chat Header */}
              <div className="p-3.5 sm:p-4 border-b border-slate-200/80 bg-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <button
                    onClick={() => setMobileShowChat(false)}
                    className="lg:hidden p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer shrink-0"
                    aria-label="Back to patient contacts"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {selectedPatient.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <button
                      onClick={() => onSelectPatient(selectedPatient.name)}
                      className="font-bold text-slate-900 text-sm hover:text-emerald-700 hover:underline text-left block truncate cursor-pointer"
                    >
                      {selectedPatient.name}
                    </button>
                    <p className="text-xs text-slate-500 font-mono tabular-nums truncate">
                      {selectedPatient.phone} · Attending: Dok Fatima, ND
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onSelectPatient(selectedPatient.name)}
                  className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-2xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  View Profile →
                </button>
              </div>

              {/* Messages Stream */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs min-h-[320px]">
                {chatLog.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-md p-3.5 rounded-2xl shadow-2xs space-y-1 ${
                        msg.isMe
                          ? 'bg-slate-800 text-white rounded-tr-none'
                          : 'bg-emerald-900 text-emerald-50 border border-emerald-800 rounded-tl-none'
                      }`}
                    >
                      <p className="text-[10px] font-bold opacity-75">{msg.sender}</p>
                      <p className="font-medium text-xs leading-relaxed break-words">{msg.text}</p>
                      <div className="flex items-center justify-end gap-1 text-[10px] font-mono tabular-nums opacity-75 pt-1">
                        <span>{msg.time}</span>
                        <CheckCheck className="w-3 h-3 text-emerald-400" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Form */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder={`Send SMS or message to ${selectedPatient.name}...`}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-w-0"
                />
                <button
                  type="submit"
                  className="px-4 sm:px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-slate-400 text-xs">
              Select a patient contact to view or send SMS reminders.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
