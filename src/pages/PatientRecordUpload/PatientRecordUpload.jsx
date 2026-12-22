import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Upload, Check, Copy, Activity, Pill, FileText, Receipt,
  QrCode, CreditCard, DollarSign, Calendar, User, ArrowRight, ChevronLeft
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import SelectDropdown from '../../components/ui/SelectDropdown';

export default function PatientRecordUpload() {
  const navigate = useNavigate();
  const { patients, doctors, departments, addPatientRecord } = usePortal();

  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(patients[0]);
  const [selectedRecordType, setSelectedRecordType] = useState('Billings'); // 'Treatment' | 'Prescriptions' | 'Medical Records' | 'Billings'

  // Form State
  const [billingDate, setBillingDate] = useState('15 May 2025');
  const [invoiceNo, setInvoiceNo] = useState('INV-2025-00125');
  const [selectedDept, setSelectedDept] = useState('General Medicine');
  const [selectedDoctor, setSelectedDoctor] = useState('Dr. Rahul Verma');
  const [paymentFor, setPaymentFor] = useState('All Treatments');
  const [totalAmount, setTotalAmount] = useState('2,560.00');
  const [discount, setDiscount] = useState('0.00');
  const [payableAmount, setPayableAmount] = useState('2,560.00');
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' or 'cash'
  const [cashReceived, setCashReceived] = useState('2,560.00');
  const [receivedFrom, setReceivedFrom] = useState('Priya Sharma');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Treatment / Prescription / Medical record specific fields
  const [treatmentNotes, setTreatmentNotes] = useState('Physiotherapy sessions recommended for pain relief.');
  const [diagnosis, setDiagnosis] = useState('Viral Fever');
  const [reportName, setReportName] = useState('Complete Blood Count (CBC)');
  const [reportType, setReportType] = useState('Lab Report');
  const [reportBy, setReportBy] = useState('City Care Diagnostics');

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    (p.patientId && p.patientId.toLowerCase().includes(patientSearch.toLowerCase()))
  );

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText('securclinic@upi');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleFormSubmit = () => {
    const pId = selectedPatient?.id || 'P0012';

    if (selectedRecordType === 'Billings') {
      addPatientRecord(pId, 'Billings', {
        id: invoiceNo,
        date: billingDate,
        visit: paymentFor,
        doctor: selectedDoctor,
        doctorDept: selectedDept,
        amount: `₹${totalAmount}`,
        paidAmount: `₹${payableAmount}`,
        status: 'Paid',
        paymentMethod: paymentMethod === 'online' ? 'UPI' : 'Cash',
        transactionId: paymentMethod === 'online' ? 'UPI/512312345678' : 'CASH-REF-09',
        paymentDate: `${billingDate}, 02:15 PM`,
        billedBy: selectedDoctor,
        notes: paymentNotes || 'Thank you for visiting.',
        billSummary: { consultationFee: 1000, treatmentCharges: 1560, total: 2560 }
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
        endDate: '30 May 2025',
        status: 'Ongoing',
        nextFollowUp: '22 May 2025',
        notes: treatmentNotes
      });
    } else if (selectedRecordType === 'Prescriptions') {
      addPatientRecord(pId, 'Prescriptions', {
        id: `RX-${Math.floor(Math.random() * 9000 + 1000)}`,
        doctor: selectedDoctor,
        doctorDept: selectedDept,
        date: billingDate,
        time: '10:30 AM',
        diagnosis: diagnosis,
        icdCode: 'B34.9',
        followUpDate: '22 May 2025',
        status: 'Active',
        medications: [{ id: 1, name: 'Tab. Paracetamol 650', dosage: '650mg', frequency: 'Twice a day', duration: '5 Days', instructions: 'After meals' }],
        notes: 'Rest and fluid intake.',
        createdBy: selectedDoctor,
        lastUpdated: billingDate
      });
    } else if (selectedRecordType === 'Medical Records') {
      addPatientRecord(pId, 'Medical Records', {
        id: `MR-${Math.floor(Math.random() * 9000 + 1000)}`,
        name: reportName,
        type: reportType,
        date: billingDate,
        uploadedBy: selectedDoctor,
        uploadedByDept: selectedDept,
        description: 'Uploaded record document',
        status: 'Completed',
        collectedAt: reportBy,
        labResults: [],
        lastUpdated: billingDate
      });
    }

    navigate('/patient-history');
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
          onClick={() => navigate('/patient-history')}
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

      {/* 1. Search & Select Patient Section */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>Search & Select Patient</div>
        <div style={{ fontSize: 12, color: '#64748B', marginBottom: 14 }}>Search patient by name, phone number or Patient ID.</div>

        <div className="header-search" style={{ width: '100%', maxWidth: '100%', marginBottom: 14 }}>
          <Search size={15} className="header-search__icon" />
          <input
            type="text"
            className="header-search__input"
            placeholder="Type name, phone number or patient ID (e.g. Shyam, P0011)..."
            value={patientSearch}
            onChange={e => setPatientSearch(e.target.value)}
          />
        </div>

        {/* Horizontal Patient Chip Selector */}
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 6 }}>
          {filteredPatients.slice(0, 6).map(patient => {
            const isSelected = selectedPatient?.id === patient.id;
            return (
              <div
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 14px', borderRadius: 30,
                  border: isSelected ? '1.5px solid #1468EA' : '1px solid #E2E8F0',
                  background: isSelected ? '#EFF6FF' : '#F8FAFC',
                  cursor: 'pointer', flexShrink: 0, transition: 'all 150ms ease'
                }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: isSelected ? '#1468EA' : '#E2E8F0',
                  color: isSelected ? '#fff' : '#475569',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700
                }}>
                  {patient.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: isSelected ? '#1468EA' : '#0F172A' }}>
                    {patient.name}
                  </div>
                  <div style={{ fontSize: 10.5, color: '#64748B' }}>
                    {patient.patientId || patient.id}
                  </div>
                </div>
                {isSelected && <Check size={14} color="#1468EA" strokeWidth={2.5} />}
              </div>
            );
          })}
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
                  onChange={e => setSelectedDept(e.target.value)}
                  options={departments.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
              <div>
                <label className="form-label">Doctor Name</label>
                <SelectDropdown
                  size="small"
                  value={selectedDoctor}
                  onChange={e => setSelectedDoctor(e.target.value)}
                  options={doctors.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              <div>
                <label className="form-label">Payment For *</label>
                <SelectDropdown
                  size="small"
                  value={paymentFor}
                  onChange={e => setPaymentFor(e.target.value)}
                  options={[
                    { value: 'All Treatments', label: 'All Treatments' },
                    { value: 'Consultation Fee', label: 'Consultation Fee' },
                    { value: 'Lab Tests', label: 'Lab Tests' }
                  ]}
                />
              </div>
              <div>
                <label className="form-label">Total Amount (₹) *</label>
                <input type="text" className="form-input" value={totalAmount} onChange={e => { setTotalAmount(e.target.value); setPayableAmount(e.target.value); }} />
              </div>
              <div>
                <label className="form-label">Discount (₹)</label>
                <input type="text" className="form-input" value={discount} onChange={e => setDiscount(e.target.value)} />
              </div>
              <div>
                <label className="form-label">Payable Amount (₹) *</label>
                <input type="text" className="form-input" value={payableAmount} onChange={e => setPayableAmount(e.target.value)} />
              </div>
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
                  onChange={e => setSelectedDoctor(e.target.value)}
                  options={doctors.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
              <div>
                <label className="form-label">Department *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDept}
                  onChange={e => setSelectedDept(e.target.value)}
                  options={departments.map(d => ({ value: d.name, label: d.name }))}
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
                  onChange={e => setSelectedDoctor(e.target.value)}
                  options={doctors.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
              <div>
                <label className="form-label">Department *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDept}
                  onChange={e => setSelectedDept(e.target.value)}
                  options={departments.map(d => ({ value: d.name, label: d.name }))}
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
                <input type="text" className="form-input" value="22 May 2025" />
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
                  onChange={e => setSelectedDoctor(e.target.value)}
                  options={doctors.map(d => ({ value: d.name, label: d.name }))}
                />
              </div>
              <div>
                <label className="form-label">Department *</label>
                <SelectDropdown
                  size="small"
                  value={selectedDept}
                  onChange={e => setSelectedDept(e.target.value)}
                  options={departments.map(d => ({ value: d.name, label: d.name }))}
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
          <div style={{
            border: '2px dashed #CBD5E1', borderRadius: 12, padding: 32, textAlign: 'center',
            background: '#F8FAFC', cursor: 'pointer', transition: 'border 200ms'
          }}>
            <Upload size={32} color="#1468EA" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>
              Drag & drop files here or <span style={{ color: '#1468EA' }}>click to browse</span>
            </div>
            <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>
              Supports: PDF, JPG, PNG (Max 10MB each)
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }}>
          <button className="btn btn--secondary" onClick={() => navigate('/patient-history')}>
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
