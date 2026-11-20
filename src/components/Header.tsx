import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Activity, ShieldCheck, UserCheck, Stethoscope, Menu, UserPlus, Check } from 'lucide-react';
import { ClinicNotification } from '../types/qrma';
import { ActiveNavTab } from './Sidebar';

interface HeaderProps {
  activeTab: ActiveNavTab;
  onSelectTab: (tab: ActiveNavTab) => void;
  onOpenCommandPalette: () => void;
  scannerConnected: boolean;
  setScannerConnected: (connected: boolean) => void;
  notifications: ClinicNotification[];
  onMarkAllRead?: () => void;
  onOpenNotifications: () => void;
  onOpenWalkInModal: () => void;
  onOpenScanModal: () => void;
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenCommandPalette,
  notifications,
  onMarkAllRead,
  onOpenNotifications,
  onOpenWalkInModal,
  onOpenScanModal,
  onOpenMobileMenu,
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotificationPopover, setShowNotificationPopover] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotificationPopover(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowNotificationPopover(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const topTabs: { id: ActiveNavTab; label: string }[] = [
    { id: 'dashboard', label: 'Home' },
    { id: 'patients', label: 'Patients' },
    { id: 'qrma-scanner', label: 'Upload QRMA Result' },
    { id: 'prescriptions', label: 'Protocols' },
    { id: 'inventory', label: 'Catalogue' },
  ];

  return (
    <header
      id="app-header"
      className="h-16 bg-[#f3f6f4]/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20 shrink-0"
    >
      {/* Left: Mobile Drawer Trigger + Reference 1 Style Underline Tabs */}
      <div className="flex items-center gap-4 sm:gap-8 min-w-0">
        {onOpenMobileMenu && (
          <button
            id="mobile-menu-trigger"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-2xl bg-white text-slate-700 hover:bg-emerald-50 shadow-2xs transition-colors cursor-pointer shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* Reference 1 Horizontal Top Links with Short Bottom Active Underline */}
        <nav className="hidden md:flex items-center gap-7 text-sm">
          {topTabs.map((tab) => {
            const isActive =
              activeTab === tab.id ||
              (tab.id === 'dashboard' && activeTab === 'queue');
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'font-bold text-slate-900'
                    : 'font-medium text-slate-400 hover:text-slate-700'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span
                    className="absolute left-0 bottom-0 w-5 h-0.5 rounded-full bg-emerald-700"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Brand Title */}
        <span className="md:hidden font-black text-slate-900 text-base tracking-tight truncate">
          DOKFAT Clinical Management
        </span>
      </div>

      {/* Right: Clean Search Trigger + Action Button + Profile/Notifications */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <button
          id="global-search-trigger"
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2.5 px-3.5 py-2 bg-white hover:bg-emerald-50/40 rounded-2xl text-slate-400 hover:text-slate-700 text-xs transition-all cursor-pointer shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
        >
          <Search className="w-4 h-4 text-emerald-700 shrink-0" />
          <span className="hidden sm:inline truncate max-w-[180px] lg:max-w-[220px]">
            Search patients, scans...
          </span>
          <kbd className="hidden lg:inline-flex items-center text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md">
            Ctrl K
          </kbd>
        </button>

        <button
          onClick={onOpenWalkInModal}
          className="p-2 sm:px-3.5 sm:py-2 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(0,134,49,0.22)] transition-all cursor-pointer whitespace-nowrap shrink-0"
          title="Register Walk-in Patient"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Walk-In</span>
        </button>

        {/* Notifications Icon Button with Popover */}
        <div className="relative" ref={notificationRef}>
          <button
            id="notification-bell-btn"
            onClick={() => {
              setShowNotificationPopover((prev) => !prev);
              setShowProfileMenu(false);
            }}
            className="p-2.5 rounded-2xl bg-white text-slate-600 hover:text-emerald-800 shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition-colors relative cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-600 text-white font-bold font-mono tabular-nums text-[10px] rounded-full flex items-center justify-center ring-2 ring-[#f3f6f4]">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotificationPopover && (
            <div
              id="notifications-popover"
              className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto mt-2 sm:w-80 bg-white rounded-3xl shadow-2xl p-4 z-30 animate-in fade-in duration-150"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <h4 className="font-bold text-slate-900 text-sm">Clinic Activity</h4>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && onMarkAllRead && (
                    <button
                      onClick={onMarkAllRead}
                      className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3 h-3" /> Mark read
                    </button>
                  )}
                  <span className="text-xs font-mono tabular-nums font-semibold text-slate-400">
                    {unreadCount} new
                  </span>
                </div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3 rounded-2xl text-xs transition-colors ${
                      item.unread ? 'bg-emerald-50/60' : 'bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-slate-800 gap-2">
                      <span className="truncate">{item.title}</span>
                      <span className="text-[10px] font-mono tabular-nums font-normal text-slate-400 shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-slate-500 mt-1 text-[11px] leading-relaxed">{item.message}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setShowNotificationPopover(false);
                  onOpenNotifications();
                }}
                className="w-full mt-3 pt-2.5 text-center text-xs font-bold text-emerald-800 hover:text-emerald-900 border-t border-slate-100 block cursor-pointer"
              >
                Return to Overview →
              </button>
            </div>
          )}
        </div>

        {/* Doctor User Profile Trigger */}
        <div className="relative" ref={profileRef}>
          <button
            id="user-profile-menu-btn"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotificationPopover(false);
            }}
            className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-2xl bg-white hover:bg-emerald-50/40 shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-800 text-white font-bold text-xs flex items-center justify-center shrink-0">
              DF
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-900 leading-tight whitespace-nowrap">Dok Fatima</p>
              <p className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Chief Practitioner</p>
            </div>
          </button>

          {showProfileMenu && (
            <div
              id="profile-dropdown-menu"
              className="absolute right-0 mt-2 w-60 bg-white rounded-3xl shadow-2xl p-3 z-30 animate-in fade-in duration-100"
            >
              <div className="p-2.5 border-b border-slate-100">
                <p className="font-bold text-xs text-slate-900">Dok Fatima R. Santos, ND</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Integrative Medicine & QRMA</p>
                <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 mt-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>License Verified</span>
                </div>
              </div>

              <div className="pt-1.5 space-y-0.5">
                <button
                  onClick={() => setShowProfileMenu(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                  <span>Chief Naturopathic Practitioner</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onOpenWalkInModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Register Walk-in Patient</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onOpenScanModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 font-medium text-left cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Import QRMA Report</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
