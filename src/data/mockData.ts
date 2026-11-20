import { QueueItem, Patient, Appointment, FollowUpItem, QRMAScanResult, InventoryItem, Task, ClinicNotification } from '../types/qrma';

export const initialQueueItems: QueueItem[] = [
  {
    id: 'q-1',
    queueNumber: 1,
    patientId: 'p-101',
    patientName: 'Juan Dela Cruz',
    patientInitials: 'JD',
    age: 45,
    gender: 'Male',
    phone: '0921 123 4567',
    scheduledTime: '08:30 AM',
    service: 'Follow-up',
    status: 'In Progress',
    roomOrWaitTime: 'Room 1',
    practitioner: 'Dok Fatima',
    notes: 'Post-QRMA scan follow up for liver detoxification regimen.',
    createdTime: '08:15 AM'
  },
  {
    id: 'q-2',
    queueNumber: 2,
    patientId: 'p-102',
    patientName: 'Maria Santos',
    patientInitials: 'MS',
    age: 38,
    gender: 'Female',
    phone: '0918 987 6543',
    scheduledTime: '09:15 AM',
    service: 'Consultation',
    status: 'Waiting',
    roomOrWaitTime: 'Est. wait: 15 mins',
    practitioner: 'Dok Fatima',
    notes: 'Complaining of chronic fatigue and joint acidity.',
    createdTime: '09:00 AM'
  },
  {
    id: 'q-3',
    queueNumber: 3,
    patientId: 'p-103',
    patientName: 'Pedro Reyes',
    patientInitials: 'PR',
    age: 52,
    gender: 'Male',
    phone: '0927 456 7890',
    scheduledTime: '10:00 AM',
    service: 'ECG Review',
    status: 'Waiting',
    roomOrWaitTime: 'Est. wait: 30 mins',
    practitioner: 'Dok Fatima',
    notes: 'Review cardio-vascular resonance index.',
    createdTime: '09:40 AM'
  },
  {
    id: 'q-4',
    queueNumber: 4,
    patientId: 'p-104',
    patientName: 'Ana Garcia',
    patientInitials: 'AG',
    age: 29,
    gender: 'Female',
    phone: '0933 222 1111',
    scheduledTime: '10:45 AM',
    service: 'Consultation',
    status: 'Waiting',
    roomOrWaitTime: 'Est. wait: 45 mins',
    practitioner: 'Dok Fatima',
    createdTime: '10:20 AM'
  },
  {
    id: 'q-5',
    queueNumber: 5,
    patientId: 'p-105',
    patientName: 'Liza Bautista',
    patientInitials: 'LB',
    age: 41,
    gender: 'Female',
    phone: '0916 555 8899',
    scheduledTime: '01:00 PM',
    service: 'Follow-up',
    status: 'Queued',
    roomOrWaitTime: 'Est. time: 1:15 PM',
    practitioner: 'Dok Fatima',
    createdTime: '11:00 AM'
  },
  {
    id: 'q-6',
    queueNumber: 6,
    patientId: 'p-106',
    patientName: 'Ramon Villanueva',
    patientInitials: 'RV',
    age: 60,
    gender: 'Male',
    phone: '0921 777 3333',
    scheduledTime: '01:30 PM',
    service: 'Consultation',
    status: 'Queued',
    roomOrWaitTime: 'Est. time: 1:45 PM',
    practitioner: 'Dok Fatima',
    createdTime: '11:20 AM'
  },
  {
    id: 'q-7',
    queueNumber: 7,
    patientId: 'p-107',
    patientName: 'Gloria Mendoza',
    patientInitials: 'GM',
    age: 34,
    gender: 'Female',
    phone: '0932 444 6666',
    scheduledTime: '02:00 PM',
    service: 'Lab Review',
    status: 'Queued',
    roomOrWaitTime: 'Est. time: 2:15 PM',
    practitioner: 'Dok Fatima',
    createdTime: '11:45 AM'
  }
];

export const initialPatients: Patient[] = [
  {
    id: 'p-101',
    name: 'Juan Dela Cruz',
    code: 'PAT-2026-001',
    age: 45,
    gender: 'Male',
    phone: '0921 123 4567',
    email: 'juan.delacruz@example.ph',
    address: '124 Katipunan Ave, Quezon City',
    bloodType: 'O+',
    allergies: ['Penicillin', 'Dust Mites'],
    lastVisit: 'May 10, 2026',
    qrmaScanCount: 4,
    status: 'VIP'
  },
  {
    id: 'p-102',
    name: 'Maria Santos',
    code: 'PAT-2026-002',
    age: 38,
    gender: 'Female',
    phone: '0918 987 6543',
    email: 'maria.santos@example.ph',
    address: '45 Ayala Boulevard, Makati City',
    bloodType: 'A+',
    allergies: ['Shellfish'],
    lastVisit: 'Apr 28, 2026',
    qrmaScanCount: 2,
    status: 'Active'
  },
  {
    id: 'p-103',
    name: 'Pedro Reyes',
    code: 'PAT-2026-003',
    age: 52,
    gender: 'Male',
    phone: '0927 456 7890',
    email: 'pedro.reyes@example.ph',
    address: '88 Commonwealth Ave, Quezon City',
    bloodType: 'B+',
    allergies: [],
    lastVisit: 'May 02, 2026',
    qrmaScanCount: 5,
    status: 'Active'
  },
  {
    id: 'p-104',
    name: 'Ana Garcia',
    code: 'PAT-2026-004',
    age: 29,
    gender: 'Female',
    phone: '0933 222 1111',
    email: 'ana.garcia@example.ph',
    address: '12 Ortigas Center, Pasig City',
    bloodType: 'O-',
    allergies: ['Peanuts'],
    lastVisit: 'May 17, 2026',
    qrmaScanCount: 1,
    status: 'Active'
  },
  {
    id: 'p-105',
    name: 'Liza Bautista',
    code: 'PAT-2026-005',
    age: 41,
    gender: 'Female',
    phone: '0916 555 8899',
    email: 'liza.bautista@example.ph',
    address: '77 Session Rd, Baguio Branch',
    bloodType: 'AB+',
    allergies: ['Latex'],
    lastVisit: 'Mar 15, 2026',
    qrmaScanCount: 3,
    status: 'Active'
  },
  {
    id: 'p-106',
    name: 'Ramon Villanueva',
    code: 'PAT-2026-006',
    age: 60,
    gender: 'Male',
    phone: '0921 777 3333',
    email: 'ramon.v@example.ph',
    address: '303 Taft Ave, Manila',
    bloodType: 'A-',
    allergies: [],
    lastVisit: 'May 19, 2026',
    qrmaScanCount: 6,
    status: 'VIP'
  },
  {
    id: 'p-107',
    name: 'Gloria Mendoza',
    code: 'PAT-2026-007',
    age: 34,
    gender: 'Female',
    phone: '0932 444 6666',
    email: 'gloria.mendoza@example.ph',
    address: '19 E. Rodriguez Sr. Ave, Quezon City',
    bloodType: 'O+',
    allergies: ['Sulfa drugs'],
    lastVisit: 'Apr 11, 2026',
    qrmaScanCount: 2,
    status: 'Active'
  }
];

export const upcomingAppointments: Appointment[] = [
  {
    id: 'app-1',
    time: '02:00 PM',
    patientName: 'Michael Lim',
    service: 'Consultation',
    practitioner: 'Dr. Maria Santos',
    status: 'Confirmed',
    date: 'May 20, 2026'
  },
  {
    id: 'app-2',
    time: '02:30 PM',
    patientName: 'Carla Domingo',
    service: 'Follow-up',
    practitioner: 'Dr. Maria Santos',
    status: 'Confirmed',
    date: 'May 20, 2026'
  },
  {
    id: 'app-3',
    time: '03:00 PM',
    patientName: 'Eduardo Cruz',
    service: 'QRMA Scan',
    practitioner: 'Dr. Juan Dela Cruz',
    status: 'Confirmed',
    date: 'May 20, 2026'
  },
  {
    id: 'app-4',
    time: '03:30 PM',
    patientName: 'Sofia Ramirez',
    service: 'ECG Review',
    practitioner: 'Dr. Juan Dela Cruz',
    status: 'Pending',
    date: 'May 20, 2026'
  },
  {
    id: 'app-5',
    time: '04:00 PM',
    patientName: 'Dante Villanueva',
    service: 'Consultation',
    practitioner: 'Dr. Maria Santos',
    status: 'Confirmed',
    date: 'May 20, 2026'
  }
];

export const followUpsDue: FollowUpItem[] = [
  {
    id: 'fu-1',
    patientName: 'Ana Garcia',
    service: 'Follow-up was due on May 17, 2026',
    dueDate: 'May 17, 2026',
    daysOverdue: 3,
    phone: '0933 222 1111'
  },
  {
    id: 'fu-2',
    patientName: 'Pedro Reyes',
    service: 'Follow-up was due on May 18, 2026',
    dueDate: 'May 18, 2026',
    daysOverdue: 2,
    phone: '0927 456 7890'
  },
  {
    id: 'fu-3',
    patientName: 'Maria Santos',
    service: 'Follow-up was due on May 19, 2026',
    dueDate: 'May 19, 2026',
    daysOverdue: 1,
    phone: '0918 987 6543'
  },
  {
    id: 'fu-4',
    patientName: 'Ramon Villanueva',
    service: 'Follow-up was due on May 19, 2026',
    dueDate: 'May 19, 2026',
    daysOverdue: 1,
    phone: '0921 777 3333'
  }
];

export const sampleQRMAScan: QRMAScanResult = {
  id: 'scan-8891',
  patientId: 'p-101',
  patientName: 'Juan Dela Cruz',
  scanDate: 'May 20, 2026 08:45 AM',
  practitioner: 'Dok Fatima',
  overallScore: 82,
  systemScores: {
    cardiovascular: 78,
    gastrointestinal: 85,
    liver: 68,
    kidney: 88,
    lung: 92,
    brainNerve: 75,
    boneDensity: 82,
    bloodSugar: 90,
    traceElements: 71,
    immuneSystem: 84
  },
  keyFindings: [
    'Mild microvascular resistance noted in coronary circulation.',
    'Slight fatty accumulation trend in hepatic resonance profile (Liver Fat Content slightly elevated).',
    'Sub-optimal Magnesium and Zinc trace element balance.',
    'Mild autonomic nervous system fatigue score.'
  ],
  recommendedSupplements: [
    'Milk Thistle Extract (Silymarin 250mg)',
    'Coenzyme Q10 (100mg Daily)',
    'Ionic Magnesium Liquid Drop (500mg)',
    'Organic Wheatgrass Alkalizing Complex'
  ],
  groups: [
    {
      category: 'Cardiovascular & Cerebrovascular',
      parameters: [
        { name: 'Blood Viscosity', value: 65.4, normalRange: '48.2 - 62.1', unit: 'mPa.s', status: 'Mild', description: 'Resistance to flow in central micro-vessels' },
        { name: 'Cholesterol Crystal', value: 2.1, normalRange: '1.5 - 2.8', unit: 'mmol/L', status: 'Normal', description: 'Lipid crystal accumulation index' },
        { name: 'Blood Fat (TG)', value: 1.8, normalRange: '0.4 - 1.7', unit: 'mmol/L', status: 'Mild', description: 'Circulating serum triglycerides' },
        { name: 'Vascular Resistance', value: 1.4, normalRange: '0.8 - 1.2', unit: 'kPa', status: 'Moderate', description: 'Peripheral arterial elasticity' },
        { name: 'Vascular Elasticity', value: 1.1, normalRange: '1.2 - 1.9', unit: 'm/s', status: 'Mild', description: 'Compliance of major arterial walls' },
        { name: 'Myocardial Blood Demand', value: 0.18, normalRange: '0.11 - 0.22', unit: 'mL/min', status: 'Normal', description: 'Coronary perfusion score' }
      ]
    },
    {
      category: 'Gastrointestinal Function',
      parameters: [
        { name: 'Pepsin Secretion Index', value: 3.2, normalRange: '3.0 - 4.5', unit: 'U/mL', status: 'Normal', description: 'Stomach acid digestive enzyme output' },
        { name: 'Gastric Absorption Function', value: 2.8, normalRange: '2.5 - 3.8', unit: 'Score', status: 'Normal', description: 'Efficiency of gastric lining' },
        { name: 'Small Intestine Absorption', value: 2.1, normalRange: '2.4 - 3.6', unit: 'Score', status: 'Mild', description: 'Duodenal and jejunal nutrient pickup' },
        { name: 'Large Intestine Peristalsis', value: 1.9, normalRange: '2.0 - 3.5', unit: 'Score', status: 'Mild', description: 'Colon motility index' }
      ]
    },
    {
      category: 'Liver & Gallbladder',
      parameters: [
        { name: 'Protein Metabolism', value: 120.5, normalRange: '110.0 - 180.0', unit: 'g/L', status: 'Normal', description: 'Hepatic albumin synthesis rate' },
        { name: 'Energy Production Function', value: 68.2, normalRange: '75.0 - 92.0', unit: '%', status: 'Mild', description: 'Mitochondrial hepatic respiration' },
        { name: 'Detoxification Function', value: 55.4, normalRange: '65.0 - 88.0', unit: '%', status: 'Moderate', description: 'Phase I and II liver detox speed' },
        { name: 'Liver Fat Content', value: 2.4, normalRange: '0.2 - 1.5', unit: '%', status: 'Moderate', description: 'Intrahepatic lipid storage marker' }
      ]
    },
    {
      category: 'Trace Elements & Vitamins',
      parameters: [
        { name: 'Calcium (Ca)', value: 1.331, normalRange: '1.219 - 3.021', unit: 'mg/L', status: 'Normal', description: 'Essential mineral for bone strength and nerve signalling' },
        { name: 'Iron (Fe)', value: 0.748, normalRange: '1.151 - 1.847', unit: 'mg/L', status: 'Mild', description: 'Hemoglobin oxygen transport co-factor' },
        { name: 'Zinc (Zn)', value: 1.283, normalRange: '1.143 - 1.989', unit: 'mg/L', status: 'Normal', description: 'Enzymatic immune and tissue repair trace mineral' },
        { name: 'Selenium (Se)', value: 0.727, normalRange: '0.847 - 2.045', unit: 'mg/L', status: 'Mild', description: 'Antioxidant and thyroid enzyme activator' },
        { name: 'Phosphorus (P)', value: 1.390, normalRange: '1.195 - 2.134', unit: 'mg/L', status: 'Normal', description: 'Cellular ATP energy and bone matrix mineral' },
        { name: 'Potassium (K)', value: 0.641, normalRange: '0.689 - 0.987', unit: 'mg/L', status: 'Mild', description: 'Intracellular electrolyte and cardiac muscle index' },
        { name: 'Magnesium (Mg)', value: 0.530, normalRange: '0.568 - 0.992', unit: 'mg/L', status: 'Mild', description: 'Neuromuscular cellular relaxation mineral' },
        { name: 'Copper (Cu)', value: 0.185, normalRange: '0.474 - 0.749', unit: 'mg/L', status: 'Moderate', description: 'Connective tissue and iron utilization cofactor' },
        { name: 'Cobalt (Co)', value: 4.477, normalRange: '2.326 - 5.531', unit: 'mg/L', status: 'Normal', description: 'Vitamin B12 core cobalamin structure' },
        { name: 'Manganese (Mn)', value: 0.530, normalRange: '0.497 - 0.879', unit: 'mg/L', status: 'Normal', description: 'Mitochondrial SOD enzyme antioxidant element' },
        { name: 'Iodine (I)', value: 1.972, normalRange: '1.421 - 5.490', unit: 'mg/L', status: 'Normal', description: 'Thyroid hormone T3/T4 synthesis mineral' },
        { name: 'Fluorine (F)', value: 3.784, normalRange: '1.954 - 4.543', unit: 'mg/L', status: 'Normal', description: 'Enamel matrix and bone density trace element' },
        { name: 'Molybdenum (Mo)', value: 1.288, normalRange: '0.938 - 1.712', unit: 'mg/L', status: 'Normal', description: 'Sulfite oxidase and detox enzyme cofactor' },
        { name: 'Vanadium (V)', value: 2.912, normalRange: '1.019 - 3.721', unit: 'mg/L', status: 'Normal', description: 'Insulin mimetic cellular glucose transport' },
        { name: 'Tin (Sn)', value: 7.504, normalRange: '1.023 - 7.627', unit: 'mg/L', status: 'Normal', description: 'Growth and cellular protein synthesis cofactor' },
        { name: 'Silicon (Si)', value: 1.536, normalRange: '1.425 - 5.872', unit: 'mg/L', status: 'Normal', description: 'Collagen synthesis and arterial flexibility' },
        { name: 'Strontium (Sr)', value: 5.506, normalRange: '1.142 - 5.862', unit: 'mg/L', status: 'Normal', description: 'Osteoblast stimulation and bone remineralization' },
        { name: 'Boron (B)', value: 1.118, normalRange: '1.124 - 3.453', unit: 'mg/L', status: 'Mild', description: 'Hormone balance and calcium metabolism cofactor' }
      ]
    },
    {
      category: 'Kidney & Renal Function',
      parameters: [
        { name: 'Uric Acid Index', value: 3.8, normalRange: '2.5 - 4.2', unit: 'mmol/L', status: 'Normal', description: 'Purine breakdown end product' },
        { name: 'Blood Urea Nitrogen (BUN)', value: 8.9, normalRange: '5.1 - 7.9', unit: 'mmol/L', status: 'Mild', description: 'Glomerular nitrogen filtration level' },
        { name: 'Urinary Protein Index', value: 2.1, normalRange: '1.2 - 2.4', unit: 'mg/dL', status: 'Normal', description: 'Renal tubule protein permeability' }
      ]
    },
    {
      category: 'Bone Mineral Density',
      parameters: [
        { name: 'Osteoclast Coefficient', value: 0.88, normalRange: '0.45 - 0.72', unit: 'Index', status: 'Mild', description: 'Bone resorption breakdown activity' },
        { name: 'Calcium Loss Amount', value: 0.42, normalRange: '0.12 - 0.35', unit: 'g', status: 'Mild', description: 'Urinary and fecal mineral leaching' },
        { name: 'Bone Hyperplasia Degree', value: 1.12, normalRange: '0.95 - 1.85', unit: 'Index', status: 'Normal', description: 'Osteophyte formation risk' }
      ]
    }
  ]
};

export const sampleQRMAScansHistory: QRMAScanResult[] = [
  sampleQRMAScan,
  {
    id: 'scan-8892',
    patientId: 'p-102',
    patientName: 'Maria Santos',
    scanDate: 'May 19, 2026 02:15 PM',
    practitioner: 'Dok Fatima',
    overallScore: 89,
    systemScores: {
      cardiovascular: 85,
      gastrointestinal: 90,
      liver: 82,
      kidney: 91,
      lung: 94,
      brainNerve: 88,
      boneDensity: 84,
      bloodSugar: 92,
      traceElements: 86,
      immuneSystem: 89
    },
    keyFindings: [
      'Trace Mineral balance optimal with slight Vitamin D3 deficit.',
      'Gastrointestinal absorption index performing at peak efficiency.',
      'Mild postural muscle tension frequency detected.'
    ],
    recommendedSupplements: [
      'Vitamin D3 + K2 Liposomal Drops (2000 IU)',
      'Organic Chlorella Powder (3g daily)'
    ],
    groups: sampleQRMAScan.groups
  },
  {
    id: 'scan-8893',
    patientId: 'p-103',
    patientName: 'Jose Rizal',
    scanDate: 'May 18, 2026 11:30 AM',
    practitioner: 'Dok Fatima',
    overallScore: 76,
    systemScores: {
      cardiovascular: 72,
      gastrointestinal: 75,
      liver: 64,
      kidney: 78,
      lung: 80,
      brainNerve: 70,
      boneDensity: 74,
      bloodSugar: 82,
      traceElements: 68,
      immuneSystem: 77
    },
    keyFindings: [
      'Elevated Vascular Resistance & Mild Blood Viscosity Index.',
      'Hepatic detox phase 2 slowing with mild fatty liver indication.',
      'Sub-optimal Potassium and Zinc levels.'
    ],
    recommendedSupplements: [
      'CoQ10 Bio-Absorb (100mg Daily)',
      'Milk Thistle Liver Detox Complex',
      'Ionic Magnesium & Potassium Mineral Drops'
    ],
    groups: sampleQRMAScan.groups
  },
  {
    id: 'scan-8894',
    patientId: 'p-104',
    patientName: 'Elena Reyes',
    scanDate: 'May 15, 2026 09:10 AM',
    practitioner: 'Dok Fatima',
    overallScore: 91,
    systemScores: {
      cardiovascular: 92,
      gastrointestinal: 88,
      liver: 90,
      kidney: 93,
      lung: 95,
      brainNerve: 90,
      boneDensity: 89,
      bloodSugar: 94,
      traceElements: 88,
      immuneSystem: 92
    },
    keyFindings: [
      'Excellent overall cellular energy resonance score.',
      'Minor hydration deficiency noted in renal frequency curve.'
    ],
    recommendedSupplements: [
      'Cellular Hydration Electrolyte Mix'
    ],
    groups: sampleQRMAScan.groups
  }
];

export const sampleInventory: InventoryItem[] = [
  { id: 'inv-1', sku: 'SUP-001', name: 'Milk Thistle Liver Detox Complex 500mg', category: 'Detox Herbal', stock: 48, unit: 'Bottles (60 caps)', price: 1250, reorderLevel: 15 },
  { id: 'inv-2', sku: 'SUP-002', name: 'Coenzyme Q10 Bio-Absorb 100mg', category: 'Supplements', stock: 32, unit: 'Bottles (30 softgels)', price: 1800, reorderLevel: 10 },
  { id: 'inv-3', sku: 'SUP-003', name: 'Ionic Magnesium Mineral Drops 100ml', category: 'Minerals', stock: 12, unit: 'Bottles', price: 950, reorderLevel: 15 },
  { id: 'inv-4', sku: 'SUP-004', name: 'Liposomal Vitamin C 1000mg', category: 'Vitamins', stock: 65, unit: 'Boxes (30 sachets)', price: 1450, reorderLevel: 20 },
  { id: 'inv-5', sku: 'SUP-005', name: 'Alkalizing Green Superfood Powder 300g', category: 'Supplements', stock: 24, unit: 'Tubs', price: 2100, reorderLevel: 8 },
  { id: 'inv-6', sku: 'SUP-006', name: 'QRMA Sensor Conductive Gel 250ml', category: 'Medical Supplies', stock: 18, unit: 'Tubes', price: 450, reorderLevel: 5 }
];

export const sampleTasks: Task[] = [
  { id: 't-1', title: 'Calibrate QRMA Sensor Hardware Hand Probe', assignedTo: 'Nurse Alex', priority: 'High', status: 'In Progress', dueDate: 'Today 12:00 PM' },
  { id: 't-2', title: 'Prepare Follow-up lab calls for Juan Dela Cruz', assignedTo: 'Dok Fatima', priority: 'Medium', status: 'Pending', dueDate: 'Today 03:00 PM' },
  { id: 't-3', title: 'Restock Milk Thistle & Ionic Magnesium Inventory', assignedTo: 'Staff Mark', priority: 'High', status: 'Pending', dueDate: 'Tomorrow 10:00 AM' },
  { id: 't-4', title: 'Archive Monthly QRMA Resonance Reports (April 2026)', assignedTo: 'Dok Fatima', priority: 'Low', status: 'Completed', dueDate: 'May 15, 2026' }
];

export const sampleNotifications: ClinicNotification[] = [
  { id: 'n-1', title: 'New Walk-in Patient Added', message: 'Juan Dela Cruz is now in room 1 for post-QRMA follow-up.', time: '5 mins ago', unread: true, type: 'queue' },
  { id: 'n-2', title: 'QRMA Scan Complete', message: 'Scan results for Maria Santos generated with 32 health parameters.', time: '20 mins ago', unread: true, type: 'scan' },
  { id: 'n-3', title: 'Follow-up Alert', message: 'Ana Garcia is 3 days overdue for follow-up review.', time: '1 hour ago', unread: true, type: 'appointment' },
  { id: 'n-4', title: 'Low Inventory Warning', message: 'Ionic Magnesium Mineral Drops (12 bottles left) below reorder threshold.', time: '2 hours ago', unread: true, type: 'system' },
  { id: 'n-5', title: 'Database Auto-Backup', message: 'Scheduled local encryption backup completed at 02:00 AM.', time: '6 hours ago', unread: false, type: 'system' }
];
