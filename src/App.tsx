import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Sidebar, ActiveNavTab } from './components/Sidebar';
import { Header } from './components/Header';
import { QueueManagementView } from './components/QueueManagementView';
import { QRMAScannerView } from './components/QRMAScannerView';
import { PatientsView } from './components/PatientsView';
import { AppointmentsView } from './components/AppointmentsView';
import { InventoryView } from './components/InventoryView';
import { TreatmentPlansView } from './components/TreatmentPlansView';
import { PrescriptionsView } from './components/PrescriptionsView';
import { LabReportsView } from './components/LabReportsView';
import { MedicalRecordsView } from './components/MedicalRecordsView';
import { TasksView } from './components/TasksView';
import { WalkInModal, CommandPalette } from './components/Modals';
import { useToast } from './components/FeedbackSystem';

import {
  initialQueueItems,
  initialPatients,
  upcomingAppointments,
  followUpsDue,
  sampleNotifications
} from './data/mockData';
import { QueueItem, Patient, Appointment, FollowUpItem, ClinicNotification } from './types/qrma';
import { testConnection, db, handleFirestoreError, OperationType } from './lib/firebase';
import { collection, onSnapshot, doc, setDoc } from 'firebase/firestore';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveNavTab>('dashboard');
  const [queueItems, setQueueItems] = useState<QueueItem[]>(initialQueueItems);
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [appointments, setAppointments] = useState<Appointment[]>(upcomingAppointments);
  const [followUps] = useState<FollowUpItem[]>(followUpsDue);
  const [notifications, setNotifications] = useState<ClinicNotification[]>(sampleNotifications);
  const [selectedPatientName, setSelectedPatientName] = useState<string | null>(null);

  const [scannerConnected, setScannerConnected] = useState<boolean>(true);
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  const mainScrollRef = useRef<HTMLElement>(null);
  const { showToast } = useToast();

  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // Sync Queue Items & Patients with Firestore
  useEffect(() => {
    const unsubQueue = onSnapshot(
      collection(db, 'queue_items'),
      (snapshot) => {
        if (!snapshot.empty) {
          const itemsFromDb: QueueItem[] = snapshot.docs.map((d) => {
            const data = d.data();
            const patientName = data.patientName || 'Walk-in Patient';
            const initials =
              patientName
                .split(' ')
                .filter(Boolean)
                .map((n: string) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase() || 'PT';

            return {
              id: d.id,
              queueNumber: Number(data.queueNumber) || 1,
              patientId: data.patientId || `p-${d.id}`,
              patientName,
              patientInitials: initials,
              age: Number(data.age) || 35,
              gender: data.gender || 'Male',
              phone: data.phone || '0917 000 0000',
              scheduledTime:
                data.scheduledTime ||
                data.createdTime ||
                new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
              service: data.service || 'Consultation',
              status: data.status || 'Waiting',
              roomOrWaitTime: data.roomOrWaitTime || 'Est. wait: 15 mins',
              practitioner: data.practitioner || 'Dok Fatima',
              notes: data.notes || '',
              createdTime:
                data.createdTime ||
                new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            };
          });
          setQueueItems((prev) => {
            const dbIds = new Set(itemsFromDb.map((i) => i.id));
            const filteredPrev = prev.filter((p) => !dbIds.has(p.id));
            return [...itemsFromDb, ...filteredPrev].sort((a, b) => a.queueNumber - b.queueNumber);
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'queue_items');
      }
    );

    const unsubPatients = onSnapshot(
      collection(db, 'patients'),
      (snapshot) => {
        if (!snapshot.empty) {
          const patientsFromDb: Patient[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: data.name || 'Unknown Patient',
              code: data.patientCode || data.code || `PAT-${d.id.slice(0, 6).toUpperCase()}`,
              age: Number(data.age) || 30,
              gender: data.gender || 'Male',
              phone: data.phone || '0917 000 0000',
              email: data.email || 'patient@dokfat.ph',
              address: data.address || 'Quezon City, Philippines',
              bloodType: data.bloodType || 'O+',
              allergies: Array.isArray(data.allergies) ? data.allergies : [],
              lastVisit: data.lastVisit || 'May 20, 2026',
              qrmaScanCount: Number(data.qrmaScanCount) || 1,
              status: data.status || 'Active',
            };
          });
          setPatients((prev) => {
            const dbIds = new Set(patientsFromDb.map((p) => p.id));
            const filteredPrev = prev.filter((p) => !dbIds.has(p.id));
            return [...patientsFromDb, ...filteredPrev];
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'patients');
      }
    );

    return () => {
      unsubQueue();
      unsubPatients();
    };
  }, []);

  // Global Ctrl + K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const nextQueueNumber = useMemo(() => {
    if (queueItems.length === 0) return 1;
    return Math.max(...queueItems.map((i) => i.queueNumber || 0)) + 1;
  }, [queueItems]);

  const handleAddWalkIn = useCallback(
    async (newItem: QueueItem) => {
      setQueueItems((prev) => [newItem, ...prev]);

      let targetPatientRecord: Patient | null = null;
      setPatients((prev) => {
        const exists = prev.some(
          (p) => p.name.trim().toLowerCase() === newItem.patientName.trim().toLowerCase()
        );
        if (exists) return prev;

        const nextCodeNum = String(prev.length + 1).padStart(3, '0');
        const created: Patient = {
          id: newItem.patientId,
          name: newItem.patientName,
          code: `PAT-2026-${nextCodeNum}`,
          age: newItem.age,
          gender: newItem.gender,
          phone: newItem.phone,
          email: `${newItem.patientName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@dokfat.ph`,
          address: 'Quezon City, Philippines',
          bloodType: 'O+',
          allergies: [],
          lastVisit: 'May 20, 2026',
          qrmaScanCount: 1,
          status: 'Active',
        };
        targetPatientRecord = created;
        return [created, ...prev];
      });

      showToast(
        `Ticket #${newItem.queueNumber} Issued`,
        `${newItem.patientName} added to Today's Queue (${newItem.service}).`,
        'success'
      );

      try {
        await setDoc(doc(db, 'queue_items', newItem.id), {
          patientName: newItem.patientName.slice(0, 100),
          queueNumber: newItem.queueNumber,
          patientId: newItem.patientId,
          age: newItem.age,
          gender: newItem.gender,
          phone: newItem.phone,
          scheduledTime: newItem.scheduledTime,
          service: newItem.service,
          status: newItem.status,
          roomOrWaitTime: newItem.roomOrWaitTime,
          practitioner: newItem.practitioner,
          notes: newItem.notes || '',
          createdTime: newItem.createdTime,
        });

        if (targetPatientRecord) {
          const rec = targetPatientRecord as Patient;
          await setDoc(doc(db, 'patients', rec.id), {
            name: rec.name.slice(0, 100),
            patientCode: rec.code,
            code: rec.code,
            age: rec.age,
            gender: rec.gender,
            phone: rec.phone,
            email: rec.email,
            address: rec.address,
            bloodType: rec.bloodType,
            allergies: rec.allergies,
            lastVisit: rec.lastVisit,
            qrmaScanCount: rec.qrmaScanCount,
            status: rec.status,
            notes: 'Registered via Walk-in',
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'queue_items');
      }
    },
    [showToast]
  );

  const handleSelectPatient = useCallback((patientName: string) => {
    setSelectedPatientName(patientName);
    setActiveTab('patients');
    setIsSidebarOpen(false);
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('Notifications Cleared', 'All clinic alerts marked as read.', 'info');
  }, [showToast]);

  const handleOpenWalkInModal = useCallback(() => {
    setIsWalkInModalOpen(true);
  }, []);

  const handleOpenScanModal = useCallback(() => {
    setActiveTab('qrma-scanner');
    setIsSidebarOpen(false);
  }, []);

  const handleNavigateTab = useCallback((tab: ActiveNavTab) => {
    setActiveTab(tab);
    setIsSidebarOpen(false);
  }, []);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
      case 'queue':
        return (
          <QueueManagementView
            queueItems={queueItems}
            setQueueItems={setQueueItems}
            appointments={appointments}
            followUps={followUps}
            patients={patients}
            onOpenWalkInModal={handleOpenWalkInModal}
            onOpenScanModal={handleOpenScanModal}
            onSelectPatient={handleSelectPatient}
            onNavigateTab={handleNavigateTab}
          />
        );

      case 'appointments':
        return (
          <AppointmentsView
            appointments={appointments}
            setAppointments={setAppointments}
            onOpenWalkInModal={handleOpenWalkInModal}
            onSelectPatient={handleSelectPatient}
          />
        );

      case 'qrma-scanner':
        return (
          <QRMAScannerView
            scannerConnected={scannerConnected}
            onSelectPatient={handleSelectPatient}
          />
        );

      case 'patients':
        return (
          <PatientsView
            patients={patients}
            selectedPatientName={selectedPatientName}
            onSelectPatient={handleSelectPatient}
            onOpenWalkInModal={handleOpenWalkInModal}
          />
        );

      case 'treatment-plans':
        return (
          <TreatmentPlansView
            patients={patients}
            onSelectPatient={handleSelectPatient}
          />
        );

      case 'prescriptions':
        return (
          <PrescriptionsView
            patients={patients}
            onSelectPatient={handleSelectPatient}
          />
        );

      case 'lab-reports':
        return (
          <LabReportsView
            patients={patients}
            onSelectPatient={handleSelectPatient}
          />
        );

      case 'medical-records':
        return (
          <MedicalRecordsView
            patients={patients}
            onSelectPatient={handleSelectPatient}
          />
        );

      case 'inventory':
      case 'dispensing':
        return <InventoryView />;

      case 'tasks':
        return <TasksView />;

      default:
        return (
          <QueueManagementView
            queueItems={queueItems}
            setQueueItems={setQueueItems}
            appointments={appointments}
            followUps={followUps}
            patients={patients}
            onOpenWalkInModal={handleOpenWalkInModal}
            onOpenScanModal={handleOpenScanModal}
            onSelectPatient={handleSelectPatient}
            onNavigateTab={handleNavigateTab}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#f3f6f4] text-slate-800 font-sans antialiased overflow-hidden">
      {/* Minimalist Light Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        queueCount={queueItems.length}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Right Workspace Canvas */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        <Header
          activeTab={activeTab}
          onSelectTab={handleNavigateTab}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          scannerConnected={scannerConnected}
          setScannerConnected={setScannerConnected}
          notifications={notifications}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onOpenNotifications={() => setActiveTab('dashboard')}
          onOpenWalkInModal={handleOpenWalkInModal}
          onOpenScanModal={handleOpenScanModal}
          onOpenMobileMenu={() => setIsSidebarOpen(true)}
        />

        <main ref={mainScrollRef} className="flex-1 overflow-y-auto pb-10">
          {renderActiveView()}
        </main>
      </div>

      {/* Global Modals */}
      <WalkInModal
        isOpen={isWalkInModalOpen}
        onClose={() => setIsWalkInModalOpen(false)}
        onAddWalkIn={handleAddWalkIn}
        nextQueueNumber={nextQueueNumber}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        patients={patients}
        onSelectPatient={handleSelectPatient}
        onNavigateTab={(tab) => setActiveTab(tab as ActiveNavTab)}
        onOpenWalkIn={handleOpenWalkInModal}
      />
    </div>
  );
}
