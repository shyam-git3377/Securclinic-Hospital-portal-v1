import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Auth Pages
import HospitalLogin from './pages/HospitalLogin';
import HospitalRegistration from './pages/HospitalRegistration';

// Portal Shell
import AppShell from './components/layout/AppShell';

// Portal Pages
import Dashboard from './pages/Dashboard/Dashboard';
import Appointments from './pages/Appointments/Appointments';
import AllAppointments from './pages/AllAppointments/AllAppointments';
import PatientHistory from './pages/PatientHistory/PatientHistory';
import PatientRecordUpload from './pages/PatientRecordUpload/PatientRecordUpload';
import Registration from './pages/Registration/Registration';
import Doctors from './pages/Doctors/Doctors';
import DoctorSchedule from './pages/Doctors/DoctorSchedule';
import Departments from './pages/Departments/Departments';
import UserManagement from './pages/Users/UserManagement';
import CreateUser from './pages/Users/CreateUser';
import AdminProfile from './pages/Users/AdminProfile';
import AIAgents from './pages/AIAgents/AIAgents';
import Insights from './pages/Insights/Insights';

// Settings
import Settings from './pages/Settings/Settings';
import HospitalSettings from './pages/Settings/HospitalSettings';
import Notifications from './pages/Settings/Notifications';
import SecuritySettings from './pages/Settings/SecuritySettings';
import SystemPreferences from './pages/Settings/SystemPreferences';
import BackupRestore from './pages/Settings/BackupRestore';

// Styles
import './styles/portal.css';


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<HospitalLogin />} />
        <Route path="/hospital/login" element={<HospitalLogin />} />
        <Route path="/hospital/register" element={<HospitalRegistration />} />

        {/* Root Redirect to Login */}
        <Route path="/" element={<Navigate to="/hospital/login" replace />} />

        {/* Portal Routes — wrapped in AppShell */}
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/registration" element={<Registration />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/all-appointments" element={<AllAppointments />} />
          <Route path="/patient-history" element={<PatientHistory />} />
          <Route path="/patient_history" element={<Navigate to="/patient-history" replace />} />
          <Route path="/patient-records/upload" element={<PatientRecordUpload />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:id/schedule" element={<DoctorSchedule />} />
          <Route path="/departments" element={<Departments />} />

          {/* Admin Management Suite */}
          <Route path="/users" element={<UserManagement />} />
          <Route path="/users/create" element={<CreateUser />} />
          <Route path="/users/profile" element={<AdminProfile />} />
          <Route path="/admin" element={<UserManagement />} />
          <Route path="/admin/create" element={<CreateUser />} />
          <Route path="/admin/profile" element={<AdminProfile />} />

          <Route path="/ai-agents" element={<AIAgents />} />
          <Route path="/insights" element={<Insights />} />

          {/* Settings Suite */}
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/hospital" element={<HospitalSettings />} />
          <Route path="/settings/notifications" element={<Notifications />} />
          <Route path="/settings/security" element={<SecuritySettings />} />
          <Route path="/settings/preferences" element={<SystemPreferences />} />
          <Route path="/settings/backup" element={<BackupRestore />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
