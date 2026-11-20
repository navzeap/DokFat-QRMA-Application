import React, { useState } from 'react';
import { Database, RefreshCw, ShieldCheck } from 'lucide-react';
import { useToast } from './FeedbackSystem';

export const FooterBar: React.FC = () => {
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [lastBackupTime, setLastBackupTime] = useState('May 20, 2026 02:00 AM');
  const { showToast } = useToast();

  const handleBackupNow = () => {
    if (isBackingUp) return;
    setIsBackingUp(true);
    window.setTimeout(() => {
      const now = new Date();
      const timeString =
        now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) +
        ' ' +
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      setLastBackupTime(timeString);
      setIsBackingUp(false);
      showToast(
        'Clinical Database Snapshot Saved',
        `Synchronized patient records and QRMA scans at ${timeString}.`,
        'success'
      );
    }, 800);
  };

  return (
    <footer
      id="app-footer-bar"
      className="h-9 sm:h-10 bg-[#062c1e] text-emerald-100/80 px-3 sm:px-6 flex items-center justify-between gap-2 text-xs border-t border-emerald-900/60 shrink-0 select-none z-10"
    >
      {/* Database Status */}
      <div className="flex items-center gap-2 min-w-0">
        <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-medium text-emerald-200/90 hidden sm:inline">QRMA Database:</span>
        <span className="font-semibold text-emerald-400 truncate">Synchronized</span>
      </div>

      {/* Backup Status & Manual Trigger */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <span className="text-emerald-300/70 text-[11px] hidden md:inline font-mono tabular-nums">
          Last Snapshot: <span className="font-semibold text-emerald-200">{lastBackupTime}</span>
        </span>
        <button
          id="backup-now-btn"
          onClick={handleBackupNow}
          disabled={isBackingUp}
          className="bg-emerald-600 hover:bg-emerald-500 text-emerald-950 font-bold text-[11px] px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 disabled:opacity-50 cursor-pointer shadow-2xs whitespace-nowrap"
        >
          <RefreshCw className={`w-3 h-3 ${isBackingUp ? 'animate-spin' : ''}`} />
          <span>{isBackingUp ? 'Syncing...' : 'Sync Snapshot'}</span>
        </button>
      </div>

      {/* App Identity */}
      <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-emerald-300/70 shrink-0">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span className="font-sans font-bold text-emerald-300">DOKFAT Health Services</span>
      </div>
    </footer>
  );
};
