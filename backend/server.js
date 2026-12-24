import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import {
  initDatabase,
  hashPassword,
  verifyPassword,
  createSessionToken,
  sanitizeAuthUser,
  DATA_DIR,
  DB_PATH,
} from './db.js';

const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;

const db = initDatabase();
const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (FRONTEND_ORIGIN && origin === FRONTEND_ORIGIN) return callback(null, true);
      if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

// ---------- Helpers ----------
function makeInitials(name, fallback = 'SC') {
  const clean = String(name || '').replace(/^Dr\.\s*/i, '').trim();
  if (!clean) return fallback;
  return clean
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function getBearerToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

function getSessionUser(req) {
  const token = getBearerToken(req);
  if (!token) return null;
  const session = db
    .prepare(
      `SELECT s.token, s.expires_at, u.*
       FROM sessions s
       JOIN auth_users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);
  if (!session) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return sanitizeAuthUser(session);
}

function createSession(userId) {
  const token = createSessionToken();
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  db.prepare(
    'INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
  ).run(token, userId, now.toISOString(), expires.toISOString());
  return token;
}

function readJsonTable(table, orderBy = 'rowid DESC') {
  return db
    .prepare(`SELECT data_json FROM ${table} ORDER BY ${orderBy}`)
    .all()
    .map((r) => JSON.parse(r.data_json));
}

function readPatientRecordsMap() {
  const map = {};
  for (const row of db.prepare('SELECT patient_id, data_json FROM patient_records').all()) {
    map[row.patient_id] = JSON.parse(row.data_json);
  }
  return map;
}

function readHospitalInfo() {
  const row = db.prepare('SELECT data_json FROM hospital_info WHERE id = 1').get();
  return row ? JSON.parse(row.data_json) : {};
}

function createDefaultRecord(patient) {
  const visitDate = patient.lastVisit || new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return {
    overview: {
      totalAppointments: 1,
      doctorsVisited: 1,
      totalVisits: 1,
      lastVisit: visitDate,
      doctorsVisitedList: [
        {
          id: 'D001',
          name: patient.doctor || 'Dr. Arjun Patel',
          department: patient.department || 'Cardiology',
          date: visitDate,
          label: 'Initial Visit',
        },
      ],
      recentAppointments: [],
      quickSummary: [
        `Patient ${patient.name} registered.`,
        `Contact: ${patient.phone || '-'}`,
        `Address: ${patient.address || '-'}`,
      ],
    },
    treatments: [],
    prescriptions: [],
    medicalRecords: [],
    billings: [],
  };
}

function nextSequentialId(table, prefix, minPad = 3) {
  const rows = db.prepare(`SELECT id FROM ${table}`).all();
  let max = 0;
  for (const r of rows) {
    const match = String(r.id).match(/(\d+)$/);
    if (match) {
      max = Math.max(max, Number(match[1]));
    }
  }
  return `${prefix}${String(max + 1).padStart(minPad, '0')}`;
}

// ---------- Health ----------
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'securclinic-hospital-portal-backend',
    database: 'sqlite',
    timestamp: new Date().toISOString(),
  });
});

// ---------- Auth ----------
app.post('/api/auth/login', (req, res) => {
  const { adminId, password } = req.body || {};
  const identifier = String(adminId || '').trim();
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Admin name/hospital ID and password are required.' });
  }

  const row = db
    .prepare(
      `SELECT * FROM auth_users
       WHERE lower(admin_id) = lower(?)
          OR lower(email) = lower(?)
          OR lower(name) = lower(?)
          OR lower(hospital_id) = lower(?)
       LIMIT 1`
    )
    .get(identifier, identifier, identifier, identifier);

  if (!row || !verifyPassword(String(password), row.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials. Please check your ID and password.' });
  }

  const token = createSession(row.id);
  const user = sanitizeAuthUser(row);

  // Sync last login on matching users entry if present
  const existingUser = db
    .prepare('SELECT id, data_json FROM users WHERE lower(email) = lower(?) LIMIT 1')
    .get(row.email);
  if (existingUser) {
    const parsed = JSON.parse(existingUser.data_json);
    parsed.lastLogin = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    db.prepare('UPDATE users SET data_json = ?, updated_at = ? WHERE id = ?').run(
      JSON.stringify(parsed),
      new Date().toISOString(),
      existingUser.id
    );
  }

  res.json({ token, user });
});

app.post('/api/auth/register', (req, res) => {
  const {
    hospitalName,
    hospitalType,
    hospitalId,
    mobile,
    adminName,
    email,
    password,
    country,
    state,
    city,
    area,
  } = req.body || {};

  if (!hospitalName || !hospitalType || !hospitalId || !mobile || !adminName || !email || !password) {
    return res.status(400).json({ error: 'All required hospital registration fields must be provided.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const cleanHospitalId = String(hospitalId).trim();
  const dup = db
    .prepare('SELECT id FROM auth_users WHERE lower(email) = ? OR lower(hospital_id) = lower(?) LIMIT 1')
    .get(cleanEmail, cleanHospitalId);
  if (dup) {
    return res.status(409).json({ error: 'An account with this email or hospital ID already exists.' });
  }

  const now = new Date().toISOString();
  const userId = nextSequentialId('users', 'U');
  const authId = `auth-${Date.now()}`;
  const initials = makeInitials(adminName, 'AD');
  const adminId = String(adminName).trim();

  db.prepare(`
    INSERT INTO auth_users (
      id, admin_id, email, name, role, department, phone, employee_id,
      initials, hospital_id, hospital_name, hospital_type, status, password_hash, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    authId,
    adminId,
    cleanEmail,
    String(adminName).trim(),
    'Super Admin',
    'Administration',
    String(mobile).trim(),
    `EMP${Math.floor(100 + Math.random() * 900)}`,
    initials,
    cleanHospitalId,
    String(hospitalName).trim(),
    String(hospitalType).trim(),
    'Active',
    hashPassword(String(password)),
    now
  );

  const staffUser = {
    id: userId,
    name: String(adminName).trim(),
    email: cleanEmail,
    role: 'Super Admin',
    status: 'Active',
    lastLogin: 'Just now',
    phone: String(mobile).trim(),
    department: 'Administration',
    employeeId: `EMP${userId.slice(1)}`,
    initials,
    joiningDate: now.slice(0, 10),
  };
  db.prepare(
    'INSERT INTO users (id, email, status, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(userId, cleanEmail, 'Active', JSON.stringify(staffUser), now, now);

  const updatedHospital = {
    ...readHospitalInfo(),
    name: String(hospitalName).trim(),
    id: cleanHospitalId,
    type: String(hospitalType).trim(),
    phone: String(mobile).trim(),
    email: cleanEmail,
    country: country || readHospitalInfo().country || 'India',
    state: state || readHospitalInfo().state || '',
    city: city || readHospitalInfo().city || '',
    address2: area || readHospitalInfo().address2 || '',
  };
  db.prepare('UPDATE hospital_info SET data_json = ?, updated_at = ? WHERE id = 1').run(
    JSON.stringify(updatedHospital),
    now
  );

  const token = createSession(authId);
  const created = sanitizeAuthUser(db.prepare('SELECT * FROM auth_users WHERE id = ?').get(authId));
  res.status(201).json({ token, user: created, hospitalInfo: updatedHospital });
});

app.post('/api/auth/logout', (req, res) => {
  const token = getBearerToken(req);
  if (token) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }
  res.json({ success: true });
});

app.get('/api/auth/me', (req, res) => {
  const user = getSessionUser(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const identifier = String(req.body?.identifier || '').trim();
  if (!identifier) {
    return res.status(400).json({ error: 'Email address or Hospital ID is required.' });
  }
  db.prepare('INSERT INTO password_resets (identifier, created_at) VALUES (?, ?)').run(
    identifier,
    new Date().toISOString()
  );
  res.json({
    success: true,
    message: 'If an account matches those details, password reset instructions have been recorded.',
  });
});

// ---------- Bootstrap Snapshot ----------
app.get('/api/bootstrap', (req, res) => {
  const sessionUser = getSessionUser(req);
  const defaultAuth = sanitizeAuthUser(db.prepare('SELECT * FROM auth_users LIMIT 1').get());
  const patients = readJsonTable('patients', 'created_at DESC, rowid ASC');
  const doctors = readJsonTable('doctors', 'created_at DESC, rowid ASC');
  const departments = readJsonTable('departments', 'created_at DESC, rowid ASC');
  const appointments = readJsonTable('appointments', 'created_at DESC, rowid ASC');
  const users = readJsonTable('users', 'created_at DESC, rowid ASC');
  const aiCalls = readJsonTable('ai_calls', 'rowid ASC');
  const backupHistory = readJsonTable('backups', 'created_at DESC, rowid ASC');

  res.json({
    currentUser: sessionUser || defaultAuth,
    authenticated: Boolean(sessionUser),
    patients,
    doctors,
    departments,
    appointments,
    users,
    hospitalInfo: readHospitalInfo(),
    backupHistory,
    patientRecords: readPatientRecordsMap(),
    aiCalls,
  });
});

// ---------- Dashboard Summary ----------
app.get('/api/dashboard/summary', (_req, res) => {
  const totalPatients = Number(db.prepare('SELECT COUNT(*) AS c FROM patients').get().c);
  const totalDoctors = Number(db.prepare('SELECT COUNT(*) AS c FROM doctors').get().c);
  const totalDepartments = Number(db.prepare('SELECT COUNT(*) AS c FROM departments').get().c);
  const totalAppointments = Number(db.prepare('SELECT COUNT(*) AS c FROM appointments').get().c);
  const totalAiCalls = Number(db.prepare('SELECT COUNT(*) AS c FROM ai_calls').get().c);
  const appointments = readJsonTable('appointments');
  const completed = appointments.filter((a) => a.status === 'Completed').length;
  const confirmed = appointments.filter((a) => a.status === 'Confirmed').length;
  const pending = appointments.filter((a) => a.status === 'Pending').length;
  const cancelled = appointments.filter((a) => a.status === 'Cancelled').length;

  res.json({
    totalPatients,
    totalDoctors,
    totalDepartments,
    totalAppointments,
    totalAiCalls,
    appointmentBreakdown: { completed, confirmed, pending, cancelled },
  });
});

// ---------- Patients ----------
app.get('/api/patients', (_req, res) => {
  res.json(readJsonTable('patients', 'created_at DESC, rowid ASC'));
});

app.post('/api/patients', (req, res) => {
  const payload = req.body || {};
  const id = nextSequentialId('patients', 'P', 4);
  const patientId = payload.patientId || `PT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const bloodValue = payload.blood || payload.bloodGroup || 'O+';
  const name = payload.fullName || payload.name || 'New Patient';
  const now = new Date().toISOString();

  const newPatient = {
    ...payload,
    id,
    patientId,
    name,
    age: parseInt(payload.age, 10) || 30,
    gender: payload.gender || 'Male',
    phone: payload.phone || '',
    email: payload.email || '',
    blood: bloodValue,
    bloodGroup: bloodValue,
    lastVisit:
      payload.lastVisit ||
      new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    doctor: payload.doctor || 'Dr. Arjun Patel',
    department: payload.department || 'Cardiology',
    condition: payload.condition || payload.symptoms || 'General Checkup',
    status: payload.status || 'Active',
    initials: makeInitials(name, 'NP'),
  };

  const record = createDefaultRecord(newPatient);
  db.prepare(
    'INSERT INTO patients (id, patient_id, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, patientId, JSON.stringify(newPatient), now, now);
  db.prepare(
    'INSERT OR REPLACE INTO patient_records (patient_id, data_json, updated_at) VALUES (?, ?, ?)'
  ).run(id, JSON.stringify(record), now);

  res.status(201).json({ patient: newPatient, record });
});

app.put('/api/patients/:id', (req, res) => {
  const { id } = req.params;
  const row = db.prepare('SELECT data_json FROM patients WHERE id = ? OR patient_id = ?').get(id, id);
  if (!row) return res.status(404).json({ error: 'Patient not found' });
  const existing = JSON.parse(row.data_json);
  const updated = { ...existing, ...(req.body || {}), id: existing.id };
  db.prepare('UPDATE patients SET data_json = ?, updated_at = ? WHERE id = ?').run(
    JSON.stringify(updated),
    new Date().toISOString(),
    existing.id
  );
  res.json(updated);
});

app.delete('/api/patients/:id', (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM patients WHERE id = ? OR patient_id = ?').run(id, id);
  db.prepare('DELETE FROM patient_records WHERE patient_id = ?').run(id);
  res.json({ success: true });
});

// ---------- Patient Records ----------
app.get('/api/patient-records/:patientId', (req, res) => {
  const { patientId } = req.params;
  const row = db.prepare('SELECT data_json FROM patient_records WHERE patient_id = ?').get(patientId);
  if (!row) {
    return res.json({ overview: {}, treatments: [], prescriptions: [], medicalRecords: [], billings: [] });
  }
  res.json(JSON.parse(row.data_json));
});

app.post('/api/patient-records/:patientId', (req, res) => {
  const { patientId } = req.params;
  const { recordType, recordData } = req.body || {};
  if (!recordType || !recordData) {
    return res.status(400).json({ error: 'recordType and recordData are required.' });
  }

  const row = db.prepare('SELECT data_json FROM patient_records WHERE patient_id = ?').get(patientId);
  const current = row
    ? JSON.parse(row.data_json)
    : { overview: {}, treatments: [], prescriptions: [], medicalRecords: [], billings: [] };

  const typeKeyMap = {
    Treatment: 'treatments',
    Prescriptions: 'prescriptions',
    'Medical Records': 'medicalRecords',
    Billings: 'billings',
  };
  const key = typeKeyMap[recordType];
  if (!key) {
    return res.status(400).json({ error: `Unsupported recordType: ${recordType}` });
  }

  current[key] = [recordData, ...(current[key] || [])];
  db.prepare(
    'INSERT OR REPLACE INTO patient_records (patient_id, data_json, updated_at) VALUES (?, ?, ?)'
  ).run(patientId, JSON.stringify(current), new Date().toISOString());

  res.status(201).json({ patientId, record: current });
});

// ---------- Doctors ----------
app.get('/api/doctors', (_req, res) => {
  res.json(readJsonTable('doctors', 'created_at DESC, rowid ASC'));
});

app.post('/api/doctors', (req, res) => {
  const docData = req.body || {};
  const id = nextSequentialId('doctors', 'D', 3);
  const name = docData.name || 'Dr. New Doctor';
  const now = new Date().toISOString();

  const newDoc = {
    id,
    name,
    initials: makeInitials(name, 'ND'),
    qualification: docData.qualification || 'MBBS, MD',
    department: docData.department || 'Cardiology',
    specialty: docData.specialty || docData.department || 'Cardiology',
    title: docData.title || docData.about || 'Consultant Specialist',
    experience: docData.experience
      ? String(docData.experience).includes('Year')
        ? docData.experience
        : `${docData.experience} Years`
      : '8+ Years',
    consultTime: docData.consultTime || '20 mins',
    workingDays: docData.workingDays || 'Mon - Sat',
    phone: docData.phone || '+91 98000 12345',
    email: docData.email || 'doctor@securclinic.com',
    status: docData.status || 'Active',
    patients: docData.patients || 0,
    rating: docData.rating || 4.8,
    consultationFee: docData.consultationFee || '800',
    schedule: docData.schedule || {
      Mon: ['09:00 AM - 01:00 PM'],
      Tue: ['09:00 AM - 01:00 PM'],
      Wed: ['09:00 AM - 01:00 PM'],
      Thu: ['09:00 AM - 01:00 PM'],
      Fri: ['09:00 AM - 01:00 PM'],
      Sat: ['10:00 AM - 01:00 PM'],
      Sun: null,
    },
    ...docData,
  };

  db.prepare(
    'INSERT INTO doctors (id, data_json, created_at, updated_at) VALUES (?, ?, ?, ?)'
  ).run(id, JSON.stringify(newDoc), now, now);

  res.status(201).json(newDoc);
});

app.put('/api/doctors/:id', (req, res) => {
  const { id } = req.params;
  const row = db.prepare('SELECT data_json FROM doctors WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Doctor not found' });
  const existing = JSON.parse(row.data_json);
  const updated = { ...existing, ...(req.body || {}), id };
  if (req.body?.name) updated.initials = makeInitials(updated.name, existing.initials || 'DR');
  db.prepare('UPDATE doctors SET data_json = ?, updated_at = ? WHERE id = ?').run(
    JSON.stringify(updated),
    new Date().toISOString(),
    id
  );
  res.json(updated);
});

app.put('/api/doctors/:id/schedule', (req, res) => {
  const { id } = req.params;
  const row = db.prepare('SELECT data_json FROM doctors WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Doctor not found' });
  const existing = JSON.parse(row.data_json);
  const updated = { ...existing, schedule: req.body?.schedule || req.body };
  db.prepare('UPDATE doctors SET data_json = ?, updated_at = ? WHERE id = ?').run(
    JSON.stringify(updated),
    new Date().toISOString(),
    id
  );
  res.json(updated);
});

app.delete('/api/doctors/:id', (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM doctors WHERE id = ?').run(id);
  res.json({ success: true });
});

// ---------- Departments ----------
app.get('/api/departments', (_req, res) => {
  res.json(readJsonTable('departments', 'created_at DESC, rowid ASC'));
});

app.post('/api/departments', (req, res) => {
  const deptData = req.body || {};
  const id = nextSequentialId('departments', 'DEP', 3);
  const count = Number(db.prepare('SELECT COUNT(*) AS c FROM departments').get().c);
  const now = new Date().toISOString();
  const newDept = {
    id,
    status: 'Active',
    order: count + 1,
    ...deptData,
  };
  db.prepare(
    'INSERT INTO departments (id, data_json, created_at, updated_at) VALUES (?, ?, ?, ?)'
  ).run(id, JSON.stringify(newDept), now, now);
  res.status(201).json(newDept);
});

app.put('/api/departments/:id', (req, res) => {
  const { id } = req.params;
  const row = db.prepare('SELECT data_json FROM departments WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Department not found' });
  const updated = { ...JSON.parse(row.data_json), ...(req.body || {}), id };
  db.prepare('UPDATE departments SET data_json = ?, updated_at = ? WHERE id = ?').run(
    JSON.stringify(updated),
    new Date().toISOString(),
    id
  );
  res.json(updated);
});

app.delete('/api/departments/:id', (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM departments WHERE id = ?').run(id);
  res.json({ success: true });
});

// ---------- Appointments ----------
app.get('/api/appointments', (_req, res) => {
  res.json(readJsonTable('appointments', 'created_at DESC, rowid ASC'));
});

app.post('/api/appointments', (req, res) => {
  const aptData = req.body || {};
  const id = nextSequentialId('appointments', 'APT', 3);
  const now = new Date().toISOString();
  const patientId = aptData.patientId || 'P0011';
  const patientName = aptData.patient || 'New Patient';

  const newApt = {
    id,
    patient: patientName,
    patientId,
    doctor: aptData.doctor || 'Dr. Arjun Patel',
    department: aptData.department || 'Cardiology',
    date: aptData.date || now.slice(0, 10),
    time: aptData.time || '09:30 AM',
    type: aptData.type || 'Consultation',
    status: aptData.status || 'Confirmed',
    duration: aptData.duration || '20 min',
    notes: aptData.notes || '',
    initials: makeInitials(patientName, 'NP'),
  };

  db.prepare(
    'INSERT INTO appointments (id, patient_id, date, status, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, patientId, newApt.date, newApt.status, JSON.stringify(newApt), now, now);

  // Also reflect in patient_records overview
  const recRow = db.prepare('SELECT data_json FROM patient_records WHERE patient_id = ?').get(patientId);
  const currentP = recRow
    ? JSON.parse(recRow.data_json)
    : {
        overview: { totalAppointments: 0, doctorsVisited: 1, totalVisits: 0, recentAppointments: [] },
        treatments: [],
        prescriptions: [],
        medicalRecords: [],
        billings: [],
      };
  const datePrefix = String(newApt.date).slice(0, 6).toUpperCase();
  currentP.overview = {
    ...(currentP.overview || {}),
    totalAppointments: (currentP.overview?.totalAppointments || 0) + 1,
    lastVisit: newApt.date,
    recentAppointments: [
      {
        date: datePrefix,
        fullDate: `${newApt.date}, ${newApt.time}`,
        doctor: newApt.doctor,
        department: newApt.department,
        status: newApt.status,
      },
      ...(currentP.overview?.recentAppointments || []),
    ],
  };
  db.prepare(
    'INSERT OR REPLACE INTO patient_records (patient_id, data_json, updated_at) VALUES (?, ?, ?)'
  ).run(patientId, JSON.stringify(currentP), now);

  res.status(201).json({ appointment: newApt, patientRecord: currentP });
});

app.patch('/api/appointments/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!status) return res.status(400).json({ error: 'status is required.' });
  const row = db.prepare('SELECT data_json FROM appointments WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Appointment not found' });
  const updated = { ...JSON.parse(row.data_json), status };
  db.prepare('UPDATE appointments SET status = ?, data_json = ?, updated_at = ? WHERE id = ?').run(
    status,
    JSON.stringify(updated),
    new Date().toISOString(),
    id
  );
  res.json(updated);
});

app.delete('/api/appointments/:id', (req, res) => {
  db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ---------- Users (Admins & Staff) ----------
app.get('/api/users', (_req, res) => {
  res.json(readJsonTable('users', 'created_at DESC, rowid ASC'));
});

app.post('/api/users', (req, res) => {
  const userData = req.body || {};
  const id = nextSequentialId('users', 'U', 3);
  const now = new Date().toISOString();
  const name = userData.name || 'New Admin';
  const newUser = {
    id,
    lastLogin: 'Just now',
    initials: makeInitials(name, 'AD'),
    status: 'Active',
    joiningDate: now.slice(0, 10),
    ...userData,
    name,
  };
  db.prepare(
    'INSERT INTO users (id, email, status, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, newUser.email || null, newUser.status, JSON.stringify(newUser), now, now);

  // If password provided, also allow this admin to sign in
  if (userData.email && userData.password) {
    const cleanEmail = String(userData.email).trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM auth_users WHERE lower(email) = ?').get(cleanEmail);
    if (!existing) {
      db.prepare(`
        INSERT INTO auth_users (
          id, admin_id, email, name, role, department, phone, employee_id,
          initials, hospital_id, hospital_name, hospital_type, status, password_hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `auth-${id}`,
        name,
        cleanEmail,
        name,
        newUser.role || 'Admin',
        newUser.department || 'Administration',
        newUser.phone || '',
        newUser.employeeId || `EMP${id.slice(1)}`,
        newUser.initials,
        readHospitalInfo().id || 'HOSP-2022-MH-001',
        readHospitalInfo().name || 'SecurClinic Hospital',
        readHospitalInfo().type || 'Multi-Specialty',
        newUser.status,
        hashPassword(String(userData.password)),
        now
      );
    }
  }

  res.status(201).json(newUser);
});

app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const row = db.prepare('SELECT data_json FROM users WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'User not found' });
  const existing = JSON.parse(row.data_json);
  const updated = { ...existing, ...(req.body || {}), id };
  if (req.body?.name) updated.initials = makeInitials(updated.name, existing.initials || 'AD');
  db.prepare('UPDATE users SET email = ?, status = ?, data_json = ?, updated_at = ? WHERE id = ?').run(
    updated.email || null,
    updated.status || 'Active',
    JSON.stringify(updated),
    new Date().toISOString(),
    id
  );
  res.json(updated);
});

app.put('/api/users/:id/password', (req, res) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body || {};
  if (!newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }

  const userRow = db.prepare('SELECT data_json FROM users WHERE id = ?').get(id);
  if (!userRow) return res.status(404).json({ error: 'User not found' });
  const userObj = JSON.parse(userRow.data_json);

  const authRow = db
    .prepare('SELECT * FROM auth_users WHERE lower(email) = lower(?) LIMIT 1')
    .get(userObj.email || '');
  if (authRow) {
    if (currentPassword && !verifyPassword(String(currentPassword), authRow.password_hash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    db.prepare('UPDATE auth_users SET password_hash = ? WHERE id = ?').run(
      hashPassword(String(newPassword)),
      authRow.id
    );
  }
  res.json({ success: true, message: 'Password updated successfully.' });
});

app.delete('/api/users/:id', (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ---------- AI Calls ----------
app.get('/api/ai-calls', (_req, res) => {
  res.json(readJsonTable('ai_calls', 'rowid ASC'));
});

app.post('/api/ai-calls', (req, res) => {
  const payload = req.body || {};
  const id = payload.id || `AI-${Date.now()}`;
  const callObj = { ...payload, id };
  db.prepare('INSERT INTO ai_calls (id, data_json, created_at) VALUES (?, ?, ?)').run(
    id,
    JSON.stringify(callObj),
    new Date().toISOString()
  );
  res.status(201).json(callObj);
});

// ---------- Hospital Info ----------
app.get('/api/hospital', (_req, res) => {
  res.json(readHospitalInfo());
});

app.put('/api/hospital', (req, res) => {
  const updated = { ...readHospitalInfo(), ...(req.body || {}) };
  db.prepare('UPDATE hospital_info SET data_json = ?, updated_at = ? WHERE id = 1').run(
    JSON.stringify(updated),
    new Date().toISOString()
  );
  res.json(updated);
});

// ---------- Backups ----------
app.get('/api/backups', (_req, res) => {
  res.json(readJsonTable('backups', 'created_at DESC, rowid ASC'));
});

app.post('/api/backups', (req, res) => {
  const type = req.body?.type || 'Manual';
  const id = nextSequentialId('backups', 'BAK', 3);
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(
    now.getSeconds()
  ).padStart(2, '0')}`;
  const backupFile = path.join(DATA_DIR, 'backups', `${id}_${stamp}.db`);
  fs.mkdirSync(path.dirname(backupFile), { recursive: true });
  fs.copyFileSync(DB_PATH, backupFile);
  const bytes = fs.statSync(backupFile).size;
  const sizeLabel = bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  const entry = {
    id,
    name: `${type}_Backup_${stamp}`,
    date: `${now.getDate()} ${now.toLocaleString('en', { month: 'short' })} ${now.getFullYear()}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    size: sizeLabel,
    type,
    status: 'Success',
  };

  db.prepare('INSERT INTO backups (id, data_json, created_at) VALUES (?, ?, ?)').run(
    id,
    JSON.stringify(entry),
    now.toISOString()
  );
  res.status(201).json(entry);
});

// ---------- Error Handler ----------
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`SecurClinic backend running on http://localhost:${PORT} (SQLite: ${DB_PATH})`);
});
