export type QueueStatus = 'In Progress' | 'Waiting' | 'Queued' | 'Completed' | 'Not Queued';

export type ServiceType = 'Consultation' | 'Follow-up' | 'QRMA Scan' | 'ECG Review' | 'Lab Review' | 'Therapy';

export interface QueueItem {
  id: string;
  queueNumber: number;
  patientId: string;
  patientName: string;
  patientInitials: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  scheduledTime: string;
  service: ServiceType;
  status: QueueStatus;
  roomOrWaitTime: string;
  practitioner: string;
  notes?: string;
  createdTime: string;
}

export interface Patient {
  id: string;
  name: string;
  code: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email: string;
  address: string;
  bloodType: string;
  allergies: string[];
  lastVisit: string;
  qrmaScanCount: number;
  status: 'Active' | 'Inactive' | 'VIP';
}

export interface Appointment {
  id: string;
  time: string;
  patientName: string;
  service: ServiceType;
  practitioner: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
  date: string;
}

export interface FollowUpItem {
  id: string;
  patientName: string;
  service: string;
  dueDate: string;
  daysOverdue: number;
  phone: string;
}

export interface HealthParameter {
  name: string;
  value: number;
  normalRange: string;
  unit: string;
  status: 'Normal' | 'Mild' | 'Moderate' | 'Severe';
  description: string;
}

export interface SystemScanGroup {
  category: string;
  parameters: HealthParameter[];
}

export interface QRMAScanResult {
  id: string;
  patientId: string;
  patientName: string;
  scanDate: string;
  practitioner: string;
  overallScore: number;
  systemScores: {
    cardiovascular: number;
    gastrointestinal: number;
    liver: number;
    kidney: number;
    lung: number;
    brainNerve: number;
    boneDensity: number;
    bloodSugar: number;
    traceElements: number;
    immuneSystem: number;
  };
  keyFindings: string[];
  recommendedSupplements: string[];
  groups: SystemScanGroup[];
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Supplements' | 'Detox Herbal' | 'Vitamins' | 'Minerals' | 'Medical Supplies';
  stock: number;
  unit: string;
  price: number;
  reorderLevel: number;
}

export interface Task {
  id: string;
  title: string;
  assignedTo: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed';
  dueDate: string;
}

export interface ClinicNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  type: 'queue' | 'scan' | 'appointment' | 'system';
}
