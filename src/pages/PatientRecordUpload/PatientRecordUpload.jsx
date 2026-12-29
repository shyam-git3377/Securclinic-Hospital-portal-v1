import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Upload, Copy, Activity, Pill, FileText, Receipt,
  QrCode, CreditCard, DollarSign, Calendar, User, ArrowRight, ChevronLeft, MapPin, Phone, Plus, X
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';

const COMMON_LAB_TESTS = [
  { name: 'Complete Blood Count (CBC)', cost: 500 },
  { name: 'Blood Sugar (Fasting / PP)', cost: 250 },
  { name: 'HbA1c', cost: 600 },
  { name: 'Lipid Profile', cost: 800 },
  { name: 'Liver Function Test (LFT)', cost: 900 },
  { name: 'Kidney Function Test (KFT)', cost: 850 },
  { name: 'Thyroid Profile (T3/T4/TSH)', cost: 750 },
  { name: 'Urine Routine & Microscopy', cost: 300 },
  { name: 'Dengue NS1 Antigen', cost: 650 },
  { name: 'ECG (12-Lead)', cost: 400 },
  { name: 'Chest X-Ray (PA View)', cost: 1200 },
  { name: 'Biopsy / Histopathology', cost: 2500 },
];

const findPatientById = (list, targetId) => {
  if (!list?.length || !targetId) return null;
  return list.find(p => p && (p.id === targetId || p.patientId === targetId)) || null;
};

export default function PatientRecordUpload() {
  const navigate = useNavigate();
  const location = useLocation();
  const { patients, doctors, departments, selectedPatientId, setSelectedPatientId, addPatientRecord } = usePortal();

  const routePatientId = location.state?.patientId || null;
  const appliedRoutePatientRef = useRef(null);
  const appliedInitialDoctorFeeRef = useRef(false);
  const fileInputRef = useRef(null);

  const [selectedPatient, setSelectedPatient] = useState(() =>
    findPatientById(patients, routePatientId || selectedPatientId) || patients[0] || null
  );
  const [selectedRecordType, setSelectedRecordType] = useState('Treatment'); // 'Treatment' | 'Prescriptions' | 'Medical Records' | 'Billings'

  const formatShortDate = (d) =>
    d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const addDays = (dateStr, days) => {
    const parsed = new Date(dateStr);
    const base = isNaN(parsed.getTime()) ? new Date() : parsed;
    const next = new Date(base);
    next.setDate(next.getDate() + days);
    return formatShortDate(next);
  };

  const parseAmount = (val) => {
    const cleaned = String(val || '').replace(/[^0-9.]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  };
  const formatAmount = (num) =>
    Math.max(0, num).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const recalculateBilling = (nextTotal, nextDiscount) => {
    const totalNum = parseAmount(nextTotal);
    const discountNum = parseAmount(nextDiscount);
    const payable = formatAmount(totalNum - discountNum);
    setPayableAmount(payable);
    setCashReceived(payable);
  };

  // Form State (default to today's real date instead of hardcoded May 2025)
  const [billingDate, setBillingDate] = useState(() => formatShortDate(new Date()));
  const [invoiceNo, setInvoiceNo] = useState(() => `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDept, setSelectedDept] = useState('General Medicine');
  const [selectedDoctor, setSelectedDoctor] = useState('Dr. Rahul Verma');
  const [consultationFee, setConsultationFee] = useState('0');
  const [labTests, setLabTests] = useState([]);
  const [customTestName, setCustomTestName] = useState('');
  const [customTestCost, setCustomTestCost] = useState('');
  const [paymentFor, setPaymentFor] = useState('All Treatments');
  const [totalAmount, setTotalAmount] = useState('0.00');
  const [discount, setDiscount] = useState('0.00');
  const [payableAmount, setPayableAmount] = useState('0.00');
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' or 'cash'
  const [cashReceived, setCashReceived] = useState('0.00');

  const syncBillingTotals = (nextPaymentFor, nextConsultFee, nextLabTests, nextDiscount) => {
    const consultNum = nextPaymentFor === 'Lab Tests' ? 0 : parseAmount(nextConsultFee);
    const labTotal = nextPaymentFor === 'Consultation Fee'
      ? 0
      : nextLabTests.reduce((sum, item) => sum + parseAmount(item.cost), 0);
    const totalNum = consultNum + labTotal;
    const discountNum = parseAmount(nextDiscount);
    const formattedTotal = formatAmount(totalNum);
    const formattedPayable = formatAmount(totalNum - discountNum);
    setTotalAmount(formattedTotal);
    setPayableAmount(formattedPayable);
    setCashReceived(formattedPayable);
  };

  useEffect(() => {
    if (appliedInitialDoctorFeeRef.current || !doctors || doctors.length === 0) return;
    const matchedDoc = doctors.find(d => d.name === selectedDoctor) || doctors[0];
    if (!matchedDoc) return;
    appliedInitialDoctorFeeRef.current = true;
    const nextFee = matchedDoc.consultationFee !== undefined && matchedDoc.consultationFee !== null
      ? String(parseAmount(matchedDoc.consultationFee))
      : '0';
    setSelectedDoctor(matchedDoc.name);
    if (matchedDoc.department || matchedDoc.specialty) {
      setSelectedDept(matchedDoc.department || matchedDoc.specialty);
    }
    setConsultationFee(nextFee);
    syncBillingTotals(paymentFor, nextFee, labTests, discount);
  }, [doctors]);

  const departmentOptions = Array.from(
    new Set([
      ...(departments || []).map(d => d.name).filter(Boolean),
      ...(doctors || []).map(d => d.department || d.specialty).filter(Boolean),
    ])
  ).map(name => ({ value: name, label: name }));

  const handleDoctorChange = (nextDoctorName) => {
    setSelectedDoctor(nextDoctorName);
    const docObj = doctors.find(d => d.name === nextDoctorName);
    if (docObj?.department || docObj?.specialty) {
      setSelectedDept(docObj.department || docObj.specialty);
    }
    const nextFee = docObj?.consultationFee !== undefined && docObj?.consultationFee !== null
      ? String(parseAmount(docObj.consultationFee))
      : '0';
    setConsultationFee(nextFee);
    syncBillingTotals(paymentFor, nextFee, labTests, discount);
  };

  const handleDeptChange = (nextDept) => {
    setSelectedDept(nextDept);
    const currentDoc = doctors.find(d => d.name === selectedDoctor);
    const currentDept = currentDoc?.department || currentDoc?.specialty;
    if (!currentDoc || (currentDept && currentDept.toLowerCase() !== nextDept.toLowerCase())) {
      const deptDoc = doctors.find(d => (d.department || d.specialty || '').toLowerCase() === nextDept.toLowerCase());
      if (deptDoc) {
        setSelectedDoctor(deptDoc.name);
        const nextFee = deptDoc.consultationFee !== undefined && deptDoc.consultationFee !== null
          ? String(parseAmount(deptDoc.consultationFee))
          : '0';
        setConsultationFee(nextFee);
        syncBillingTotals(paymentFor, nextFee, labTests, discount);
      }
    }
  };

  const handleTogglePresetLabTest = (preset) => {
    const exists = labTests.some(t => t.name.toLowerCase() === preset.name.toLowerCase());
    const nextTests = exists
      ? labTests.filter(t => t.name.toLowerCase() !== preset.name.toLowerCase())
      : [...labTests, { id: `LT-${Date.now()}-${Math.floor(Math.random() * 999)}`, name: preset.name, cost: String(preset.cost) }];
    setLabTests(nextTests);
    syncBillingTotals(paymentFor, consultationFee, nextTests, discount);
  };

  const handleAddCustomLabTest = () => {
    const trimmedName = customTestName.trim();
    if (!trimmedName) return;
    const costNum = parseAmount(customTestCost);
    const nextTests = [
      ...labTests,
      { id: `LT-${Date.now()}-${Math.floor(Math.random() * 999)}`, name: trimmedName, cost: String(costNum) }
    ];
    setLabTests(nextTests);
    setCustomTestName('');
    setCustomTestCost('');
    syncBillingTotals(paymentFor, consultationFee, nextTests, discount);
  };

  const handleUpdateLabTestCost = (id, nextCost) => {
    const nextTests = labTests.map(t => (t.id === id ? { ...t, cost: nextCost } : t));
    setLabTests(nextTests);
    syncBillingTotals(paymentFor, consultationFee, nextTests, discount);
  };

  const handleRemoveLabTest = (id) => {
    const nextTests = labTests.filter(t => t.id !== id);
    setLabTests(nextTests);
    syncBillingTotals(paymentFor, consultationFee, nextTests, discount);
  };
  const [receivedFrom, setReceivedFrom] = useState(() => {
    const initial = findPatientById(patients, routePatientId || selectedPatientId) || patients[0];
    return initial?.name || '';
  });
  const [paymentNotes, setPaymentNotes] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [fileError, setFileError] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const formatFileSize = (bytes) => {
    if (!bytes && bytes !== 0) return '—';
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const handleFilesSelected = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const allowedExt = /\.(pdf|jpe?g|png)$/i;
    const maxBytes = 10 * 1024 * 1024;
    const accepted = [];
    const rejected = [];

    Array.from(fileList).forEach((file) => {
      const validType = allowedExt.test(file.name) || ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type);
      if (!validType) {
        rejected.push(`${file.name} (only PDF, JPG, PNG allowed)`);
        return;
      }
      if (file.size > maxBytes) {
        rejected.push(`${file.name} (exceeds 10MB limit)`);
        return;
      }
      accepted.push({
        id: `FILE-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
        name: file.name,
        size: file.size,
        fileSize: formatFileSize(file.size),
        fileType: file.name.toLowerCase().endsWith('.pdf') ? 'PDF Document' : 'Image Document',
        mimeType: file.type,
        file,
      });
    });

    if (accepted.length > 0) {
      setUploadedFiles(prev => [...prev, ...accepted]);
    }
    setFileError(rejected.length > 0 ? `Skipped: ${rejected.join(', ')}` : '');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (id) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  // Treatment / Prescription / Medical record specific fields
  const [treatmentNotes, setTreatmentNotes] = useState('Physiotherapy sessions recommended for pain relief.');
  const [diagnosis, setDiagnosis] = useState('Viral Fever');
  const [followUpDate, setFollowUpDate] = useState(() => addDays(formatShortDate(new Date()), 7));
  const [reportName, setReportName] = useState('Complete Blood Count (CBC)');
  const [reportType, setReportType] = useState('Lab Report');
  const [reportBy, setReportBy] = useState('City Care Diagnostics');

  useEffect(() => {
    if (!patients || patients.length === 0) return;
    if (routePatientId && appliedRoutePatientRef.current !== routePatientId) {
      const matched = findPatientById(patients, routePatientId);
      if (matched) {
        appliedRoutePatientRef.current = routePatientId;
        setSelectedPatient(matched);
        setSelectedPatientId(matched.id);
        setReceivedFrom(matched.name || '');
        return;
      }
    }
    if (!selectedPatient) {
      const fallback = findPatientById(patients, selectedPatientId) || patients[0];
      if (fallback) {
        setSelectedPatient(fallback);
        setReceivedFrom(fallback.name || '');
      }
    }
  }, [patients, routePatientId, selectedPatientId, selectedPatient, setSelectedPatientId]);

  const getHistoryBackState = (tabKey) => {
    const targetId = selectedPatient?.id || routePatientId || selectedPatientId;
    if (!targetId) return undefined;
    return {
      mode: 'detail',
      patientId: targetId,
      ...(tabKey ? { activeTab: tabKey } : {})
    };
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText('securclinic@upi');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleFormSubmit = () => {
    if (submitting) return;
    setSubmitting(true);
    const pId = selectedPatient?.id || 'P0011';
    const resolvedFollowUp = followUpDate.trim() || addDays(billingDate, 7);
    const endDateVal = addDays(billingDate, 15);
    const nowLabel = `${billingDate}, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const fileAttachments = uploadedFiles.map(f => ({
      name: f.name,
      fileSize: f.fileSize,
      fileType: f.fileType,
    }));

    if (selectedRecordType === 'Billings') {
      const totalNum = parseAmount(totalAmount);
      const discountNum = parseAmount(discount);
      const payableNum = Math.max(0, totalNum - discountNum);
      const consultFeeNum = paymentFor === 'Lab Tests' ? 0 : parseAmount(consultationFee);
      const activeLabItems = paymentFor === 'Consultation Fee'
        ? []
        : labTests.map(t => ({ description: t.name, cost: parseAmount(t.cost) }));
      const invoiceItems = [
        ...(consultFeeNum > 0 ? [{ description: `Consultation Fee (${selectedDoctor})`, cost: consultFeeNum }] : []),
        ...activeLabItems,
      ];
      if (invoiceItems.length === 0 && totalNum > 0) {
        invoiceItems.push({ description: paymentFor, cost: totalNum });
      }
      addPatientRecord(pId, 'Billings', {
        id: invoiceNo,
        invoiceNumber: invoiceNo,
        date: billingDate,
        dueDate: billingDate,
        visit: paymentFor,
        doctor: selectedDoctor,
        doctorDept: selectedDept,
        consultationFee: consultFeeNum,
        labTests: activeLabItems,
        items: invoiceItems,
        amount: totalNum,
        discount: discountNum,
        paidAmount: payableNum,
        totalAmount: payableNum,
        status: 'Paid',
        paymentMethod: paymentMethod === 'online' ? 'UPI' : 'Cash',
        transactionId: paymentMethod === 'online' ? `UPI/${Date.now().toString().slice(-12)}` : `CASH-${Date.now().toString().slice(-6)}`,
        paymentDate: nowLabel,
        billedBy: selectedDoctor,
        receivedFrom: receivedFrom || selectedPatient?.name || '',
        notes: paymentNotes || 'Thank you for visiting.',
        billSummary: { total: totalNum, discount: discountNum, payable: payableNum },
        ...(fileAttachments.length > 0 ? { attachments: fileAttachments } : {})
      });
    } else if (selectedRecordType === 'Treatment') {
      addPatientRecord(pId, 'Treatment', {
        id: `TRT-${Math.floor(Math.random() * 900 + 100)}`,
        name: 'General Treatment Session',
        subName: 'Therapy & Medication',
        condition: 'General Care',
        doctor: selectedDoctor,
        doctorDept: selectedDept,
        startDate: billingDate,
        startedOn: billingDate,
        endDate: endDateVal,
        status: 'Ongoing',
        nextFollowUp: resolvedFollowUp,
        notes: treatmentNotes,
        treatmentNotes: treatmentNotes,
        lastUpdated: nowLabel,
        updatedBy: selectedDoctor,
        ...(fileAttachments.length > 0 ? { attachments: fileAttachments } : {})
      });
    } else if (selectedRecordType === 'Prescriptions') {
      addPatientRecord(pId, 'Prescriptions', {
        id: `RX-${Math.floor(Math.random() * 9000 + 1000)}`,
        doctor: selectedDoctor,
        doctorDept: selectedDept,
        date: billingDate,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        diagnosis: diagnosis,
        icdCode: 'B34.9',
        followUpDate: resolvedFollowUp,
        status: 'Active',
        medications: [{ id: 1, name: 'Tab. Paracetamol 650', dosage: '650mg', frequency: 'Twice a day', duration: '5 Days', instructions: 'After meals' }],
        notes: 'Rest and fluid intake.',
        createdBy: selectedDoctor,
        lastUpdated: nowLabel,
        ...(fileAttachments.length > 0 ? { attachments: fileAttachments } : {})
      });
    } else if (selectedRecordType === 'Medical Records') {
      addPatientRecord(pId, 'Medical Records', {
        id: `MR-${Math.floor(Math.random() * 9000 + 1000)}`,
        name: reportName,
        title: reportName,
        type: reportType,
        category: reportType,
        date: billingDate,
        uploadedBy: selectedDoctor,
        uploadedByDept: selectedDept,
        description: 'Uploaded record document',
        status: 'Completed',
        collectedAt: reportBy,
        labResults: [],
        lastUpdated: nowLabel,
        ...(fileAttachments.length > 0 ? {
          attachments: fileAttachments,
          fileSize: fileAttachments[0].fileSize,
          fileType: fileAttachments[0].fileType,
        } : {})
      });
    }

    const targetTabMap = {
      Treatment: 'treatments',
      Prescriptions: 'prescriptions',
      'Medical Records': 'records',
      Billings: 'billing'
    };
    navigate('/patient-history', { state: getHistoryBackState(targetTabMap[selectedRecordType]) });
  };

  const recordTypeCards = [
    { key: 'Treatment', title: 'Treatment', desc: 'Upload treatment details', icon: Activity },
    { key: 'Prescriptions', title: 'Prescriptions', desc: 'Upload prescriptions', icon: Pill },
    { key: 'Medical Records', title: 'Medical Records', desc: 'Upload medical reports', icon: FileText },
    { key: 'Billings', title: 'Billings', desc: 'Upload billing details', icon: Receipt },
  ];

  return (
    <div className="page-content" style={{ padding: '24px 32px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <button
          onClick={() => navigate('/patient-history', { state: getHistoryBackState() })}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            color: '#0F172A',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 160ms ease'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = '#1468EA';
            e.currentTarget.style.transform = 'translateX(-3px)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = '#0F172A';
            e.currentTarget.style.transform = 'translateX(0)';
          }}
          title="Back to Patient History"
        >
          <ChevronLeft size={24} strokeWidth={2.6} />
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', margin: 0 }}>Upload Patient Record</h1>
      </div>

      {/* 1. Selected Patient Profile Header Card (matching Patient History) */}
      <div className="card" style={{ padding: 24, display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, marginBottom: 20 }}>
        {/* Left Patient Info */}
        <div style={{ display: 'flex', gap: 20 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#EFF6FF', color: '#1468EA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, flexShrink: 0 }}>
            {selectedPatient?.name ? selectedPatient.name.split(' ').map(n => n[0]).join('') : 'PT'}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: 0 }}>{selectedPatient?.name || '—'}</h2>
              <span className="badge badge--success">● {selectedPatient?.status || 'Active'}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 14, fontSize: 12.5, color: '#475569' }}>
              <div>
                <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>Patient ID</div>
                <div style={{ fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{selectedPatient?.patientId || selectedPatient?.id || '—'}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>Age / Gender</div>
                <div style={{ fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{selectedPatient?.age ?? '—'} Years / {selectedPatient?.gender || '—'}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>Phone Number</div>
                <div style={{ fontWeight: 700, color: '#1468EA', marginTop: 2 }}>{selectedPatient?.phone || '—'}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>Email Address</div>
                <div style={{ fontWeight: 700, color: '#0F172A', marginTop: 2 }}>{selectedPatient?.email || '—'}</div>
              </div>
            </div>

            <div style={{ marginTop: 12, fontSize: 12.5, color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={14} color="#94A3B8" /> {selectedPatient?.address || '—'}
            </div>
          </div>
        </div>

        {/* Right Emergency Contact Card */}
        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#1468EA', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Phone size={14} /> Emergency Contact
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>
            {selectedPatient?.emergencyContactName || 'Not Specified'}
          </div>
          <div style={{ fontSize: 12, color: '#1468EA', fontWeight: 600, marginTop: 2 }}>
            {selectedPatient?.emergencyPhone || '—'}
          </div>

          <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 11.5, borderTop: '1px solid #E2E8F0', paddingTop: 8 }}>
            <div>
              <span style={{ color: '#64748B' }}>Blood: </span>
              <div style={{ fontWeight: 700, color: '#0F172A' }}>{selectedPatient?.blood || '—'}</div>
            </div>
            <div>
              <span style={{ color: '#64748B' }}>Allergies: </span>
              <div style={{ fontWeight: 700, color: '#0F172A' }}>{selectedPatient?.allergies || 'None'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Choose Record Type to Upload (4 Category Cards) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {recordTypeCards.map(item => {
          const isSelected = selectedRecordType === item.key;
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              onClick={() => setSelectedRecordType(item.key)}
              style={{
                padding: '16px 20px', borderRadius: 14,
                border: isSelected ? '2px solid #1468EA' : '1px solid #E2E8F0',
                background: isSelected ? '#EFF6FF' : '#FFFFFF',
                boxShadow: isSelected ? '0 4px 14px rgba(20, 104, 234, 0.12)' : '0 1px 3px rgba(0,0,0,0.03)',
                cursor: 'pointer', transition: 'all 180ms ease',
                display: 'flex', alignItems: 'center', gap: 14
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: isSelected ? '#1468EA' : '#F1F5F9',
                color: isSelected ? '#FFFFFF' : '#475569',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Icon size={22} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: isSelected ? '#1468EA' : '#0F172A' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
                  {item.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Dynamic Upload Form based on Selected Category */}
      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', marginBottom: 20 }}>
          {selectedRecordType === 'Billings' && 'Upload Billing & Invoices Details'}
          {selectedRecordType === 'Treatment' && 'Upload Treatment & Clinical Notes'}
          {selectedRecordType === 'Prescriptions' && 'Upload Prescription & Medications'}
          {selectedRecordType === 'Medical Records' && 'Upload Diagnostic Lab / Scan Report'}
        </div>

        {/* FORM 1: BILLINGS */}
        {selectedRecordType === 'Billings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              <div>
                <label className="form-label">Billing Date *</label>
                <input type="text" className="form-input" value={billingDate} onChange={e => setBillingDate(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Invoice / Bill No. *</label>
                <input type="text" className="form-input" value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Department</label>
                <SelectDropdown
                  size="small"
                  value={selectedDept}
                  onChange={e => handleDeptChange(e.target.value)}
                  options={departmentOptions}
                />
              </div>
              <div>
                <label className="form-label">Doctor Name</label>
                <SelectDropdown
                  size="small"
                  value={selectedDoctor}
                  onChange={e => handleDoctorChange(e.target.value)}
                  options={doctors.map(d => ({
                    value: d.name,
                    label: `${d.name}${d.consultationFee ? ` (₹${parseAmount(d.consultationFee)})` : ''}`
                  }))}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              <div>
                <label className="form-label">Payment For *</label>
                <SelectDropdown
                  size="small"
                  value={paymentFor}
                  onChange={e => {
                    const nextFor = e.target.value;
                    setPaymentFor(nextFor);
                    syncBillingTotals(nextFor, consultationFee, labTests, discount);
                  }}
                  options={[
                    { value: 'All Treatments', label: 'All Treatments' },
                    { value: 'Consultation Fee', label: 'Consultation Fee' },
                    { value: 'Lab Tests', label: 'Lab Tests' }
                  ]}
                />
              </div>
              <div>
                <label className="form-label">Total Amount (₹) *</label>
                <input
                  type="text"
                  className="form-input"
                  value={totalAmount}
                  onChange={e => {
                    const nextTotal = e.target.value;
                    setTotalAmount(nextTotal);
                    recalculateBilling(nextTotal, discount);
                  }}
                />
              </div>
              <div>
                <label className="form-label">Discount (₹)</label>
                <input
                  type="text"
                  className="form-input"
                  value={discount}
                  onChange={e => {
                    const nextDiscount = e.target.value;
                    setDiscount(nextDiscount);
                    recalculateBilling(totalAmount, nextDiscount);
                  }}
                />
              </div>
              <div>
                <label className="form-label">Payable Amount (₹) *</label>
                <input type="text" className="form-input" value={payableAmount} onChange={e => setPayableAmount(e.target.value)} />
              </div>
            </div>

            {/* Consultation Fee & Lab Tests Breakdown */}
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {paymentFor !== 'Lab Tests' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: 16, alignItems: 'end' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>Doctor Consultation Fee</div>
                    <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
                      Auto-loaded from <strong>{selectedDoctor}</strong> ({selectedDept})
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Consultation Fee (₹)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={consultationFee}
                      onChange={e => {
                        const nextFee = e.target.value;
                        setConsultationFee(nextFee);
                        syncBillingTotals(paymentFor, nextFee, labTests, discount);
                      }}
                    />
                  </div>
                </div>
              )}

              {paymentFor !== 'Consultation Fee' && (
                <div style={{
                  borderTop: paymentFor === 'All Treatments' ? '1px solid #E2E8F0' : 'none',
                  paddingTop: paymentFor === 'All Treatments' ? 14 : 0,
                  display: 'flex', flexDirection: 'column', gap: 12
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>Lab Tests</div>
                      <div style={{ fontSize: 11.5, color: '#64748B' }}>Select common lab tests below or enter a custom test.</div>
                    </div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1468EA' }}>
                      Lab Total: ₹ {formatAmount(labTests.reduce((sum, t) => sum + parseAmount(t.cost), 0))}
                    </div>
                  </div>

                  {/* Quick-select Lab Test Chips */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {COMMON_LAB_TESTS.map(preset => {
                      const isAdded = labTests.some(t => t.name.toLowerCase() === preset.name.toLowerCase());
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => handleTogglePresetLabTest(preset)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 20,
                            border: isAdded ? '1.5px solid #1468EA' : '1px solid #CBD5E1',
                            background: isAdded ? '#EFF6FF' : '#FFFFFF',
                            color: isAdded ? '#1468EA' : '#334155',
                            fontSize: 12,
                            fontWeight: isAdded ? 700 : 500,
                            cursor: 'pointer',
                            transition: 'all 150ms ease'
                          }}
                        >
                          {preset.name} · ₹{preset.cost}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Lab Test Entry */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px auto', gap: 10, alignItems: 'end' }}>
                    <div>
                      <label className="form-label">Enter Custom Lab Test</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Vitamin D, MRI Brain..."
                        value={customTestName}
                        onChange={e => setCustomTestName(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomLabTest();
                          }
                        }}
                      />
                    </div>
                    <div>
                      <label className="form-label">Cost (₹)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 500"
                        value={customTestCost}
                        onChange={e => setCustomTestCost(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomLabTest();
                          }
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={handleAddCustomLabTest}
                      style={{ height: 42, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <Plus size={15} /> Add Test
                    </button>
                  </div>

                  {/* Selected / Entered Lab Tests List */}
                  {labTests.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {labTests.map(test => (
                        <div
                          key={test.id}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 140px auto',
                            gap: 10,
                            alignItems: 'center',
                            background: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            borderRadius: 8,
                            padding: '8px 12px'
                          }}
                        >
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{test.name}</div>
                          <input
                            type="text"
                            className="form-input"
                            style={{ height: 34, fontSize: 12.5 }}
                            value={test.cost}
                            onChange={e => handleUpdateLabTestCost(test.id, e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveLabTest(test.id)}
                            title="Remove test"
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#EF4444',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              padding: 4
                            }}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="form-label">Payment Method *</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
                <label style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16,
                  background: paymentMethod === 'online' ? '#EFF6FF' : '#F8FAFC',
                  border: paymentMethod === 'online' ? '2px solid #1468EA' : '1px solid #E2E8F0',
                  borderRadius: 10, cursor: 'pointer'
                }}>
                  <input type="radio" name="payMethod" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} style={{ marginTop: 2 }} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>Online Payment (UPI / QR)</div>
                    <div style={{ fontSize: 11.5, color: '#64748B' }}>Scan QR code to pay</div>
                  </div>
                </label>

                <label style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16,
                  background: paymentMethod === 'cash' ? '#EFF6FF' : '#F8FAFC',
                  border: paymentMethod === 'cash' ? '2px solid #1468EA' : '1px solid #E2E8F0',
                  borderRadius: 10, cursor: 'pointer'
                }}>
                  <input type="radio" name="payMethod" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} style={{ marginTop: 2 }} />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>Cash Payment</div>
                    <div style={{ fontSize: 11.5, color: '#64748B' }}>Enter received cash details</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Dynamic UI based on payment method */}
            {paymentMethod === 'online' ? (
              <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 20, alignItems: 'center' }}>
                {/* SVG QR Code */}
                <div style={{ width: 160, height: 160, background: '#FFFFFF', padding: 12, borderRadius: 12, border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="130" height="130" viewBox="0 0 100 100">
                    <rect width="100" height="100" fill="white" />
                    <rect x="10" y="10" width="30" height="30" fill="black" />
                    <rect x="15" y="15" width="20" height="20" fill="white" />
                    <rect x="20" y="20" width="10" height="10" fill="black" />
                    <rect x="60" y="10" width="30" height="30" fill="black" />
                    <rect x="65" y="15" width="20" height="20" fill="white" />
                    <rect x="70" y="20" width="10" height="10" fill="black" />
                    <rect x="10" y="60" width="30" height="30" fill="black" />
                    <rect x="15" y="65" width="20" height="20" fill="white" />
                    <rect x="20" y="70" width="10" height="10" fill="black" />
                    <rect x="45" y="45" width="15" height="15" fill="black" />
                    <rect x="65" y="65" width="20" height="20" fill="black" />
                  </svg>
                </div>

                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>Scan to Pay</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <span style={{ fontSize: 12, color: '#64748B' }}>UPI ID: <strong>securclinic@upi</strong></span>
                    <button onClick={handleCopyUpi} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#1468EA' }} title="Copy UPI ID">
                      <Copy size={13} />
                    </button>
                    {copiedUpi && <span style={{ fontSize: 11, color: '#7C3AED', fontWeight: 600 }}>Copied!</span>}
                  </div>
                  <div style={{ marginTop: 14, fontSize: 13, color: '#64748B' }}>Amount To Pay</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#1468EA' }}>₹ {payableAmount}</div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 20 }}>
                <div>
                  <label className="form-label">Cash Received (₹)</label>
                  <input type="text" className="form-input" value={cashReceived} onChange={e => setCashReceived(e.target.value)} />
                </div>
                <div>
                  <label className="form-label">Received From</label>
                  <input type="text" className="form-input" value={receivedFrom} onChange={e => setReceivedFrom(e.target.value)} />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Payment Notes (Optional)</label>
                  <input type="text" className="form-input" placeholder="Enter any notes about the payment..." value={paymentNotes} onChange={e => setPaymentNotes(e.target.value)} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* FORM 2: TREATMENT */}
        {selectedRecordType === 'Treatment' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Date of Visit / Record *</label>
                <input type="text" className="form-input" value={billingDate} onChange={e => setBillingDate(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Doctor Name *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDoctor}
                  onChange={e => handleDoctorChange(e.target.value)}
                  options={doctors.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
              <div>
                <label className="form-label">Department *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDept}
                  onChange={e => handleDeptChange(e.target.value)}
                  options={departmentOptions}
                />
              </div>
            </div>

            <div>
              <label className="form-label">Treatment Details / Notes *</label>
              <textarea className="form-textarea" rows={4} value={treatmentNotes} onChange={e => setTreatmentNotes(e.target.value)} />
            </div>
          </div>
        )}

        {/* FORM 3: PRESCRIPTIONS */}
        {selectedRecordType === 'Prescriptions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Prescription Date *</label>
                <input type="text" className="form-input" value={billingDate} onChange={e => setBillingDate(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Doctor Name *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDoctor}
                  onChange={e => handleDoctorChange(e.target.value)}
                  options={doctors.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
              <div>
                <label className="form-label">Department *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDept}
                  onChange={e => handleDeptChange(e.target.value)}
                  options={departmentOptions}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Visit Type</label>
                <SelectDropdown
                  size="small"
                  placeholder="Consultation"
                  defaultValue="Consultation"
                  options={[
                    { value: 'Consultation', label: 'Consultation' },
                    { value: 'Follow-up', label: 'Follow-up' }
                  ]}
                />
              </div>
              <div>
                <label className="form-label">Diagnosis (Optional)</label>
                <input type="text" className="form-input" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Follow Up Date (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 04 Jan 2027"
                  value={followUpDate}
                  onChange={e => setFollowUpDate(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* FORM 4: MEDICAL RECORDS */}
        {selectedRecordType === 'Medical Records' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Record Date *</label>
                <input type="text" className="form-input" value={billingDate} onChange={e => setBillingDate(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Doctor Name *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDoctor}
                  onChange={e => handleDoctorChange(e.target.value)}
                  options={doctors.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
              <div>
                <label className="form-label">Department *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDept}
                  onChange={e => handleDeptChange(e.target.value)}
                  options={departmentOptions}
                />
              </div>
              <div>
                <label className="form-label">Record Type *</label>
                <SelectDropdown
                  size="small"
                  value={reportType}
                  onChange={e => setReportType(e.target.value)}
                  options={[
                    { value: 'Lab Report', label: 'Lab Report' },
                    { value: 'Imaging', label: 'Imaging' },
                    { value: 'Document', label: 'Document' }
                  ]}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Report Name *</label>
                <input type="text" className="form-input" value={reportName} onChange={e => setReportName(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Report By (Clinic / Hospital)</label>
                <input type="text" className="form-input" value={reportBy} onChange={e => setReportBy(e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {/* Drag & Drop File Upload Box */}
        <div style={{ marginTop: 24, marginBottom: 24 }}>
          <label className="form-label" style={{ marginBottom: 8 }}>Upload Files (Reports / Documents)</label>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            style={{ display: 'none' }}
            onChange={e => handleFilesSelected(e.target.files)}
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => {
              e.preventDefault();
              setIsDraggingFiles(true);
            }}
            onDragLeave={e => {
              e.preventDefault();
              setIsDraggingFiles(false);
            }}
            onDrop={e => {
              e.preventDefault();
              setIsDraggingFiles(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            style={{
              border: `2px dashed ${isDraggingFiles ? '#1468EA' : '#CBD5E1'}`,
              borderRadius: 12,
              padding: 32,
              textAlign: 'center',
              background: isDraggingFiles ? '#EFF6FF' : '#F8FAFC',
              cursor: 'pointer',
              transition: 'all 200ms ease',
              userSelect: 'none'
            }}
          >
            <Upload size={32} color="#1468EA" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>
              Drag & drop files here or <span style={{ color: '#1468EA', textDecoration: 'underline' }}>click to browse</span>
            </div>
            <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>
              Supports: PDF, JPG, PNG (Max 10MB each)
            </div>
          </div>

          {fileError && (
            <div style={{ marginTop: 8, fontSize: 12, color: '#DC2626', fontWeight: 600 }}>
              {fileError}
            </div>
          )}

          {uploadedFiles.length > 0 && (
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {uploadedFiles.map(file => (
                <div
                  key={file.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: 8
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <FileText size={16} color="#1468EA" style={{ flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {file.name}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748B' }}>
                        {file.fileType} · {file.fileSize}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      handleRemoveFile(file.id);
                    }}
                    title="Remove file"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#EF4444',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: 4
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }}>
          <button className="btn btn--secondary" onClick={() => navigate('/patient-history', { state: getHistoryBackState() })}>
            Cancel
          </button>
          <button className="btn btn--primary" onClick={handleFormSubmit}>
            Upload {selectedRecordType === 'Billings' ? 'Billing Record' : selectedRecordType === 'Prescriptions' ? 'Prescription' : selectedRecordType === 'Medical Records' ? 'Medical Record' : 'Record'}
          </button>
        </div>
      </div>
    </div>
  );
}
