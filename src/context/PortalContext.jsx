import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  currentUser as initialCurrentUser,
  patients as initialPatients,
  doctors as initialDoctors,
  departments as initialDepartments,
  appointments as initialAppointments,
  users as initialUsers,
  hospitalInfo as initialHospitalInfo,
  backupHistory as initialBackupHistory,
} from '../data/mockData';
import {
  initialPatientRecords,
  initialAICalls,
} from '../data/initialPortalData';
import { api, getAuthToken, setAuthToken } from '../api/client';

export function computeNextPatientId(patientList = [], year = new Date().getFullYear()) {
  const targetYear = Number(year) || new Date().getFullYear();
  const pattern = new RegExp(`^PT${targetYear}-(\\d+)$`, 'i');
  let maxNum = 0;
  for (const p of patientList) {
    const code = String(p?.patientId || '').trim();
    const match = code.match(pattern);
    if (match) {
      maxNum = Math.max(maxNum, parseInt(match[1], 10));
    }
  }
  return `PT${targetYear}-${String(maxNum + 1).padStart(3, '0')}`;
}

const PortalContext = createContext();

export function PortalProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(initialCurrentUser);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAuthToken()));
  const [backendStatus, setBackendStatus] = useState('connecting'); // 'connecting' | 'connected' | 'offline'
  const [patients, setPatients] = useState(initialPatients);
  const [selectedPatientId, setSelectedPatientId] = useState('P0011');
  const [doctors, setDoctors] = useState(initialDoctors);
  const [departments, setDepartments] = useState(initialDepartments);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [users, setUsers] = useState(initialUsers);
  const [hospitalInfo, setHospitalInfo] = useState(initialHospitalInfo);
  const [backupHistory, setBackupHistory] = useState(initialBackupHistory);
  const [patientRecords, setPatientRecords] = useState(initialPatientRecords);
  const [aiCalls, setAiCalls] = useState(initialAICalls);

  const hydrateFromBackend = useCallback(async () => {
    try {
      const data = await api.bootstrap();
      if (data.currentUser) setCurrentUser(data.currentUser);
      setIsAuthenticated(Boolean(data.authenticated));
      if (Array.isArray(data.patients)) setPatients(data.patients);
      if (Array.isArray(data.doctors)) setDoctors(data.doctors);
      if (Array.isArray(data.departments)) setDepartments(data.departments);
      if (Array.isArray(data.appointments)) setAppointments(data.appointments);
      if (Array.isArray(data.users)) setUsers(data.users);
      if (data.hospitalInfo) setHospitalInfo(data.hospitalInfo);
      if (Array.isArray(data.backupHistory)) setBackupHistory(data.backupHistory);
      if (data.patientRecords) setPatientRecords(data.patientRecords);
      if (Array.isArray(data.aiCalls)) setAiCalls(data.aiCalls);
      setBackendStatus('connected');
      return data;
    } catch (err) {
      console.warn('[SecurClinic] Backend unavailable, using local fallback data:', err.message);
      setBackendStatus('offline');
      return null;
    }
  }, []);

  useEffect(() => {
    hydrateFromBackend();
  }, [hydrateFromBackend]);

  // ---------- Auth Actions ----------
  const login = async (adminId, password) => {
    const res = await api.login(adminId, password);
    setAuthToken(res.token);
    setCurrentUser(res.user);
    setIsAuthenticated(true);
    await hydrateFromBackend();
    return res;
  };

  const registerHospital = async (payload) => {
    const res = await api.registerHospital(payload);
    setAuthToken(res.token);
    setCurrentUser(res.user);
    if (res.hospitalInfo) setHospitalInfo(res.hospitalInfo);
    setIsAuthenticated(true);
    await hydrateFromBackend();
    return res;
  };

  const logout = async () => {
    try {
      if (getAuthToken()) await api.logout();
    } catch {
      // ignore logout network errors
    } finally {
      setAuthToken('');
      setIsAuthenticated(false);
    }
  };

  const forgotPassword = async (identifier) => {
    return api.forgotPassword(identifier);
  };

  // ---------- Patients ----------
  const addPatient = (patientData) => {
    const bloodValue = patientData.blood || patientData.bloodGroup || 'O+';
    const tempId = `P${String(patients.length + 12).padStart(4, '0')}`;
    const regYearSource = patientData.registrationYear || patientData.registrationDate || patientData.lastVisit;
    const yearMatch = regYearSource ? String(regYearSource).match(/\b(19|20)\d{2}\b/) : null;
    const targetYear = yearMatch ? parseInt(yearMatch[0], 10) : new Date().getFullYear();
    const newPatient = {
      ...patientData,
      id: tempId,
      patientId: patientData.patientId || computeNextPatientId(patients, targetYear),
      name: patientData.fullName || patientData.name || 'New Patient',
      age: parseInt(patientData.age, 10) || 30,
      gender: patientData.gender || 'Male',
      phone: patientData.phone || '',
      email: patientData.email || '',
      blood: bloodValue,
      bloodGroup: bloodValue,
      lastVisit: patientData.lastVisit || '',
      doctor: patientData.doctor || '',
      department: patientData.department || '',
      condition: patientData.condition || patientData.symptoms || 'General Checkup',
      status: 'Active',
      action: 'Admit',
    };

    const tempRecord = {
      overview: {
        totalAppointments: 0,
        doctorsVisited: 0,
        totalVisits: 0,
        lastVisit: '',
        lastDoctor: '',
        doctorsVisitedList: [],
        recentAppointments: [],
        quickSummary: [
          `Patient ${newPatient.name} registered.`,
          `Contact: ${newPatient.phone || '-'}`,
          `Address: ${newPatient.address || '-'}`,
        ],
      },
      treatments: [],
      prescriptions: [],
      medicalRecords: [],
      billings: [],
    };

    setPatients((prev) => [newPatient, ...prev]);
    setPatientRecords((prev) => ({ ...prev, [newPatient.id]: tempRecord }));

    api
      .createPatient(patientData)
      .then(({ patient: saved, record: savedRecord }) => {
        setPatients((prev) => prev.map((p) => (p.id === tempId ? saved : p)));
        setSelectedPatientId((prev) => (prev === tempId ? saved.id : prev));
        setPatientRecords((prev) => {
          const next = { ...prev };
          delete next[tempId];
          next[saved.id] = savedRecord;
          return next;
        });
      })
      .catch((err) => console.error('[API] Failed to persist patient:', err));

    return newPatient;
  };

  const getPatient = (id) => patients.find((p) => p.id === id || p.patientId === id);

  // ---------- Doctors ----------
  const addDoctor = (docData) => {
    const tempId = `D${String(doctors.length + 1).padStart(3, '0')}`;
    const newDoc = {
      id: tempId,
      name: docData.name || 'Dr. New Doctor',
      initials:
        (docData.name || 'Dr. New Doctor')
          .replace('Dr. ', '')
          .trim()
          .split(' ')
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase() || 'ND',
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
      patients: docData.patients || Math.floor(150 + Math.random() * 200),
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
    setDoctors((prev) => [newDoc, ...prev]);

    api
      .createDoctor(docData)
      .then((saved) => setDoctors((prev) => prev.map((d) => (d.id === tempId ? saved : d))))
      .catch((err) => console.error('[API] Failed to persist doctor:', err));

    return newDoc;
  };

  const updateDoctor = (id, updatedFields) => {
    setDoctors((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const updated = { ...d, ...updatedFields };
          if (updatedFields.name) {
            updated.initials = updated.name
              .replace('Dr. ', '')
              .trim()
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
          }
          return updated;
        }
        return d;
      })
    );

    api.updateDoctor(id, updatedFields).catch((err) => console.error('[API] Failed to update doctor:', err));
  };

  const deleteDoctor = (id) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id));
    api.deleteDoctor(id).catch((err) => console.error('[API] Failed to delete doctor:', err));
  };

  const updateDoctorSchedule = (doctorId, scheduleData) => {
    setDoctors((prev) => prev.map((d) => (d.id === doctorId ? { ...d, schedule: scheduleData } : d)));
    api
      .updateDoctorSchedule(doctorId, scheduleData)
      .catch((err) => console.error('[API] Failed to update doctor schedule:', err));
  };

  // ---------- Departments ----------
  const addDepartment = (deptData) => {
    const tempId = `DEP${String(departments.length + 1).padStart(3, '0')}`;
    const newDept = {
      id: tempId,
      status: 'Active',
      order: departments.length + 1,
      ...deptData,
    };
    setDepartments((prev) => [newDept, ...prev]);

    api
      .createDepartment(deptData)
      .then((saved) => setDepartments((prev) => prev.map((dep) => (dep.id === tempId ? saved : dep))))
      .catch((err) => console.error('[API] Failed to persist department:', err));

    return newDept;
  };

  const updateDepartment = (id, updatedFields) => {
    setDepartments((prev) => prev.map((dep) => (dep.id === id ? { ...dep, ...updatedFields } : dep)));
    api
      .updateDepartment(id, updatedFields)
      .catch((err) => console.error('[API] Failed to update department:', err));
  };

  const deleteDepartment = (id) => {
    setDepartments((prev) => prev.filter((dep) => dep.id !== id));
    api.deleteDepartment(id).catch((err) => console.error('[API] Failed to delete department:', err));
  };

  // ---------- Appointments ----------
  const addAppointment = (aptData) => {
    const tempId = `APT${String(appointments.length + 1).padStart(3, '0')}`;
    const pId = aptData.patientId || 'P0011';
    const newApt = {
      id: tempId,
      patient: aptData.patient || 'New Patient',
      patientId: pId,
      doctor: aptData.doctor || 'Dr. Arjun Patel',
      department: aptData.department || 'Cardiology',
      date: aptData.date || new Date().toISOString().slice(0, 10),
      time: aptData.time || '09:30 AM',
      type: aptData.type || 'Consultation',
      status: aptData.status || 'Confirmed',
      duration: aptData.duration || '20 min',
      notes: aptData.notes || '',
      initials: (aptData.patient || 'NP')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    };
    setAppointments((prev) => [newApt, ...prev]);

    setPatientRecords((prev) => {
      const currentP = prev[pId] || {
        overview: { totalAppointments: 0, doctorsVisited: 1, totalVisits: 0, recentAppointments: [] },
        treatments: [],
        prescriptions: [],
        medicalRecords: [],
        billings: [],
      };

      const datePrefix = String(newApt.date).substring(0, 6).toUpperCase();
      return {
        ...prev,
        [pId]: {
          ...currentP,
          overview: {
            ...currentP.overview,
            totalAppointments: (currentP.overview?.totalAppointments || 0) + 1,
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
            lastVisit: newApt.date,
          },
        },
      };
    });

    api
      .createAppointment(aptData)
      .then(({ appointment: saved, patientRecord }) => {
        setAppointments((prev) => prev.map((a) => (a.id === tempId ? saved : a)));
        if (patientRecord) {
          setPatientRecords((prev) => ({ ...prev, [saved.patientId || pId]: patientRecord }));
        }
      })
      .catch((err) => console.error('[API] Failed to persist appointment:', err));

    return newApt;
  };

  const updateAppointmentStatus = (id, status) => {
    const targetApt = appointments.find((a) => a.id === id);
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (targetApt?.patientId) {
      const pid = targetApt.patientId;
      const targetFull = `${targetApt.date}, ${targetApt.time}`;
      setPatientRecords((prev) => {
        const current = prev[pid];
        if (!current?.overview?.recentAppointments) return prev;
        let updatedOnce = false;
        const recent = current.overview.recentAppointments.map((item) => {
          if (
            !updatedOnce &&
            (item.id === id || (!item.id && item.fullDate === targetFull && item.doctor === targetApt.doctor))
          ) {
            updatedOnce = true;
            return { ...item, status };
          }
          return item;
        });
        return { ...prev, [pid]: { ...current, overview: { ...current.overview, recentAppointments: recent } } };
      });
    }
    api
      .updateAppointmentStatus(id, status)
      .catch((err) => console.error('[API] Failed to update appointment status:', err));
  };

  // ---------- Patient Records ----------
  const addPatientRecord = (patientId, recordType, recordData) => {
    const pId = patientId || 'P0011';
    setPatientRecords((prev) => {
      const current = prev[pId] || {
        overview: {},
        treatments: [],
        prescriptions: [],
        medicalRecords: [],
        billings: [],
      };
      if (recordType === 'Treatment') {
        return { ...prev, [pId]: { ...current, treatments: [recordData, ...(current.treatments || [])] } };
      } else if (recordType === 'Prescriptions') {
        return { ...prev, [pId]: { ...current, prescriptions: [recordData, ...(current.prescriptions || [])] } };
      } else if (recordType === 'Medical Records') {
        return { ...prev, [pId]: { ...current, medicalRecords: [recordData, ...(current.medicalRecords || [])] } };
      } else if (recordType === 'Billings') {
        return { ...prev, [pId]: { ...current, billings: [recordData, ...(current.billings || [])] } };
      }
      return prev;
    });

    api
      .addPatientRecord(pId, recordType, recordData)
      .then(({ record }) => {
        if (record) setPatientRecords((prev) => ({ ...prev, [pId]: record }));
      })
      .catch((err) => console.error('[API] Failed to persist patient record:', err));
  };

  // ---------- Users ----------
  const addUser = (userData) => {
    const tempId = `U${String(users.length + 1).padStart(3, '0')}`;
    const newUser = {
      id: tempId,
      lastLogin: 'Just now',
      initials: userData.name
        ? userData.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
        : 'AD',
      status: 'Active',
      ...userData,
    };
    setUsers((prev) => [newUser, ...prev]);

    api
      .createUser(userData)
      .then((saved) => setUsers((prev) => prev.map((u) => (u.id === tempId ? saved : u))))
      .catch((err) => console.error('[API] Failed to persist user:', err));

    return newUser;
  };

  const updateUser = (id, updatedFields) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updatedFields } : u)));
    api.updateUser(id, updatedFields).catch((err) => console.error('[API] Failed to update user:', err));
  };

  const updateUserPassword = async (id, currentPassword, newPassword) => {
    return api.updateUserPassword(id, currentPassword, newPassword);
  };

  // ---------- Hospital Info & Backups ----------
  const updateHospitalInfo = async (updatedFields) => {
    const merged = { ...hospitalInfo, ...updatedFields };
    setHospitalInfo(merged);
    try {
      const saved = await api.updateHospitalInfo(updatedFields);
      setHospitalInfo(saved);
      return saved;
    } catch (err) {
      console.error('[API] Failed to update hospital info:', err);
      throw err;
    }
  };

  const addBackup = async (type = 'Manual') => {
    const now = new Date();
    const fallbackBak = {
      id: `BAK${String(backupHistory.length + 1).padStart(3, '0')}`,
      name: `${type}_Backup_${now.getDate()}${now.toLocaleString('en', { month: 'short' })}${now.getFullYear()}`,
      date: `${now.getDate()} ${now.toLocaleString('en', { month: 'short' })} ${now.getFullYear()}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      size: '—',
      type,
      status: 'Success',
    };

    try {
      const saved = await api.createBackup(type);
      setBackupHistory((prev) => [saved, ...prev]);
      return saved;
    } catch (err) {
      console.error('[API] Failed to create backup:', err);
      setBackupHistory((prev) => [fallbackBak, ...prev]);
      return fallbackBak;
    }
  };

  return (
    <PortalContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        isAuthenticated,
        backendStatus,
        refreshPortalData: hydrateFromBackend,
        login,
        registerHospital,
        logout,
        forgotPassword,
        patients,
        setPatients,
        selectedPatientId,
        setSelectedPatientId,
        doctors,
        setDoctors,
        departments,
        setDepartments,
        appointments,
        setAppointments,
        users,
        setUsers,
        hospitalInfo,
        setHospitalInfo,
        updateHospitalInfo,
        backupHistory,
        setBackupHistory,
        patientRecords,
        aiCalls,
        addPatient,
        getPatient,
        addDoctor,
        updateDoctor,
        deleteDoctor,
        updateDoctorSchedule,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        addAppointment,
        updateAppointmentStatus,
        addPatientRecord,
        addUser,
        updateUser,
        updateUserPassword,
        addBackup,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return context;
}
