import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Users table (authenticated staff/practitioners)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  name: text('name'),
  role: text('role').default('practitioner'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Patients table
export const patients = pgTable('patients', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  age: integer('age'),
  gender: text('gender'),
  phone: text('phone'),
  email: text('email'),
  address: text('address'),
  bloodType: text('blood_type'),
  lastVisit: text('last_visit'),
  qrmaScanCount: integer('qrma_scan_count').default(0),
  status: text('status').default('Active'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Queue Items table
export const queueItems = pgTable('queue_items', {
  id: serial('id').primaryKey(),
  queueNumber: integer('queue_number').notNull(),
  patientId: text('patient_id'),
  patientName: text('patient_name').notNull(),
  patientInitials: text('patient_initials'),
  age: integer('age'),
  gender: text('gender'),
  phone: text('phone'),
  scheduledTime: text('scheduled_time'),
  service: text('service').notNull(),
  status: text('status').default('Waiting'),
  roomOrWaitTime: text('room_or_wait_time'),
  practitioner: text('practitioner'),
  notes: text('notes'),
  createdTime: text('created_time'),
  createdAt: timestamp('created_at').defaultNow(),
});

// QRMA Scans table
export const qrmaScans = pgTable('qrma_scans', {
  id: serial('id').primaryKey(),
  patientCode: text('patient_code').notNull(),
  patientName: text('patient_name').notNull(),
  scanDate: text('scan_date').notNull(),
  operatorName: text('operator_name'),
  interpreter: text('interpreter'),
  overallHealthScore: integer('overall_health_score'),
  status: text('status').default('Scanned'),
  clinicalNotes: text('clinical_notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Prescriptions table
export const prescriptions = pgTable('prescriptions', {
  id: serial('id').primaryKey(),
  patientCode: text('patient_code'),
  patientName: text('patient_name').notNull(),
  date: text('date').notNull(),
  doctor: text('doctor').notNull(),
  notes: text('notes'),
  status: text('status').default('Active'),
  refillsLeft: integer('refills_left').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  qrmaScans: many(qrmaScans),
}));
