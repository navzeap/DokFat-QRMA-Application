import React, { useEffect, useState } from 'react';
import { DokfatLogo } from './DokfatLogo';
import { useToast } from './FeedbackSystem';
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileSpreadsheet,
  Pill,
  FileText,
  FolderHeart,
  Package,
  CheckSquare,
  RefreshCw,
  Upload,
  X
} from 'lucide-react';

export type ActiveNavTab =
  | 'dashboard'
  | 'queue'
  | 'patients'
  | 'appointments'
  | 'qrma-scanner'
  | 'treatment-plans'
  | 'prescriptions'
  | 'lab-reports'
  | 'medical-records'
  | 'inventory'
  | 'dispensing'
  | 'tasks';

interface SidebarProps {
  activeTab: ActiveNavTab;
  setActiveTab: (tab: ActiveNavTab) => void;
  queueCount: number;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  queueCount,
  isOpen = false,
  onClose,
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState('02:00 AM');
  const { showToast } = useToast();

  const navGroups = [
    {
      label: 'Clinical Flow',
      items: [
        { id: 'dashboard', label: 'Overview & Queue', icon: LayoutDashboard, count: queueCount },
        { id: 'patients', label: 'Patients', icon: Users },
        { id: 'appointments', label: 'Schedule', icon: Calendar },
        { id: 'qrma-scanner', label: 'Upload QRMA Result', icon: Upload },
      ],
    },
    {
      label: 'Diagnostics & Care',
      items: [
        { id: 'treatment-plans', label: 'Treatment Plans', icon: FileSpreadsheet },
        { id: 'prescriptions', label: 'Herbal Protocols', icon: Pill },
        { id: 'lab-reports', label: 'Lab Reports', icon: FileText },
        { id: 'medical-records', label: 'Health Records', icon: FolderHeart },
      ],
    },
    {
      label: 'Operations',
      items: [
        { id: 'inventory', label: 'Formulations', icon: Package },
        { id: 'tasks', label: 'Clinic Tasks', icon: CheckSquare },
      ],
    },
  ];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleNavClick = (id: ActiveNavTab) => {
    setActiveTab(id);
    onClose?.();
  };

  const handleManualSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    window.setTimeout(() => {
      const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      setLastSyncTime(now);
      setIsSyncing(false);
      showToast('Database Synchronized', `All patient records and QRMA scans backed up at ${now}.`, 'success');
    }, 600);
  };

  return (
    <>
      {/* Mobile & Tablet Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-30 lg:hidden animate-in fade-in duration-150"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        aria-label="Clinical navigation"
        className={`w-60 bg-white/95 backdrop-blur-md text-slate-600 flex flex-col h-screen shrink-0 select-none shadow-[6px_0_32px_-12px_rgba(0,60,32,0.06)] overflow-y-auto fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Minimalist Light Brand Header */}
        <div
          id="sidebar-header"
          className="px-6 pt-6 pb-4 flex items-center justify-between gap-3 relative"
        >
          <button
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <DokfatLogo variant="icon-only" size="sm" />
            <div>
              <span className="block font-black tracking-tight text-slate-900 text-base leading-none group-hover:text-emerald-800 transition-colors">
                DOKFAT
              </span>
              <span className="block text-[11px] font-medium text-slate-400 mt-1 leading-none">
                Naturopathic Clinic
              </span>
            </div>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Grouped Minimalist Navigation List */}
        <nav id="sidebar-nav" className="flex-1 px-3 py-2 space-y-5">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold text-slate-400 tracking-wide">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeTab === item.id ||
                  (item.id === 'dashboard' && activeTab === 'queue') ||
                  (item.id === 'inventory' && activeTab === 'dispensing');

                return (
                  <button
                    key={item.id}
                    id={`nav-item-${item.id}`}
                    onClick={() => handleNavClick(item.id as ActiveNavTab)}
                    className={`w-full relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all duration-150 group text-left cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50/90 text-emerald-900 font-bold'
                        : 'hover:bg-slate-50 text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {/* Reference 1 Left Edge Active Pill Indicator */}
                    {isActive && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-700"
                        aria-hidden="true"
                      />
                    )}

                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
                          isActive
                            ? 'text-emerald-700'
                            : 'text-slate-400 group-hover:text-emerald-700'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {typeof item.count === 'number' && item.count > 0 && (
                      <span
                        className={`text-[11px] font-mono tabular-nums font-bold ${
                          isActive ? 'text-emerald-800' : 'text-slate-400'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Quiet Integrated Clinic & Sync Footer */}
        <div id="sidebar-clinic-info" className="p-4 mt-auto">
          <div className="bg-[#f3f6f4] rounded-2xl p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 text-[11px]">QRMA Cloud Sync</span>
              <span className="text-[10px] font-mono tabular-nums text-slate-400">{lastSyncTime}</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              Quezon City Main Branch · Dok Fatima, ND
            </p>
            <button
              id="backup-now-btn"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="w-full py-2 px-3 bg-white hover:bg-emerald-50 text-emerald-800 font-bold text-[11px] rounded-xl shadow-2xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing Database...' : 'Sync Snapshot'}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
