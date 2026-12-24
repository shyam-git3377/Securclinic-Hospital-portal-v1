import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import {
  currentUser as seedCurrentUser,
  patients as seedPatients,
  doctors as seedDoctors,
  departments as seedDepartments,
  appointments as seedAppointments,
  users as seedUsers,
  hospitalInfo as seedHospitalInfo,
  backupHistory as seedBackupHistory,
} from '../src/data/mockData.js';
import {
  initialPatientRecords as seedPatientRecords,
  initialAICalls as seedAICalls,
} from '../src/data/initialPortalData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.join(__dirname, 'data');
export const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'securclinic.db');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function createSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function initDatabase() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS auth_users (
      id TEXT PRIMARY KEY,
      admin_id TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Admin',
      department TEXT DEFAULT 'Administration',
      phone TEXT DEFAULT '',
      employee_id TEXT DEFAULT '',
      initials TEXT DEFAULT 'AD',
      hospital_id TEXT DEFAULT 'HOSP-2022-MH-001',
      hospital_name TEXT DEFAULT 'SecurClinic Hospital',
      hospital_type TEXT DEFAULT 'Multi-Specialty',
      status TEXT DEFAULT 'Active',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      identifier TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      patient_id TEXT UNIQUE,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patient_records (
      patient_id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS departments (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      patient_id TEXT,
      date TEXT,
      status TEXT,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT,
      status TEXT,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_calls (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hospital_info (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS backups (
      id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  seedIfEmpty(db);
  return db;
}

function getCount(db, table) {
  const row = db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get();
  return row ? Number(row.count) : 0;
}

function seedIfEmpty(db) {
  const now = new Date().toISOString();

  if (getCount(db, 'auth_users') === 0) {
    db.prepare(`
      INSERT INTO auth_users (
        id, admin_id, email, name, role, department, phone, employee_id,
        initials, hospital_id, hospital_name, hospital_type, status, password_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      seedCurrentUser.id,
      'Rahul Admin',
      seedCurrentUser.email,
      seedCurrentUser.name,
      seedCurrentUser.role,
      seedCurrentUser.department,
      seedCurrentUser.phone,
      seedCurrentUser.employeeId,
      seedCurrentUser.initials,
      seedHospitalInfo.id,
      seedHospitalInfo.name,
      seedHospitalInfo.type,
      seedCurrentUser.status,
      hashPassword('password123'),
      now
    );
  }

  if (getCount(db, 'patients') === 0) {
    const insert = db.prepare(`
      INSERT INTO patients (id, patient_id, data_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const p of seedPatients) {
      insert.run(p.id, p.patientId || p.id, JSON.stringify(p), now, now);
    }
  }

  if (getCount(db, 'patient_records') === 0) {
    const insert = db.prepare(`
      INSERT INTO patient_records (patient_id, data_json, updated_at)
      VALUES (?, ?, ?)
    `);
    for (const [patientId, record] of Object.entries(seedPatientRecords)) {
      insert.run(patientId, JSON.stringify(record), now);
    }
  }

  if (getCount(db, 'doctors') === 0) {
    const insert = db.prepare(`
      INSERT INTO doctors (id, data_json, created_at, updated_at)
      VALUES (?, ?, ?, ?)
    `);
    for (const d of seedDoctors) {
      insert.run(d.id, JSON.stringify(d), now, now);
    }
  }

  if (getCount(db, 'departments') === 0) {
    const insert = db.prepare(`
      INSERT INTO departments (id, data_json, created_at, updated_at)
      VALUES (?, ?, ?, ?)
    `);
    for (const dep of seedDepartments) {
      insert.run(dep.id, JSON.stringify(dep), now, now);
    }
  }

  if (getCount(db, 'appointments') === 0) {
    const insert = db.prepare(`
      INSERT INTO appointments (id, patient_id, date, status, data_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of seedAppointments) {
      insert.run(a.id, a.patientId || null, a.date || null, a.status || 'Confirmed', JSON.stringify(a), now, now);
    }
  }

  if (getCount(db, 'users') === 0) {
    const insert = db.prepare(`
      INSERT INTO users (id, email, status, data_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const u of seedUsers) {
      insert.run(u.id, u.email || null, u.status || 'Active', JSON.stringify(u), now, now);
    }
  }

  if (getCount(db, 'ai_calls') === 0) {
    const insert = db.prepare(`
      INSERT INTO ai_calls (id, data_json, created_at)
      VALUES (?, ?, ?)
    `);
    for (const c of seedAICalls) {
      insert.run(c.id, JSON.stringify(c), now);
    }
  }

  if (getCount(db, 'hospital_info') === 0) {
    db.prepare(`
      INSERT INTO hospital_info (id, data_json, updated_at)
      VALUES (1, ?, ?)
    `).run(JSON.stringify(seedHospitalInfo), now);
  }

  if (getCount(db, 'backups') === 0) {
    const insert = db.prepare(`
      INSERT INTO backups (id, data_json, created_at)
      VALUES (?, ?, ?)
    `);
    for (const b of seedBackupHistory) {
      insert.run(b.id, JSON.stringify(b), now);
    }
  }
}

export function sanitizeAuthUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    adminId: row.admin_id,
    name: row.name,
    email: row.email,
    role: row.role,
    department: row.department,
    phone: row.phone,
    employeeId: row.employee_id,
    initials: row.initials,
    hospitalId: row.hospital_id,
    hospitalName: row.hospital_name,
    hospitalType: row.hospital_type,
    status: row.status,
    joiningDate: row.created_at ? row.created_at.slice(0, 10) : '2022-01-15',
  };
}
