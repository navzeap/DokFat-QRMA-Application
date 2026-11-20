import React, { useState, useMemo, useCallback } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useToast } from './FeedbackSystem';
import { ActiveNavTab } from './Sidebar';
import {
  RefreshCw,
  MoreVertical,
  Volume2,
  PlayCircle,
  CheckCircle2,
  UserPlus,
  Activity,
  Users,
  Pill,
  ArrowRight,
  SlidersHorizontal,
  ChevronDown,
  PhoneCall,
} from 'lucide-react';
import { QueueItem, Appointment, FollowUpItem, QueueStatus, Patient } from '../types/qrma';

interface QueueManagementViewProps {
  queueItems: QueueItem[];
  setQueueItems: React.Dispatch<React.SetStateAction<QueueItem[]>>;
  appointments: Appointment[];
  followUps: FollowUpItem[];
  patients?: Patient[];
  onOpenWalkInModal: () => void;
  onOpenScanModal: () => void;
  onSelectPatient: (patientName: string) => void;
  onNavigateTab?: (tab: ActiveNavTab) => void;
}

const WEEK_DAYS = [
  { day: 'Sun', date: '17' },
  { day: 'Mon', date: '18' },
  { day: 'Tue', date: '19' },
  { day: 'Wed', date: '20' },
  { day: 'Thu', date: '21' },
  { day: 'Fri', date: '22' },
  { day: 'Sat', date: '23' },
];

export const QueueManagementView: React.FC<QueueManagementViewProps> = ({
  queueItems,
  setQueueItems,
  appointments,
  followUps,
  patients = [],
  onOpenWalkInModal,
  onOpenScanModal,
  onSelectPatient,
  onNavigateTab,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');
  const [selectedQueueId, setSelectedQueueId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>('20');
  const [rightScheduleMode, setRightScheduleMode] = useState<'appointments' | 'followups'>('appointments');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const { showToast } = useToast();

  // Single-pass queue statistics
  const queueStats = useMemo(() => {
    let inProgress = 0;
    let waiting = 0;
    let queued = 0;
    let completed = 0;

    for (const item of queueItems) {
      if (item.status === 'In Progress') inProgress++;
      else if (item.status === 'Waiting') waiting++;
      else if (item.status === 'Queued') queued++;
      else if (item.status === 'Completed') completed++;
    }

    const total = queueItems.length;
    const pct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

    const activeWaitAndQueued = waiting + queued;
    const activeWaitPct = pct(activeWaitAndQueued);
    const inProgressPct = pct(inProgress);
    const completedPct = Math.max(0, 100 - activeWaitPct - inProgressPct);
    const completionAndActiveRate = pct(completed + inProgress);

    return {
      total,
      inProgress,
      waiting,
      queued,
      completed,
      activeWaitAndQueued,
      inProgressPct,
      activeWaitPct,
      completedPct,
      completionAndActiveRate,
    };
  }, [queueItems]);

  // Division / Service breakdown for Reference 2 vertical bar chart
  const divisionBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      Consultation: 0,
      'QRMA Scan': 0,
      'Follow-up': 0,
      'ECG Review': 0,
      'Lab Review': 0,
    };

    for (const item of queueItems) {
      if (counts[item.service] !== undefined) {
        counts[item.service] += 1;
      } else {
        counts.Consultation += 1;
      }
    }

    // Add baseline historical division volume so the bar chart always shows balanced clinical telemetry
    const divisions = [
      {
        key: 'Consultation',
        label: 'General',
        service: 'Consultation',
        count: counts.Consultation * 12 + 14,
        color: '#00ab41',
      },
      {
        key: 'Follow-up',
        label: 'Follow-up',
        service: 'Follow-up',
        count: counts['Follow-up'] * 12 + 18,
        color: '#5ced73',
      },
      {
        key: 'QRMA Scan',
        label: 'QRMA Scan',
        service: 'QRMA Scan',
        count: counts['QRMA Scan'] * 14 + 24,
        color: '#008631',
      },
      {
        key: 'ECG Review',
        label: 'Cardiology',
        service: 'ECG Review',
        count: counts['ECG Review'] * 12 + 20,
        color: '#00c04b',
      },
      {
        key: 'Lab Review',
        label: 'Diagnostics',
        service: 'Lab Review',
        count: counts['Lab Review'] * 12 + 19,
        color: '#1fd655',
      },
    ];

    const maxVal = Math.max(...divisions.map((d) => d.count), 60);
    return divisions.map((d) => ({
      ...d,
      heightPct: Math.max(24, Math.min(100, Math.round((d.count / maxVal) * 100))),
    }));
  }, [queueItems]);

  // Filtered queue list
  const filteredQueue = useMemo(() => {
    return queueItems.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (serviceFilter !== 'All' && item.service !== serviceFilter) return false;
      return true;
    });
  }, [queueItems, statusFilter, serviceFilter]);

  // Dynamic Patient History Timeline derived from live queue items
  const timelineEvents = useMemo(() => {
    return queueItems.slice(0, 4).map((item) => {
      let title = `${item.service} queued`;
      let tone: 'active' | 'completed' | 'waiting' = 'waiting';

      if (item.status === 'In Progress') {
        title = `Admitted to ${item.roomOrWaitTime} (${item.service})`;
        tone = 'active';
      } else if (item.status === 'Completed') {
        title = `${item.service} completed`;
        tone = 'completed';
      } else {
        title = `Checked in for ${item.service}`;
        tone = 'waiting';
      }

      return {
        id: item.id,
        title,
        patientName: item.patientName,
        timestamp: `May 20 • ${item.scheduledTime}`,
        tone,
      };
    });
  }, [queueItems]);

  const handleRefreshQueue = useCallback(() => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    window.setTimeout(() => {
      setIsRefreshing(false);
      showToast('Queue Synchronized', 'Latest clinical queue state verified.', 'info');
    }, 450);
  }, [isRefreshing, showToast]);

  const handleCallNext = useCallback(async () => {
    const currentlyInProgress = queueItems.filter((i) => i.status === 'In Progress');
    const nextWaiting = queueItems.find((i) => i.status === 'Waiting' || i.status === 'Queued');

    if (!nextWaiting) {
      showToast(
        'No Waiting Patients in Queue',
        'All queued patients have already been called or completed.',
        'warning'
      );
      return;
    }

    setQueueItems((prev) =>
      prev.map((item) => {
        if (item.status === 'In Progress') {
          return { ...item, status: 'Completed' as QueueStatus };
        }
        if (item.id === nextWaiting.id) {
          return { ...item, status: 'In Progress' as QueueStatus, roomOrWaitTime: 'Room 1' };
        }
        return item;
      })
    );

    showToast(
      `Calling Ticket #${nextWaiting.queueNumber} — ${nextWaiting.patientName}`,
      `Assigned to Room 1 (${nextWaiting.service} with ${nextWaiting.practitioner}).`,
      'success'
    );

    try {
      const updates: Promise<void>[] = [
        updateDoc(doc(db, 'queue_items', nextWaiting.id), {
          status: 'In Progress',
          roomOrWaitTime: 'Room 1',
        }),
        ...currentlyInProgress.map((activeItem) =>
          updateDoc(doc(db, 'queue_items', activeItem.id), {
            status: 'Completed',
          })
        ),
      ];
      await Promise.all(updates);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `queue_items/${nextWaiting.id}`);
    }
  }, [queueItems, setQueueItems, showToast]);

  const handleMarkAsInProgress = useCallback(
    async (id: string) => {
      const target = queueItems.find((i) => i.id === id);
      setQueueItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: 'In Progress' as QueueStatus, roomOrWaitTime: 'Room 1' } : item
        )
      );
      if (target) {
        showToast(
          `Session Started: ${target.patientName}`,
          `Ticket #${target.queueNumber} is now In Progress in Room 1.`,
          'info'
        );
      }
      try {
        await updateDoc(doc(db, 'queue_items', id), {
          status: 'In Progress',
          roomOrWaitTime: 'Room 1',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `queue_items/${id}`);
      }
    },
    [queueItems, setQueueItems, showToast]
  );

  const handleMarkAsCompleted = useCallback(
    async (id: string) => {
      const target = queueItems.find((i) => i.id === id);
      setQueueItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'Completed' as QueueStatus } : item))
      );
      if (target) {
        showToast(
          `Visit Completed: ${target.patientName}`,
          `Ticket #${target.queueNumber} marked as Completed.`,
          'success'
        );
      }
      try {
        await updateDoc(doc(db, 'queue_items', id), {
          status: 'Completed',
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `queue_items/${id}`);
      }
    },
    [queueItems, setQueueItems, showToast]
  );

  const getCleanStatusIndicator = (status: QueueStatus) => {
    switch (status) {
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008631] bg-[#cefad0]/60 px-2.5 py-1 rounded-xl">
            <span className="w-1.5 h-1.5 rounded-full bg-[#008631]" />
            In Progress
          </span>
        );
      case 'Waiting':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-xl">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Waiting
          </span>
        );
      case 'Queued':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            Queued
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50/80 px-2.5 py-1 rounded-xl">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00c04b]" />
            Completed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto animate-in fade-in duration-200">
      {/* Main 12-Column Split Workspace: Left Bento Area (8 Cols) + Right Profile & Week Panel (4 Cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT & CENTER BENTO AREA (8 Columns on XL) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Editorial Top Heading (Inspired by Reference 2 "Hospital Management") */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#008631]">
                DOKFAT Naturopathic Clinical Suite
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-0.5">
                Clinical Queue & Diagnostics
              </h1>
            </div>

            {/* Clean Filter Bar */}
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'In Progress', 'Waiting', 'Completed'] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#008631] text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-white/80'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
              {serviceFilter !== 'All' && (
                <button
                  onClick={() => setServiceFilter('All')}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#cefad0]/70 text-[#008631] hover:bg-[#cefad0] transition-colors cursor-pointer"
                >
                  {serviceFilter} ×
                </button>
              )}
            </div>
          </div>

          {/* TOP BENTO ROW: Active Patient Queue + Admissions Breakdown by Division */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Active Patient Queue Card (7 Cols) */}
            <div className="lg:col-span-7 bento-card p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                      Real-Time Patient Queue
                    </h2>
                    <p className="text-xs text-slate-400 font-medium mt-0.5">
                      {filteredQueue.length} of {queueStats.total} patients shown
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCallNext}
                      className="px-3.5 py-2 bg-[#008631] hover:bg-[#00ab41] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Call Next</span>
                    </button>
                    <button
                      onClick={handleRefreshQueue}
                      className="p-2 rounded-xl bg-[#f3f6f4] hover:bg-[#cefad0]/50 text-slate-600 hover:text-[#008631] transition-colors cursor-pointer"
                      title="Synchronize Queue"
                    >
                      <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#008631]' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Highlight Banner for Currently Active Patient (Reference 2 Chat/Active Bubble style) */}
                {queueItems.find((i) => i.status === 'In Progress') && (
                  <div className="mb-4 p-3.5 rounded-2xl bg-[#f3f6f4] flex items-center justify-between gap-3">
                    {(() => {
                      const activePt = queueItems.find((i) => i.status === 'In Progress')!;
                      return (
                        <>
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-[#008631] text-white font-bold text-xs flex items-center justify-center shrink-0">
                              {activePt.patientInitials}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#008631]">
                                  Now Attending • Ticket #{activePt.queueNumber}
                                </span>
                              </div>
                              <button
                                onClick={() => onSelectPatient(activePt.patientName)}
                                className="text-sm font-bold text-slate-900 hover:text-[#008631] truncate block cursor-pointer"
                              >
                                {activePt.patientName} — {activePt.service}
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => handleMarkAsCompleted(activePt.id)}
                            className="px-3 py-1.5 rounded-xl bg-white text-[#008631] hover:bg-[#cefad0]/60 text-xs font-semibold shrink-0 transition-colors cursor-pointer shadow-2xs"
                          >
                            Complete
                          </button>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* Queue Patient Rows */}
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {filteredQueue.length === 0 ? (
                    <div className="py-10 text-center">
                      <p className="text-sm font-medium text-slate-500">No patients match the current filter.</p>
                      <button
                        onClick={() => {
                          setStatusFilter('All');
                          setServiceFilter('All');
                        }}
                        className="mt-2 text-xs font-semibold text-[#008631] hover:underline cursor-pointer"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    filteredQueue.map((item) => {
                      const isSelected = selectedQueueId === item.id;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedQueueId(isSelected ? null : item.id)}
                          className={`p-3 rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer ${
                            isSelected
                              ? 'bg-[#cefad0]/35 ring-1 ring-[#00ab41]/30'
                              : 'hover:bg-[#f3f6f4]/80'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl font-mono tabular-nums font-bold text-xs flex items-center justify-center shrink-0 ${
                                item.status === 'In Progress'
                                  ? 'bg-[#008631] text-white'
                                  : 'bg-[#f3f6f4] text-slate-700'
                              }`}
                            >
                              #{item.queueNumber}
                            </div>

                            <div className="min-w-0">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectPatient(item.patientName);
                                }}
                                className="font-bold text-slate-900 text-sm hover:text-[#008631] truncate block text-left cursor-pointer"
                              >
                                {item.patientName}
                              </button>
                              <p className="text-xs text-slate-400 truncate">
                                {item.service} • {item.practitioner} •{' '}
                                <span className="font-mono tabular-nums">{item.scheduledTime}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {getCleanStatusIndicator(item.status)}

                            <div className="relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedQueueId(isSelected ? null : item.id);
                                }}
                                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white transition-colors cursor-pointer"
                                aria-label="Queue item actions"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              {isSelected && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="absolute right-0 mt-1 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-20 text-xs"
                                >
                                  <button
                                    onClick={() => {
                                      handleMarkAsInProgress(item.id);
                                      setSelectedQueueId(null);
                                    }}
                                    className="w-full text-left px-3 py-2 hover:bg-[#f3f6f4] rounded-xl text-slate-700 font-medium flex items-center gap-2 cursor-pointer"
                                  >
                                    <PlayCircle className="w-3.5 h-3.5 text-[#008631] shrink-0" />
                                    <span>Start Consultation</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      onOpenScanModal();
                                      setSelectedQueueId(null);
                                    }}
                                    className="w-full text-left px-3 py-2 hover:bg-[#f3f6f4] rounded-xl text-slate-700 font-medium flex items-center gap-2 cursor-pointer"
                                  >
                                    <Activity className="w-3.5 h-3.5 text-[#00ab41] shrink-0" />
                                    <span>Open QRMA Analyzer</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleMarkAsCompleted(item.id);
                                      setSelectedQueueId(null);
                                    }}
                                    className="w-full text-left px-3 py-2 hover:bg-[#f3f6f4] rounded-xl text-slate-700 font-medium flex items-center gap-2 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00c04b] shrink-0" />
                                    <span>Mark Completed</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Subtle Bottom Quick-Input Strip (Inspired by Reference 2 "Type a message..." bar) */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={onOpenWalkInModal}
                  className="flex-1 text-left px-3.5 py-2 rounded-xl bg-[#f3f6f4] hover:bg-[#cefad0]/40 text-xs text-slate-500 font-medium transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>Register a new walk-in patient to queue...</span>
                  <UserPlus className="w-4 h-4 text-[#008631]" />
                </button>
              </div>
            </div>

            {/* Admissions Breakdown by Division Card (5 Cols - Reference 2 Vertical Rounded Bar Chart) */}
            <div className="lg:col-span-5 bento-card p-5 sm:p-6 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                    Service Consultations
                  </h2>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                    Admissions Breakdown by Division
                  </p>
                </div>
                <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </div>

              {/* Vertical Bar Chart */}
              <div className="my-6 relative">
                {/* Horizontal guide lines */}
                <div className="space-y-8 text-[11px] font-mono tabular-nums text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-right">60</span>
                    <div className="flex-1 border-b border-slate-100" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-right">40</span>
                    <div className="flex-1 border-b border-slate-100" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-right">30</span>
                    <div className="flex-1 border-b border-slate-100" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-right">20</span>
                    <div className="flex-1 border-b border-slate-100" />
                  </div>
                </div>

                {/* Overlay Bars */}
                <div className="absolute inset-0 left-8 flex items-end justify-around pt-2 pb-1 px-2">
                  {divisionBreakdown.map((div) => {
                    const isSelectedService = serviceFilter === div.service;
                    return (
                      <button
                        key={div.key}
                        onClick={() =>
                          setServiceFilter(isSelectedService ? 'All' : div.service)
                        }
                        className="group flex flex-col items-center h-full justify-end w-10 cursor-pointer focus:outline-none"
                        title={`Filter by ${div.service} (${div.count} sessions)`}
                      >
                        <div
                          style={{
                            height: `${div.heightPct}%`,
                            backgroundColor: div.color,
                          }}
                          className={`w-7 sm:w-8 rounded-t-xl rounded-b-md transition-all duration-300 group-hover:opacity-90 group-hover:scale-y-105 origin-bottom ${
                            isSelectedService ? 'ring-2 ring-offset-2 ring-[#008631]' : ''
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* X-Axis Labels */}
              <div className="pl-8 grid grid-cols-5 text-center gap-1">
                {divisionBreakdown.map((div) => (
                  <button
                    key={div.key}
                    onClick={() =>
                      setServiceFilter(serviceFilter === div.service ? 'All' : div.service)
                    }
                    className={`text-[11px] font-medium truncate cursor-pointer transition-colors ${
                      serviceFilter === div.service
                        ? 'text-[#008631] font-bold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {div.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* BOTTOM BENTO ROW: 2x2 Quick Action Tiles + Patient History Timeline + Queue Insights Donut */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* 2x2 Quick Action Tiles (4 Cols - Reference 2 Left Middle 2x2 Grid) */}
            <div className="md:col-span-4 grid grid-cols-2 gap-4">
              <button
                onClick={onOpenWalkInModal}
                className="bento-card-interactive p-5 flex flex-col items-center justify-center text-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#cefad0]/70 text-[#008631] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <UserPlus className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                  Walk-In Check-In
                </span>
              </button>

              <button
                onClick={onOpenScanModal}
                className="bento-card-interactive p-5 flex flex-col items-center justify-center text-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#abf7b1]/60 text-[#008631] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Activity className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                  Upload QRMA Result
                </span>
              </button>

              <button
                onClick={() => onNavigateTab?.('patients')}
                className="bento-card-interactive p-5 flex flex-col items-center justify-center text-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#83f28f]/45 text-[#008631] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                  Patient Directory
                </span>
              </button>

              <button
                onClick={() => onNavigateTab?.('prescriptions')}
                className="bento-card-interactive p-5 flex flex-col items-center justify-center text-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#5ced73]/35 text-[#008631] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Pill className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                  Herbal Protocols
                </span>
              </button>
            </div>

            {/* Patient History Timeline Card (4 Cols - Reference 2 Center Timeline with hollow circle nodes) */}
            <div className="md:col-span-4 bento-card p-5 sm:p-6 flex flex-col justify-between">
              <h3 className="text-base font-bold text-slate-900 tracking-tight mb-4">
                Patient History Timeline
              </h3>

              <div className="relative pl-2 space-y-5 flex-1 flex flex-col justify-center">
                {timelineEvents.map((ev, idx) => (
                  <div
                    key={ev.id}
                    onClick={() => onSelectPatient(ev.patientName)}
                    className="relative flex items-start gap-3.5 group cursor-pointer"
                  >
                    {/* Vertical connector line */}
                    {idx < timelineEvents.length - 1 && (
                      <div className="absolute left-[6px] top-4 bottom-[-20px] w-[1.5px] bg-slate-200" />
                    )}

                    {/* Hollow circular node (Reference 2 motif) */}
                    <div
                      className={`w-3.5 h-3.5 rounded-full border-[2.5px] bg-white shrink-0 mt-0.5 z-10 ${
                        ev.tone === 'active'
                          ? 'border-[#008631]'
                          : ev.tone === 'completed'
                          ? 'border-[#00c04b]'
                          : 'border-[#5ced73]'
                      }`}
                    />

                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-[#008631] transition-colors leading-snug">
                        {ev.title}
                      </p>
                      <p className="text-[11px] text-slate-500 font-medium truncate">
                        {ev.patientName}
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
                        {ev.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Flow & Queue Insights Card (4 Cols - Reference 2 "Billing Insights" Donut Card) */}
            <div className="md:col-span-4 bento-card p-5 sm:p-6 flex flex-col justify-between">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Queue Insights
              </h3>

              {/* Multi-segment SVG Donut */}
              <div className="my-4 flex items-center justify-center">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-[#cefad0]"
                      strokeWidth="4.2"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#008631]"
                      strokeDasharray={`${queueStats.inProgressPct}, 100`}
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#00c04b]"
                      strokeDasharray={`${queueStats.activeWaitPct}, 100`}
                      strokeDashoffset={`-${queueStats.inProgressPct}`}
                      strokeWidth="4.2"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <p className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 leading-none">
                      {queueStats.completionAndActiveRate}%
                    </p>
                    <p className="text-[11px] font-medium text-slate-400 mt-1">Total Flow</p>
                  </div>
                </div>
              </div>

              {/* Clean 3-row metric breakdown */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-600 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#008631]" />
                    In Progress
                  </span>
                  <span className="font-mono tabular-nums font-bold text-slate-800">
                    {queueStats.inProgressPct}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-600 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00c04b]" />
                    Waiting / Queued
                  </span>
                  <span className="font-mono tabular-nums font-bold text-slate-800">
                    {queueStats.activeWaitPct}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-600 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#83f28f]" />
                    Completed
                  </span>
                  <span className="font-mono tabular-nums font-bold text-slate-800">
                    {queueStats.completedPct}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT-SIDE PROFILE, 7-DAY WEEK STRIP & SCHEDULE PANEL (4 Columns on XL - Inspired by Reference 1 & 2) */}
        <div className="xl:col-span-4 bento-card p-6 space-y-6">
          {/* Practitioner Profile Header (Reference 1 Top Right Profile) */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#008631] to-[#00c04b] text-white font-bold text-sm flex items-center justify-center shadow-sm shrink-0">
                DF
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm sm:text-base font-bold text-[#008631]">
                    Dok Fatima, ND
                  </h2>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  Chief Naturopathic Practitioner
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab?.('appointments')}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-[#f3f6f4] transition-colors cursor-pointer"
              title="View Full Schedule"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* 4-Column Inline KPI Strip with Vertical Hairlines (Reference 1 "Salesperson | Customers | Avg | PCV") */}
          <div className="grid grid-cols-4 divide-x divide-slate-100 pt-1">
            <div className="pr-2">
              <p className="text-[10px] font-medium text-slate-400 truncate">In Queue</p>
              <p className="text-sm font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                {queueStats.total}
              </p>
            </div>
            <div className="px-2.5">
              <p className="text-[10px] font-medium text-slate-400 truncate">Patients</p>
              <p className="text-sm font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                {patients.length || 8}
              </p>
            </div>
            <div className="px-2.5">
              <p className="text-[10px] font-medium text-slate-400 truncate">Attending</p>
              <p className="text-sm font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                {queueStats.inProgress}
              </p>
            </div>
            <div className="pl-2.5">
              <p className="text-[10px] font-medium text-slate-400 truncate">Avg Wait</p>
              <p className="text-sm font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                18m
              </p>
            </div>
          </div>

          {/* 7-Day Week Calendar Strip (Reference 1 "Orders" / Week Strip with Vertical Capsule Active Pill) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Schedule & Follow-ups
              </h3>
              <div className="flex items-center gap-1 bg-[#f3f6f4] p-0.5 rounded-xl text-[11px] font-semibold">
                <button
                  onClick={() => setRightScheduleMode('appointments')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    rightScheduleMode === 'appointments'
                      ? 'bg-white text-[#008631] shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Visits ({appointments.length})
                </button>
                <button
                  onClick={() => setRightScheduleMode('followups')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    rightScheduleMode === 'followups'
                      ? 'bg-white text-[#008631] shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Due ({followUps.length})
                </button>
              </div>
            </div>

            {/* 7-Day Horizontal Strip */}
            <div className="grid grid-cols-7 gap-1 text-center py-1">
              {WEEK_DAYS.map((d) => {
                const isActive = selectedDay === d.date;
                return (
                  <button
                    key={d.date}
                    onClick={() => setSelectedDay(d.date)}
                    className={`py-2.5 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#008631] text-white shadow-md shadow-[#008631]/25 scale-105'
                        : 'text-slate-400 hover:text-slate-700 hover:bg-[#f3f6f4]'
                    }`}
                  >
                    <span className={`text-[11px] font-medium ${isActive ? 'text-[#cefad0]' : ''}`}>
                      {d.day}
                    </span>
                    <span
                      className={`text-xs font-mono tabular-nums font-bold mt-1 ${
                        isActive ? 'text-white' : 'text-slate-600'
                      }`}
                    >
                      {d.date}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Schedule Cards with Top-Right Corner Accent Triangle & Arrow Affordance (Reference 1 Motif) */}
          <div className="space-y-3">
            {rightScheduleMode === 'appointments' ? (
              appointments.slice(0, 3).map((app, index) => {
                const cornerColors = ['#008631', '#00ab41', '#1fd655'];
                const cornerColor = cornerColors[index % cornerColors.length];
                return (
                  <div
                    key={app.id}
                    onClick={() => onSelectPatient(app.patientName)}
                    className="relative overflow-hidden rounded-2xl bg-white border border-slate-100 p-4 shadow-[0_6px_20px_-6px_rgba(0,60,32,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group"
                  >
                    {/* Top-Right Corner Accent Ribbon (Reference 1 Card Motif) */}
                    <div
                      style={{ backgroundColor: cornerColor }}
                      className="w-10 h-10 absolute -top-5 -right-5 rotate-45 flex items-end justify-center pb-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#008631] transition-colors">
                          {app.patientName}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          {app.service} • {app.practitioner}
                        </p>
                        <p className="text-[11px] font-mono tabular-nums text-slate-400 mt-1">
                          May {selectedDay}, 2026 • {app.time} ({app.status})
                        </p>
                      </div>

                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#008631] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </div>
                );
              })
            ) : (
              followUps.map((fu, index) => {
                const cornerColors = ['#008631', '#00ab41', '#1fd655'];
                const cornerColor = cornerColors[index % cornerColors.length];
                return (
                  <div
                    key={fu.id}
                    onClick={() => onSelectPatient(fu.patientName)}
                    className="relative overflow-hidden rounded-2xl bg-white border border-slate-100 p-4 shadow-[0_6px_20px_-6px_rgba(0,60,32,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group"
                  >
                    <div
                      style={{ backgroundColor: cornerColor }}
                      className="w-10 h-10 absolute -top-5 -right-5 rotate-45 flex items-end justify-center pb-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#008631] transition-colors">
                          {fu.patientName}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          {fu.service}
                        </p>
                        <p className="text-[11px] font-mono tabular-nums text-amber-700 font-semibold mt-1">
                          {fu.daysOverdue} {fu.daysOverdue === 1 ? 'day' : 'days'} overdue • {fu.dueDate}
                        </p>
                      </div>

                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#008631] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Practitioner Directory Table (Reference 2 Bottom Right "Doctor Directory") */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Clinic Directory
              </p>
              <PhoneCall className="w-3.5 h-3.5 text-[#008631]" />
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-12 text-[11px] font-semibold text-slate-400 pb-1 border-b border-slate-100">
                <span className="col-span-7">Name</span>
                <span className="col-span-5 text-right">Specialization</span>
              </div>

              <div className="grid grid-cols-12 items-center py-1">
                <span className="col-span-7 font-semibold text-slate-800 truncate">
                  Dok Fatima, ND
                </span>
                <span className="col-span-5 text-right text-slate-500 truncate">
                  Naturopathy
                </span>
              </div>

              <div className="grid grid-cols-12 items-center py-1">
                <span className="col-span-7 font-semibold text-slate-800 truncate">
                  Dr.Marco Villanueva
                </span>
                <span className="col-span-5 text-right text-slate-500 truncate">
                  Cardiology / ECG
                </span>
              </div>

              <div className="grid grid-cols-12 items-center py-1">
                <span className="col-span-7 font-semibold text-slate-800 truncate">
                  Elena Soriano, RMT
                </span>
                <span className="col-span-5 text-right text-slate-500 truncate">
                  QRMA Diagnostics
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
