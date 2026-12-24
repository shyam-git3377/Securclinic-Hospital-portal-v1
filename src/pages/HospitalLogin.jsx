import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  User, Lock, ShieldCheck, UserPlus, ArrowRight, ChevronLeft,
  Hospital, Building2, Mail, Globe, Share2
} from 'lucide-react';
import InputField from '../components/InputField';
import PasswordField from '../components/PasswordField';
import SelectField from '../components/SelectField';
import PhoneInput from '../components/PhoneInput';
import LocationSelector from '../components/LocationSelector';
import { LogoUpload, DocumentUpload } from '../components/UploadBox';
import PrimaryButton from '../components/PrimaryButton';
import MedicalAuthIllustration from '../components/MedicalAuthIllustration';
import { usePortal } from '../context/PortalContext';

const hospitalTypes = [
  'Multi-Specialty Hospital',
  'General Hospital',
  'Private Hospital',
  'Government Hospital',
  'Clinic',
  'Medical Center',
  'Other',
];

export default function HospitalLogin({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, registerHospital, forgotPassword } = usePortal();
  
  // Dynamic mode: 'login', 'register', or 'forgot'
  const [mode, setMode] = useState(() => {
    if (location.pathname.includes('register')) return 'register';
    if (location.pathname.includes('forgot')) return 'forgot';
    return initialMode;
  });

  const [slideDirection, setSlideDirection] = useState('forward');

  // Login state
  const [loginForm, setLoginForm] = useState({ adminId: 'Rahul Admin', password: 'password123' });
  const [loginErrors, setLoginErrors] = useState({});
  const [loginLoading, setLoginLoading] = useState(false);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  // Registration state
  const [regForm, setRegForm] = useState({
    hospitalName: '',
    hospitalType: '',
    hospitalId: '',
    mobile: '',
    adminName: '',
    email: '',
    password: '',
    confirmPassword: '',
    locationSearch: '',
    country: '',
    state: '',
    city: '',
    area: '',
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoError, setLogoError] = useState('');
  const [docFiles, setDocFiles] = useState([]);
  const [docError, setDocError] = useState('');
  const [regErrors, setRegErrors] = useState({});
  const [regLoading, setRegLoading] = useState(false);

  // Mode Switch Handlers with Animation
  const switchToRegister = () => {
    setSlideDirection('forward');
    setMode('register');
    navigate('/hospital/register');
  };

  const switchToLogin = () => {
    setSlideDirection('back');
    setMode('login');
    navigate('/hospital/login');
  };

  const switchToForgot = () => {
    setSlideDirection('forward');
    setForgotSent(false);
    setForgotEmail('');
    setForgotError('');
    setMode('forgot');
  };

  // Forgot Password Submit
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setForgotError('Please enter your email address or Hospital ID.');
      return;
    }
    setForgotLoading(true);
    setForgotError('');
    try {
      await forgotPassword(forgotEmail.trim());
      setForgotSent(true);
    } catch (err) {
      setForgotError(err.message || 'Unable to submit reset request. Please make sure the backend is running.');
    } finally {
      setForgotLoading(false);
    }
  };

  // Login Submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!loginForm.adminId.trim()) errs.adminId = 'Admin name or hospital ID is required.';
    if (!loginForm.password.trim()) errs.password = 'Password is required.';

    if (Object.keys(errs).length > 0) {
      setLoginErrors(errs);
      return;
    }

    setLoginLoading(true);
    setLoginErrors({});
    try {
      await login(loginForm.adminId.trim(), loginForm.password);
      navigate('/dashboard');
    } catch (err) {
      setLoginErrors({ password: err.message || 'Invalid credentials or backend unreachable.' });
    } finally {
      setLoginLoading(false);
    }
  };

  // Register Submit
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!regForm.hospitalName.trim()) errs.hospitalName = 'Hospital Name is required.';
    if (!regForm.hospitalType) errs.hospitalType = 'Hospital Type is required.';
    if (!regForm.hospitalId.trim()) errs.hospitalId = 'Hospital ID is required.';
    if (!regForm.mobile.trim()) errs.mobile = 'Mobile Number is required.';
    if (!regForm.adminName.trim()) errs.adminName = 'Admin Name is required.';
    if (!regForm.email.trim()) errs.email = 'Email Address is required.';
    if (!regForm.password.trim()) errs.password = 'Password is required.';
    if (regForm.password !== regForm.confirmPassword) errs.confirmPassword = 'Passwords do not match.';

    if (Object.keys(errs).length > 0) {
      setRegErrors(errs);
      return;
    }

    setRegLoading(true);
    setRegErrors({});
    try {
      await registerHospital({
        hospitalName: regForm.hospitalName.trim(),
        hospitalType: regForm.hospitalType,
        hospitalId: regForm.hospitalId.trim(),
        mobile: regForm.mobile.trim(),
        adminName: regForm.adminName.trim(),
        email: regForm.email.trim(),
        password: regForm.password,
        country: regForm.country,
        state: regForm.state,
        city: regForm.city,
        area: regForm.area,
      });
      navigate('/dashboard');
    } catch (err) {
      setRegErrors({ email: err.message || 'Registration failed. Please check the form and backend status.' });
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="auth-split-wrapper">
      <div className={`auth-split-card ${mode === 'register' ? 'auth-split-card--register-fullscreen' : ''}`}>
        {/* Left Side: Medical Blue Vector Illustration Panel (Matching Image 3) */}
        <div className="auth-split-left">
          {/* Central Animated Vector Graphic */}
          <div className="auth-split-left__graphics">
            <MedicalAuthIllustration mode={mode} />
          </div>

          {/* Left Footer: Social Links + Copyright (Matching Image 3) */}
          <div className="auth-split-left__footer">
            <div className="social-icons-group">
              <span className="social-icon-btn" title="Facebook">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
              </span>
              <span className="social-icon-btn" title="LinkedIn">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>
              </span>
              <span className="social-icon-btn" title="Instagram">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </span>
            </div>
            <div>
              © SecurClinic — All rights reserved
            </div>
          </div>
        </div>

        {/* Right Side: Clean White Form Container (Matching Image 3 Layout) */}
        <div className={`auth-split-right ${mode === 'register' ? 'auth-split-right--register' : ''}`}>
          
          {/* Top Official SecurClinic Logo (Only visible in Login & Forgot modes to save space in Register) */}
          {mode !== 'register' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 16 }}>
              <img
                src="/securclinic-logo.png"
                alt="SecurClinic"
                style={{ height: 44, width: 'auto', objectFit: 'contain' }}
              />
            </div>
          )}


          {/* Mode 1: LOGIN FORM (Image 1 Details) */}
          {mode === 'login' && (
            <div className={`auth-slide-container ${slideDirection === 'back' ? 'auth-slide-container--back' : ''}`}>
              <div style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.4px' }}>
                  Sign in
                </h2>
                <p style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>
                  Enter your admin credentials to access your hospital portal.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <InputField
                  label="Admin Name / Hospital ID"
                  placeholder="Rahul Admin"
                  icon={<User size={16} color="#94A3B8" />}
                  value={loginForm.adminId}
                  onChange={e => {
                    setLoginForm(prev => ({ ...prev, adminId: e.target.value }));
                    if (loginErrors.adminId) setLoginErrors(prev => ({ ...prev, adminId: '' }));
                  }}
                  error={loginErrors.adminId}
                  name="adminId"
                  autoComplete="username"
                />

                <div>
                  <PasswordField
                    label="Password"
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={e => {
                      setLoginForm(prev => ({ ...prev, password: e.target.value }));
                      if (loginErrors.password) setLoginErrors(prev => ({ ...prev, password: '' }));
                    }}
                    error={loginErrors.password}
                    name="password"
                    autoComplete="current-password"
                  />
                  <div style={{ textAlign: 'right', marginTop: 6 }}>
                    <button
                      type="button"
                      onClick={switchToForgot}
                      style={{
                        border: 'none',
                        background: 'none',
                        fontSize: 12,
                        color: '#1468EA',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'color 150ms ease'
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                </div>

                <div style={{ marginTop: 10 }}>
                  <PrimaryButton type="submit" loading={loginLoading} showArrow={false} style={{ width: '100%', height: 44, borderRadius: 12, fontSize: 15, fontWeight: 700 }}>
                    Login
                  </PrimaryButton>
                </div>
              </form>

              {/* Toggle Link to Registration (Single Line Alignment & Navigation) */}
              <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13.5, color: '#334155', whiteSpace: 'nowrap' }}>
                <UserPlus size={17} color="#1468EA" style={{ flexShrink: 0 }} />
                <span style={{ fontWeight: 600 }}>New Hospital Admin?</span>
                <button
                  type="button"
                  onClick={switchToRegister}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: '#1468EA',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                    fontSize: 13.5,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    transition: 'color 150ms ease'
                  }}
                >
                  Create Hospital Registration &rarr;
                </button>
              </div>

              <div style={{ marginTop: 32, textAlign: 'center', fontSize: 11.5, color: '#94A3B8' }}>
                © 2025 SecurClinic. All rights reserved.
              </div>
            </div>
          )}

          {/* Mode 3: FORGOT PASSWORD FORM */}
          {mode === 'forgot' && (
            <div className="auth-slide-container">
              {/* Header with Back Button */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
                <button
                  onClick={switchToLogin}
                  style={{
                    border: 'none', background: '#F1F5F9', width: 34, height: 34, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                    color: '#334155', transition: 'all 160ms ease', flexShrink: 0, marginTop: 2
                  }}
                  aria-label="Back to login"
                >
                  <ChevronLeft size={20} strokeWidth={2.5} />
                </button>
                <div>
                  <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                    Reset Password
                  </h2>
                  <p style={{ fontSize: 13, color: '#64748B', marginTop: 4, lineHeight: 1.4 }}>
                    Enter your registered admin email or hospital ID.
                  </p>
                </div>
              </div>

              {!forgotSent ? (
                <form onSubmit={handleForgotSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <InputField
                    label="Admin Email / Hospital ID *"
                    placeholder="Enter email or ID (e.g. Rahul Admin)"
                    icon={<Mail size={16} color="#94A3B8" />}
                    value={forgotEmail}
                    onChange={e => {
                      setForgotEmail(e.target.value);
                      if (forgotError) setForgotError('');
                    }}
                    error={forgotError}
                  />

                  <div style={{ marginTop: 10 }}>
                    <PrimaryButton type="submit" loading={forgotLoading} style={{ width: '100%', height: 44, borderRadius: 12, fontSize: 15, fontWeight: 700 }}>
                      Send Reset Instructions
                    </PrimaryButton>
                  </div>

                  <div style={{ textAlign: 'center', marginTop: 16 }}>
                    <button
                      type="button"
                      onClick={switchToLogin}
                      style={{ border: 'none', background: 'none', color: '#1468EA', fontWeight: 700, cursor: 'pointer', fontSize: 13.5 }}
                    >
                      &larr; Back to Sign in
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px 10px' }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#EFF6FF', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                    <Mail size={28} />
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 8 }}>Check your inbox</h3>
                  <p style={{ fontSize: 13.5, color: '#64748B', lineHeight: 1.5, marginBottom: 24 }}>
                    We sent password reset instructions for <strong>{forgotEmail}</strong>. Please follow the link in the email to set a new password.
                  </p>
                  <PrimaryButton onClick={switchToLogin} style={{ width: '100%', height: 42, borderRadius: 10, fontSize: 14, fontWeight: 700 }}>
                    Return to Sign in
                  </PrimaryButton>
                </div>
              )}

              <div style={{ marginTop: 32, textAlign: 'center', fontSize: 11.5, color: '#94A3B8' }}>
                © 2025 SecurClinic. All rights reserved.
              </div>
            </div>
          )}

          {/* Mode 2: HOSPITAL REGISTRATION FORM (Image 2 Details) */}
          {mode === 'register' && (
            <div className="auth-slide-container">
              {/* Header with Back Button and Logo (Matching Image 2) */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <button
                    onClick={switchToLogin}
                    style={{
                      border: 'none', background: '#F1F5F9', width: 32, height: 32, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                      color: '#334155', transition: 'all 160ms ease', flexShrink: 0, marginTop: 2
                    }}
                    aria-label="Back to login"
                  >
                    <ChevronLeft size={19} strokeWidth={2.5} />
                  </button>
                  <div>
                    <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                      Hospital Registration
                    </h2>
                    <p style={{ fontSize: 12, color: '#64748B', marginTop: 4, lineHeight: 1.4 }}>
                      Enter basic details to create your hospital account.
                    </p>
                  </div>
                </div>
                <img
                  src="/securclinic-logo.png"
                  alt="SecurClinic"
                  style={{ height: 36, width: 'auto', objectFit: 'contain' }}
                />
              </div>

              {/* Registration Form (Image 2 Layout) */}
              <form onSubmit={handleRegisterSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* Row 1: Hospital Name + Hospital Type */}
                <div className="form-grid">
                  <InputField
                    label="Hospital Name *"
                    placeholder="Enter hospital name"
                    icon={<Hospital size={15} />}
                    value={regForm.hospitalName}
                    onChange={e => setRegForm(prev => ({ ...prev, hospitalName: e.target.value }))}
                    error={regErrors.hospitalName}
                  />
                  <SelectField
                    label="Hospital Type *"
                    placeholder="Select hospital type"
                    icon={<Building2 size={15} />}
                    options={hospitalTypes}
                    value={regForm.hospitalType}
                    onChange={e => setRegForm(prev => ({ ...prev, hospitalType: e.target.value }))}
                    error={regErrors.hospitalType}
                  />
                </div>

                {/* Row 2: Hospital ID + Mobile Number */}
                <div className="form-grid">
                  <InputField
                    label="Hospital ID *"
                    placeholder="Enter hospital ID"
                    icon={<Building2 size={15} />}
                    value={regForm.hospitalId}
                    onChange={e => setRegForm(prev => ({ ...prev, hospitalId: e.target.value }))}
                    error={regErrors.hospitalId}
                  />
                  <PhoneInput
                    label="Mobile Number *"
                    value={regForm.mobile}
                    onChange={e => setRegForm(prev => ({ ...prev, mobile: e.target.value }))}
                    error={regErrors.mobile}
                  />
                </div>

                {/* Row 3: Admin Name + Email Address */}
                <div className="form-grid">
                  <InputField
                    label="Admin Name *"
                    placeholder="Enter admin full name"
                    icon={<User size={15} />}
                    value={regForm.adminName}
                    onChange={e => setRegForm(prev => ({ ...prev, adminName: e.target.value }))}
                    error={regErrors.adminName}
                  />
                  <InputField
                    label="Email Address *"
                    placeholder="Enter email address"
                    icon={<Mail size={15} />}
                    type="email"
                    value={regForm.email}
                    onChange={e => setRegForm(prev => ({ ...prev, email: e.target.value }))}
                    error={regErrors.email}
                  />
                </div>

                {/* Row 4: Password + Confirm Password */}
                <div className="form-grid">
                  <PasswordField
                    label="Password *"
                    placeholder="Create password"
                    value={regForm.password}
                    onChange={e => setRegForm(prev => ({ ...prev, password: e.target.value }))}
                    error={regErrors.password}
                  />
                  <PasswordField
                    label="Confirm Password *"
                    placeholder="Confirm password"
                    value={regForm.confirmPassword}
                    onChange={e => setRegForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    error={regErrors.confirmPassword}
                  />
                </div>

                {/* Hospital Location */}
                <div>
                  <LocationSelector
                    searchValue={regForm.locationSearch}
                    onSearchChange={e => setRegForm(prev => ({ ...prev, locationSearch: e.target.value }))}
                    country={regForm.country}
                    onCountryChange={e => setRegForm(prev => ({ ...prev, country: e.target.value }))}
                    state={regForm.state}
                    onStateChange={e => setRegForm(prev => ({ ...prev, state: e.target.value }))}
                    city={regForm.city}
                    onCityChange={e => setRegForm(prev => ({ ...prev, city: e.target.value }))}
                    area={regForm.area}
                    onAreaChange={e => setRegForm(prev => ({ ...prev, area: e.target.value }))}
                    error={regErrors.location}
                  />
                </div>

                {/* Footer Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 16, marginTop: 16 }}>
                  <PrimaryButton type="submit" loading={regLoading} style={{ height: 42, padding: '0 26px', borderRadius: 10, fontSize: 14, fontWeight: 700 }}>
                    Create Hospital Account
                  </PrimaryButton>
                  <button
                    type="button"
                    onClick={switchToLogin}
                    style={{
                      border: '1px solid #CBD5E1', background: '#FFF', color: '#334155',
                      padding: '9px 22px', borderRadius: 10, fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
                      transition: 'all 150ms ease'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
