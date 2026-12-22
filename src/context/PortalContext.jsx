import React, { createContext, useContext, useState } from 'react';
import {
  currentUser as initialCurrentUser,
  patients as initialPatients,
  doctors as initialDoctors,
  departments as initialDepartments,
  appointments as initialAppointments,
  users as initialUsers,
  dashboardStats as initialDashboardStats,
  hospitalInfo as initialHospitalInfo,
  backupHistory as initialBackupHistory
} from '../data/mockData';

const PortalContext = createContext();

// Sample initial detailed records for default patient Priya Sharma (P0012 / PAT-1001)
const initialPatientRecords = {
  'P0011': {
    overview: {
      totalAppointments: 7,
      doctorsVisited: 3,
      totalVisits: 7,
      lastVisit: '04 Sep 2026',
      lastDoctor: 'Dr. Arjun Patel',
      analytics: {
        recoveryScore: '94%',
        wavePath: 'M 35 145 C 100 120, 130 65, 220 65 C 310 65, 340 125, 430 125 C 520 125, 550 65, 640 65 C 700 65, 730 18, 765 18',
        areaPath: 'M 35 145 C 100 120, 130 65, 220 65 C 310 65, 340 125, 430 125 C 520 125, 550 65, 640 65 C 700 65, 730 18, 765 18 L 765 175 L 35 175 Z',
        chartPoints: [
          { x: 35,  y: 145, pct: '72%', date: '15 Apr 2026', treatment: 'Cardiovascular Risk Assessment', doctor: 'Dr. Arjun Patel' },
          { x: 155, y: 78,  pct: '78%', date: '01 May 2026', treatment: 'Pulmonary Care & SpO2 Sync', doctor: 'Dr. Rahul Verma' },
          { x: 275, y: 80,  pct: '82%', date: '15 May 2026', treatment: 'Endocrinology & Glucose Monitoring', doctor: 'Dr. Meena Iyer' },
          { x: 395, y: 120, pct: '86%', date: '01 Jun 2026', treatment: 'Orthopedic Rehabilitation Therapy', doctor: 'Dr. Rajesh Sharma' },
          { x: 515, y: 110, pct: '90%', date: '15 Jul 2026', treatment: 'Gastroenterology Evaluation', doctor: 'Dr. Ananya Sen' },
          { x: 635, y: 66,  pct: '92%', date: '01 Aug 2026', treatment: 'Neurological Follow-up Audit', doctor: 'Dr. Vikram Malhotra' },
          { x: 765, y: 18,  pct: '94%', date: '04 Sep 2026', treatment: 'Dermatology & Final Recovery Clearance', doctor: 'Dr. Sunita Rao' }
        ]
      },
      doctorsVisitedList: [
        { id: 'D001', name: 'Dr. Arjun Patel', department: 'Cardiology', date: '04 Sep 2026', label: 'Last Visit' },
        { id: 'D002', name: 'Dr. Rahul Verma', department: 'General Medicine', date: '15 Aug 2026', label: 'Last Visit' },
        { id: 'D003', name: 'Dr. Meena Iyer', department: 'Endocrinology', date: '10 May 2026', label: 'Last Visit' }
      ],
      recentAppointments: [
        { date: 'SEP 04', fullDate: '04 Sep 2026, 09:30 AM', doctor: 'Dr. Arjun Patel', department: 'Cardiology', status: 'Confirmed' },
        { date: 'AUG 15', fullDate: '15 Aug 2026, 11:00 AM', doctor: 'Dr. Rahul Verma', department: 'General Medicine', status: 'Completed' },
        { date: 'AUG 01', fullDate: '01 Aug 2026, 10:15 AM', doctor: 'Dr. Arjun Patel', department: 'Cardiology', status: 'Completed' },
        { date: 'JUL 15', fullDate: '15 Jul 2026, 02:00 PM', doctor: 'Dr. Ananya Sen', department: 'Gastroenterology', status: 'Completed' },
        { date: 'JUN 01', fullDate: '01 Jun 2026, 04:30 PM', doctor: 'Dr. Rajesh Sharma', department: 'Orthopedics', status: 'Completed' },
        { date: 'MAY 15', fullDate: '15 May 2026, 02:00 PM', doctor: 'Dr. Meena Iyer', department: 'Endocrinology', status: 'Completed' },
        { date: 'MAY 01', fullDate: '01 May 2026, 11:00 AM', doctor: 'Dr. Rahul Verma', department: 'Pulmonology', status: 'Completed' }
      ],
      quickSummary: [
        'Patient Shyam Sundar undergoing cardiac & vital recovery management.',
        'BP levels stable at 118/76 mmHg. Excellent ECG recovery trend.',
        'Lipid profile optimal. Continued Telmisartan & Atorvastatin regimen.',
        'Advised 30-min daily exercise and low sodium cardio diet.'
      ]
    },
    treatments: [
      {
        id: 'TRT-201',
        name: 'Cardiovascular Risk Assessment',
        subName: 'Preventive Cardiology',
        condition: 'Hypertension Checkup',
        doctor: 'Dr. Arjun Patel',
        doctorDept: 'Cardiology',
        doctorReg: 'Reg. No. CAR-8821',
        startDate: '15 Aug 2026',
        endDate: '15 Sep 2026',
        status: 'Ongoing',
        nextFollowUp: '04 Sep 2026',
        frequency: 'Monthly checkup',
        plannedDuration: '4 Weeks',
        startedOn: '15 Aug 2026',
        notes: 'Routine lipid & ECG monitoring.',
        treatmentNotes: 'Patient Shyam Sundar came for routine cardiac checkup. BP levels monitored regularly with positive trend.',
        therapyPlan: ['ECG monitoring', 'BP tracking', 'Low sodium diet', 'Light cardio exercise'],
        progressSummary: { title: 'Excellent Progress', desc: 'Vitals stable and heart rhythm normal.', history: [{ date: '15 Aug', level: 7 }, { date: '25 Aug', level: 4 }, { date: '04 Sep', level: 2 }] },
        doctorRemarks: 'BP well controlled. Continue daily morning walk and medication.',
        lastUpdated: '04 Sep 2026, 09:30 AM',
        updatedBy: 'Dr. Arjun Patel'
      },
      {
        id: 'TRT-202',
        name: 'Lipid Profile & Vascular Optimization',
        subName: 'Cardio-Metabolic Care',
        condition: 'Cholesterol & Lipid Control',
        doctor: 'Dr. Arjun Patel',
        doctorDept: 'Cardiology',
        doctorReg: 'Reg. No. CAR-8821',
        startDate: '10 Aug 2026',
        endDate: '10 Oct 2026',
        status: 'Ongoing',
        nextFollowUp: '15 Sep 2026',
        frequency: 'Bi-weekly evaluation',
        plannedDuration: '8 Weeks',
        startedOn: '10 Aug 2026',
        notes: 'Target LDL < 70 mg/dL.',
        treatmentNotes: 'Lipid panel shows gradual reduction in LDL cholesterol. Statin therapy tolerated well.',
        therapyPlan: ['Atorvastatin daily', 'Omega-3 supplementation', 'Dietary fat restriction'],
        progressSummary: { title: 'On Track', desc: 'LDL reduced by 18% over last month.', history: [{ date: '10 Aug', level: 6 }, { date: '24 Aug', level: 4 }] },
        doctorRemarks: 'Tolerating medication well with zero muscle aches.',
        lastUpdated: '24 Aug 2026',
        updatedBy: 'Dr. Arjun Patel'
      },
      {
        id: 'TRT-203',
        name: 'Pulmonary Care & SpO2 Sync Therapy',
        subName: 'Respiratory Medicine',
        condition: 'Bronchial & SpO2 Monitoring',
        doctor: 'Dr. Rahul Verma',
        doctorDept: 'Pulmonology',
        doctorReg: 'Reg. No. PUL-9012',
        startDate: '01 May 2026',
        endDate: '01 Jun 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'Weekly lung screening',
        plannedDuration: '4 Weeks',
        startedOn: '01 May 2026',
        notes: 'SpO2 levels maintained > 98%.',
        treatmentNotes: 'Respiratory auscultation clear. Spirometry indicates normal FEV1/FVC ratios.',
        therapyPlan: ['Deep breathing exercises', 'Steam inhalation', 'Air quality management'],
        progressSummary: { title: 'Fully Resolved', desc: 'Lung expansion optimal.', history: [{ date: '01 May', level: 5 }, { date: '15 May', level: 1 }] },
        doctorRemarks: 'No wheezing or congestion noted.',
        lastUpdated: '01 Jun 2026',
        updatedBy: 'Dr. Rahul Verma'
      },
      {
        id: 'TRT-204',
        name: 'Endocrinology & Glucose Monitoring',
        subName: 'Metabolic & Endocrine',
        condition: 'Fasting Blood Sugar Tracking',
        doctor: 'Dr. Meena Iyer',
        doctorDept: 'Endocrinology',
        doctorReg: 'Reg. No. END-6650',
        startDate: '15 May 2026',
        endDate: '15 Jul 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'Monthly HbA1c review',
        plannedDuration: '2 Months',
        startedOn: '15 May 2026',
        notes: 'HbA1c level steady at 5.6%.',
        treatmentNotes: 'Glycemic variability within optimal range. Diet controls effective.',
        therapyPlan: ['Low glycemic index diet', 'Glucose log review', 'Daily hydration'],
        progressSummary: { title: 'Optimal Control', desc: 'Fasting glucose 92 mg/dL.', history: [{ date: '15 May', level: 4 }, { date: '15 Jun', level: 2 }] },
        doctorRemarks: 'Normal metabolic parameters. Maintain low sugar intake.',
        lastUpdated: '15 Jul 2026',
        updatedBy: 'Dr. Meena Iyer'
      },
      {
        id: 'TRT-205',
        name: 'Orthopedic Rehabilitation & Joint Care',
        subName: 'Physical Therapy & Rehab',
        condition: 'Posture & Joint Health',
        doctor: 'Dr. Rajesh Sharma',
        doctorDept: 'Orthopedics',
        doctorReg: 'Reg. No. ORT-4431',
        startDate: '01 Jun 2026',
        endDate: '01 Aug 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'Bi-weekly physio session',
        plannedDuration: '8 Weeks',
        startedOn: '01 Jun 2026',
        notes: 'Spine alignment normal.',
        treatmentNotes: 'Postural correction therapy conducted. Core strength improved significantly.',
        therapyPlan: ['Lumbar stretching', 'Ergonomic seating guide', 'Calcium supplementation'],
        progressSummary: { title: 'Full Mobility', desc: 'Zero discomfort during exercise.', history: [{ date: '01 Jun', level: 6 }, { date: '01 Jul', level: 1 }] },
        doctorRemarks: 'Strong musculoskeletal recovery. Continue active lifestyle.',
        lastUpdated: '01 Aug 2026',
        updatedBy: 'Dr. Rajesh Sharma'
      },
      {
        id: 'TRT-206',
        name: 'Gastroenterology & Digestive Evaluation',
        subName: 'Gastrointestinal Care',
        condition: 'Gastric Acid Balance',
        doctor: 'Dr. Ananya Sen',
        doctorDept: 'Gastroenterology',
        doctorReg: 'Reg. No. GAS-7782',
        startDate: '15 Jul 2026',
        endDate: '15 Aug 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'Single review',
        plannedDuration: '4 Weeks',
        startedOn: '15 Jul 2026',
        notes: 'Digestive enzyme balance restored.',
        treatmentNotes: 'Abdominal ultrasound clear. No gastric reflux symptoms present.',
        therapyPlan: ['Probiotic supplementation', 'High fiber diet', 'Timely meal schedules'],
        progressSummary: { title: 'Digestion Normal', desc: 'No heartburn or acidity.', history: [{ date: '15 Jul', level: 4 }, { date: '01 Aug', level: 1 }] },
        doctorRemarks: 'Stomach mucosa healthy. Discontinue anti-reflux medications.',
        lastUpdated: '15 Aug 2026',
        updatedBy: 'Dr. Ananya Sen'
      },
      {
        id: 'TRT-207',
        name: 'Dermatology & Vital Recovery Clearance',
        subName: 'Dermatological Health',
        condition: 'Skin Barrier Protection',
        doctor: 'Dr. Sunita Rao',
        doctorDept: 'Dermatology',
        doctorReg: 'Reg. No. DER-2210',
        startDate: '01 Aug 2026',
        endDate: '04 Sep 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'Final assessment',
        plannedDuration: '4 Weeks',
        startedOn: '01 Aug 2026',
        notes: 'Epidermal health clear.',
        treatmentNotes: 'Final health clearance completed. Skin hydration and tone optimal.',
        therapyPlan: ['Hydrating moisturizer', 'Sunscreen SPF 50', 'Vitamin E supplement'],
        progressSummary: { title: 'Clearance Approved', desc: 'Skin barrier 100% healthy.', history: [{ date: '01 Aug', level: 2 }, { date: '04 Sep', level: 0 }] },
        doctorRemarks: 'Full health recovery clearance provided.',
        lastUpdated: '04 Sep 2026',
        updatedBy: 'Dr. Sunita Rao'
      }
    ],
    prescriptions: [
      {
        id: 'RX-301',
        name: 'Telmisartan & Atorvastatin Regimen',
        doctor: 'Dr. Arjun Patel',
        doctorDept: 'Cardiology',
        doctorReg: 'Reg. No. CAR-8821',
        date: '15 Aug 2026',
        time: '09:30 AM',
        followUpDate: '15 Sep 2026',
        validUntil: '15 Nov 2026',
        status: 'Active',
        diagnosis: 'Hypertension & Lipid Control',
        icdCode: 'ICD-10-I10',
        diagnosisNotes: 'Primary hypertension with mild elevation in LDL cholesterol.',
        notes: 'Take Telmisartan after breakfast. Take Atorvastatin at bedtime.',
        doctorAdvice: 'Avoid grapefruit juice and maintain daily blood pressure log.',
        doctorRemarks: 'Maintain regular walk and low sodium diet.',
        createdBy: 'Dr. Arjun Patel',
        lastUpdated: '15 Aug 2026',
        medications: [
          { id: 1, name: 'Telmisartan 40mg', dosage: '1 Tablet', frequency: 'Once Daily (Morning)', duration: '90 Days', instructions: 'After Food' },
          { id: 2, name: 'Atorvastatin 10mg', dosage: '1 Tablet', frequency: 'Once Daily (Night)', duration: '90 Days', instructions: 'Before Bed' },
          { id: 3, name: 'Aspirin 75mg', dosage: '1 Tablet', frequency: 'Once Daily (Afternoon)', duration: '90 Days', instructions: 'After Food' }
        ]
      },
      {
        id: 'RX-302',
        name: 'Rosuvastatin & Antiplatelet Therapy',
        doctor: 'Dr. Arjun Patel',
        doctorDept: 'Cardiology',
        doctorReg: 'Reg. No. CAR-8821',
        date: '01 Aug 2026',
        time: '10:15 AM',
        followUpDate: '01 Sep 2026',
        validUntil: '01 Nov 2026',
        status: 'Active',
        diagnosis: 'Vascular Protection',
        icdCode: 'ICD-10-E78.5',
        diagnosisNotes: 'Secondary lipid regulation for endothelial health.',
        notes: 'Take Rosuvastatin once nightly with water.',
        doctorAdvice: 'Regular exercise and low cholesterol diet.',
        doctorRemarks: 'Lipid parameters showing fast response.',
        createdBy: 'Dr. Arjun Patel',
        lastUpdated: '01 Aug 2026',
        medications: [
          { id: 1, name: 'Rosuvastatin 5mg', dosage: '1 Tablet', frequency: 'Once Daily (Night)', duration: '60 Days', instructions: 'After Dinner' },
          { id: 2, name: 'Coenzyme Q10 100mg', dosage: '1 Capsule', frequency: 'Once Daily (Morning)', duration: '60 Days', instructions: 'After Breakfast' }
        ]
      },
      {
        id: 'RX-303',
        name: 'Inhaler & Airway Cleansing Therapy',
        doctor: 'Dr. Rahul Verma',
        doctorDept: 'Pulmonology',
        doctorReg: 'Reg. No. PUL-9012',
        date: '01 May 2026',
        time: '11:00 AM',
        followUpDate: '01 Jun 2026',
        validUntil: '01 Jun 2026',
        status: 'Completed',
        diagnosis: 'Mild Bronchial Cleansing',
        icdCode: 'ICD-10-J44.9',
        diagnosisNotes: 'Preventive respiratory airway clearance.',
        notes: 'Inhale 2 puffs twice daily as needed.',
        doctorAdvice: 'Use spacer for inhaler administration.',
        doctorRemarks: 'Airway clear, treatment completed.',
        createdBy: 'Dr. Rahul Verma',
        lastUpdated: '01 Jun 2026',
        medications: [
          { id: 1, name: 'Levosalbutamol Inhaler', dosage: '2 Puffs', frequency: 'Twice Daily', duration: '14 Days', instructions: 'Rinse mouth after use' },
          { id: 2, name: 'Montelukast 10mg', dosage: '1 Tablet', frequency: 'Once Daily (Night)', duration: '14 Days', instructions: 'Before Bed' }
        ]
      },
      {
        id: 'RX-304',
        name: 'Metformin & Glycemic Regulator',
        doctor: 'Dr. Meena Iyer',
        doctorDept: 'Endocrinology',
        doctorReg: 'Reg. No. END-6650',
        date: '15 May 2026',
        time: '02:00 PM',
        followUpDate: '15 Jul 2026',
        validUntil: '15 Nov 2026',
        status: 'Active',
        diagnosis: 'Metabolic Optimization',
        icdCode: 'ICD-10-E11.9',
        diagnosisNotes: 'Preventive insulin sensitivity enhancement.',
        notes: 'Take Metformin after heavy meal.',
        doctorAdvice: 'Limit refined carbohydrates.',
        doctorRemarks: 'Glucose monitoring stable.',
        createdBy: 'Dr. Meena Iyer',
        lastUpdated: '15 May 2026',
        medications: [
          { id: 1, name: 'Metformin 500mg (SR)', dosage: '1 Tablet', frequency: 'Once Daily (Night)', duration: '90 Days', instructions: 'After Dinner' }
        ]
      },
      {
        id: 'RX-305',
        name: 'Collagen & Joint Cartilage Supplementation',
        doctor: 'Dr. Rajesh Sharma',
        doctorDept: 'Orthopedics',
        doctorReg: 'Reg. No. ORT-4431',
        date: '01 Jun 2026',
        time: '04:30 PM',
        followUpDate: '01 Aug 2026',
        validUntil: '01 Sep 2026',
        status: 'Active',
        diagnosis: 'Joint Care & Collagen Support',
        icdCode: 'ICD-10-M25.5',
        diagnosisNotes: 'Cartilage support for active joint movement.',
        notes: 'Dissolve sachet in 200ml glass of water.',
        doctorAdvice: 'Perform daily low impact joint exercises.',
        doctorRemarks: 'Excellent joint flexibility maintained.',
        createdBy: 'Dr. Rajesh Sharma',
        lastUpdated: '01 Jun 2026',
        medications: [
          { id: 1, name: 'Collagen Peptide Sachet', dosage: '1 Sachet', frequency: 'Once Daily (Morning)', duration: '60 Days', instructions: 'With Water' },
          { id: 2, name: 'Vitamin D3 60,000 IU', dosage: '1 Sachet', frequency: 'Once Weekly', duration: '8 Weeks', instructions: 'With Milk' }
        ]
      },
      {
        id: 'RX-306',
        name: 'Proton Pump Inhibitor & Digestive Enzymes',
        doctor: 'Dr. Ananya Sen',
        doctorDept: 'Gastroenterology',
        doctorReg: 'Reg. No. GAS-7782',
        date: '15 Jul 2026',
        time: '11:15 AM',
        followUpDate: '15 Aug 2026',
        validUntil: '15 Aug 2026',
        status: 'Completed',
        diagnosis: 'Gastric Mucosal Comfort',
        icdCode: 'ICD-10-K29.7',
        diagnosisNotes: 'Prophylactic acid reduction for gut comfort.',
        notes: 'Take Pantoprazole on empty stomach.',
        doctorAdvice: 'Avoid late night meals.',
        doctorRemarks: 'Acidity symptoms resolved.',
        createdBy: 'Dr. Ananya Sen',
        lastUpdated: '15 Aug 2026',
        medications: [
          { id: 1, name: 'Pantoprazole 40mg', dosage: '1 Tablet', frequency: 'Once Daily (Morning)', duration: '14 Days', instructions: 'Before Breakfast' },
          { id: 2, name: 'Digestive Enzyme Syrup', dosage: '10 ml', frequency: 'Twice Daily', duration: '14 Days', instructions: 'After Food' }
        ]
      },
      {
        id: 'RX-307',
        name: 'Topical Dermatological Restorative Gel',
        doctor: 'Dr. Sunita Rao',
        doctorDept: 'Dermatology',
        doctorReg: 'Reg. No. DER-2210',
        date: '01 Aug 2026',
        time: '03:00 PM',
        followUpDate: '04 Sep 2026',
        validUntil: '01 Oct 2026',
        status: 'Active',
        diagnosis: 'Epidermal Hydration & Care',
        icdCode: 'ICD-10-L90.9',
        diagnosisNotes: 'Protective skin barrier application.',
        notes: 'Apply thin layer on clean skin twice daily.',
        doctorAdvice: 'Avoid direct harsh sun exposure without SPF.',
        doctorRemarks: 'Final skin clearance provided.',
        createdBy: 'Dr. Sunita Rao',
        lastUpdated: '04 Sep 2026',
        medications: [
          { id: 1, name: 'Ceramide Restorative Cream', dosage: 'Thin Application', frequency: 'Twice Daily', duration: '30 Days', instructions: 'External Use' },
          { id: 2, name: 'Vitamin E 400mg', dosage: '1 Capsule', frequency: 'Once Daily', duration: '30 Days', instructions: 'After Dinner' }
        ]
      }
    ],
    medicalRecords: [
      {
        id: 'MR-401',
        title: 'ECG & Echocardiogram Report',
        category: 'Cardiology Test',
        date: '15 Aug 2026',
        uploadedBy: 'Dr. Arjun Patel',
        fileSize: '2.4 MB',
        fileType: 'PDF Document',
        summary: 'Normal sinus rhythm with ejection fraction 62%. No wall motion abnormalities noted.',
        keyFindings: ['Ejection Fraction: 62%', 'Sinus Rhythm: Normal 72 bpm', 'Left Ventricle: Normal size'],
        notes: 'Clear cardiac clearance provided for routine activities.'
      },
      {
        id: 'MR-402',
        title: 'Comprehensive Lipid & Cardiac Biomarker Panel',
        category: 'Lab Report',
        date: '10 Aug 2026',
        uploadedBy: 'Dr. Arjun Patel',
        fileSize: '1.9 MB',
        fileType: 'PDF Document',
        summary: 'Total Cholesterol 178 mg/dL, Triglycerides 130 mg/dL, HDL 52 mg/dL, LDL 96 mg/dL.',
        keyFindings: ['Total Cholesterol: 178 mg/dL (Desirable)', 'Triglycerides: 130 mg/dL (Normal)', 'LDL Cholesterol: 96 mg/dL (Optimal)'],
        notes: 'Lipid levels within safe cardio-protective targets.'
      },
      {
        id: 'MR-403',
        title: 'Pulmonary Function Test (PFT) & Spirometry',
        category: 'Respiratory Test',
        date: '01 May 2026',
        uploadedBy: 'Dr. Rahul Verma',
        fileSize: '2.1 MB',
        fileType: 'PDF Document',
        summary: 'FEV1 94% predicted, FVC 96% predicted. Normal airway conductance.',
        keyFindings: ['FEV1 Ratio: 94% (Normal)', 'FVC Ratio: 96% (Normal)', 'Peak Expiratory Flow: 520 L/min'],
        notes: 'No airway obstruction or restriction.'
      },
      {
        id: 'MR-404',
        title: 'HbA1c & Fasting Blood Sugar Analytics',
        category: 'Lab Report',
        date: '15 May 2026',
        uploadedBy: 'Dr. Meena Iyer',
        fileSize: '1.4 MB',
        fileType: 'PDF Document',
        summary: 'HbA1c 5.6%, Fasting Plasma Glucose 92 mg/dL, Post-prandial 124 mg/dL.',
        keyFindings: ['HbA1c: 5.6% (Non-Diabetic Range)', 'Fasting Glucose: 92 mg/dL', 'Post Prandial Glucose: 124 mg/dL'],
        notes: 'Metabolic glycemic control is excellent.'
      },
      {
        id: 'MR-405',
        title: 'High Resolution Knee & Joint Digital X-Ray',
        category: 'Radiology Imaging',
        date: '01 Jun 2026',
        uploadedBy: 'Dr. Rajesh Sharma',
        fileSize: '3.8 MB',
        fileType: 'DICOM / PDF',
        summary: 'Joint space well maintained. No osteophyte formation or cartilage degeneration.',
        keyFindings: ['Bony Alignment: Normal', 'Joint Space: Preserved', 'Soft Tissue: Intact'],
        notes: 'Structural joint integrity completely normal.'
      },
      {
        id: 'MR-406',
        title: 'Abdominal Ultrasound & Digestive Scan',
        category: 'Radiology Imaging',
        date: '15 Jul 2026',
        uploadedBy: 'Dr. Ananya Sen',
        fileSize: '3.2 MB',
        fileType: 'PDF Document',
        summary: 'Liver, gallbladder, pancreas, and kidneys normal size and echo-texture.',
        keyFindings: ['Liver: Normal size (12.4 cm)', 'Gallbladder: No calculi', 'Kidneys: Normal bilateral corticomedullary ratio'],
        notes: 'Unremarkable abdominal ultrasound scan.'
      },
      {
        id: 'MR-407',
        title: 'Dermatological Epidermal Clearance Certificate',
        category: 'Other Document',
        date: '04 Sep 2026',
        uploadedBy: 'Dr. Sunita Rao',
        fileSize: '1.2 MB',
        fileType: 'PDF Document',
        summary: 'Final physical health & skin clearance evaluation completed.',
        keyFindings: ['Skin Barrier: Intact', 'Physical Fitness: Approved', 'Recovery Score: 94%'],
        notes: 'Full patient health clearance issued.'
      }
    ],
    billings: [
      {
        id: 'INV-501',
        invoiceNumber: 'INV-2026-9901',
        date: '15 Aug 2026',
        dueDate: '15 Aug 2026',
        visit: 'Cardiology OPD Visit',
        doctor: 'Dr. Arjun Patel',
        department: 'Cardiology',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '15 Aug 2026',
        paymentMethod: 'Credit Card (HDFC)',
        transactionId: 'TXN-88219034',
        status: 'Paid',
        amount: 3850,
        paidAmount: 3850,
        tax: 350,
        totalAmount: 3850,
        notes: 'Cardiology Consultation & ECG screening paid in full.',
        items: [
          { description: 'Cardiology Specialist Consultation', cost: 1500 },
          { description: '12-Lead Electrocardiogram (ECG)', cost: 800 },
          { description: '2D Echocardiography Screening', cost: 1200 }
        ]
      },
      {
        id: 'INV-502',
        invoiceNumber: 'INV-2026-9902',
        date: '10 Aug 2026',
        dueDate: '10 Aug 2026',
        visit: 'Lab Pathology Visit',
        doctor: 'Dr. Arjun Patel',
        department: 'Cardiology',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '10 Aug 2026',
        paymentMethod: 'UPI (GPay)',
        transactionId: 'TXN-88219035',
        status: 'Paid',
        amount: 2450,
        paidAmount: 2450,
        tax: 200,
        totalAmount: 2450,
        notes: 'Lipid profile and cardiac biomarkers lab testing.',
        items: [
          { description: 'Advanced Lipid Profile Test', cost: 1450 },
          { description: 'Cardiac Biomarker Panel', cost: 1000 }
        ]
      },
      {
        id: 'INV-503',
        invoiceNumber: 'INV-2026-9903',
        date: '01 May 2026',
        dueDate: '01 May 2026',
        visit: 'Pulmonology OPD Visit',
        doctor: 'Dr. Rahul Verma',
        department: 'Pulmonology',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '01 May 2026',
        paymentMethod: 'Net Banking (ICICI)',
        transactionId: 'TXN-88219036',
        status: 'Paid',
        amount: 2800,
        paidAmount: 2800,
        tax: 250,
        totalAmount: 2800,
        notes: 'Spirometry and lung clearance assessment.',
        items: [
          { description: 'Pulmonologist Consultation Fee', cost: 1200 },
          { description: 'Spirometry Airway Conductance Test', cost: 1600 }
        ]
      },
      {
        id: 'INV-504',
        invoiceNumber: 'INV-2026-9904',
        date: '15 May 2026',
        dueDate: '15 May 2026',
        visit: 'Endocrinology OPD Visit',
        doctor: 'Dr. Meena Iyer',
        department: 'Endocrinology',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '15 May 2026',
        paymentMethod: 'Debit Card (SBI)',
        transactionId: 'TXN-88219037',
        status: 'Paid',
        amount: 1950,
        paidAmount: 1950,
        tax: 150,
        totalAmount: 1950,
        notes: 'HbA1c and endocrine screening.',
        items: [
          { description: 'Endocrinologist Consultation', cost: 1100 },
          { description: 'HbA1c & Fasting Plasma Glucose Test', cost: 850 }
        ]
      },
      {
        id: 'INV-505',
        invoiceNumber: 'INV-2026-9905',
        date: '01 Jun 2026',
        dueDate: '01 Jun 2026',
        visit: 'Orthopedic OPD Visit',
        doctor: 'Dr. Rajesh Sharma',
        department: 'Orthopedics',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '01 Jun 2026',
        paymentMethod: 'Credit Card (Axis)',
        transactionId: 'TXN-88219038',
        status: 'Paid',
        amount: 3200,
        paidAmount: 3200,
        tax: 300,
        totalAmount: 3200,
        notes: 'Digital X-Ray and physical therapy evaluation.',
        items: [
          { description: 'Orthopedic Specialist Consultation', cost: 1300 },
          { description: 'Knee & Joint Digital X-Ray (2 Views)', cost: 1100 },
          { description: 'Physical Rehab & Posture Audit', cost: 800 }
        ]
      },
      {
        id: 'INV-506',
        invoiceNumber: 'INV-2026-9906',
        date: '15 Jul 2026',
        dueDate: '15 Jul 2026',
        visit: 'Gastroenterology OPD Visit',
        doctor: 'Dr. Ananya Sen',
        department: 'Gastroenterology',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '15 Jul 2026',
        paymentMethod: 'UPI (PhonePe)',
        transactionId: 'TXN-88219039',
        status: 'Paid',
        amount: 2600,
        paidAmount: 2600,
        tax: 220,
        totalAmount: 2600,
        notes: 'Abdominal ultrasound and digestive consultation.',
        items: [
          { description: 'Gastroenterologist Consultation', cost: 1100 },
          { description: 'Whole Abdomen Ultrasound Scan', cost: 1500 }
        ]
      },
      {
        id: 'INV-507',
        invoiceNumber: 'INV-2026-9907',
        date: '04 Sep 2026',
        dueDate: '04 Sep 2026',
        visit: 'Dermatology OPD Visit',
        doctor: 'Dr. Sunita Rao',
        department: 'Dermatology',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '04 Sep 2026',
        paymentMethod: 'Cash',
        transactionId: 'TXN-88219040',
        status: 'Paid',
        amount: 1600,
        paidAmount: 1600,
        tax: 150,
        totalAmount: 1600,
        notes: 'Dermatology final clearance visit.',
        items: [
          { description: 'Dermatologist Final Consultation', cost: 1000 },
          { description: 'Epidermal Skin Health Audit', cost: 600 }
        ]
      }
    ]
  },

  'P0012': {
    overview: {
      totalAppointments: 5,
      doctorsVisited: 2,
      totalVisits: 5,
      lastVisit: '20 Aug 2026',
      lastDoctor: 'Dr. Kiran Mehta',
      analytics: {
        recoveryScore: '88%',
        wavePath: 'M 35 158 C 100 145, 130 110, 220 110 C 310 110, 340 90, 430 90 C 520 90, 550 50, 640 50 C 700 50, 730 35, 765 35',
        areaPath: 'M 35 158 C 100 145, 130 110, 220 110 C 310 110, 340 90, 430 90 C 520 90, 550 50, 640 50 C 700 50, 730 35, 765 35 L 765 175 L 35 175 Z',
        chartPoints: [
          { x: 35,  y: 158, pct: '58%', date: '01 Aug 2026', treatment: 'Acute Fever Baseline Evaluation', doctor: 'Dr. Kiran Mehta' },
          { x: 155, y: 145, pct: '64%', date: '05 Aug 2026', treatment: 'Body Ache & Temperature Control', doctor: 'Dr. Kiran Mehta' },
          { x: 275, y: 110, pct: '72%', date: '08 Aug 2026', treatment: 'Viral Hydration & Electrolytes', doctor: 'Dr. Kiran Mehta' },
          { x: 395, y: 90,  pct: '79%', date: '12 Aug 2026', treatment: 'Platelet Count Checkup', doctor: 'Dr. Kiran Mehta' },
          { x: 515, y: 70,  pct: '83%', date: '15 Aug 2026', treatment: 'General Vital Normalization', doctor: 'Dr. Kiran Mehta' },
          { x: 635, y: 50,  pct: '86%', date: '18 Aug 2026', treatment: 'Post-Viral Fatigue Clearance', doctor: 'Dr. Kiran Mehta' },
          { x: 765, y: 35,  pct: '88%', date: '20 Aug 2026', treatment: 'Final Immunological Clearance', doctor: 'Dr. Kiran Mehta' }
        ]
      },
      doctorsVisitedList: [
        { id: 'D004', name: 'Dr. Kiran Mehta', department: 'General Medicine', date: '20 Aug 2026', label: 'Last Visit' },
        { id: 'D002', name: 'Dr. Rahul Verma', department: 'General Medicine', date: '01 Aug 2026', label: 'Last Visit' }
      ],
      recentAppointments: [
        { date: 'AUG 20', fullDate: '20 Aug 2026, 10:30 AM', doctor: 'Dr. Kiran Mehta', department: 'General Medicine', status: 'Completed' },
        { date: 'AUG 15', fullDate: '15 Aug 2026, 02:15 PM', doctor: 'Dr. Kiran Mehta', department: 'General Medicine', status: 'Completed' },
        { date: 'AUG 12', fullDate: '12 Aug 2026, 11:15 AM', doctor: 'Dr. Kiran Mehta', department: 'General Medicine', status: 'Completed' },
        { date: 'AUG 08', fullDate: '08 Aug 2026, 10:30 AM', doctor: 'Dr. Kiran Mehta', department: 'General Medicine', status: 'Completed' },
        { date: 'AUG 01', fullDate: '01 Aug 2026, 09:00 AM', doctor: 'Dr. Rahul Verma', department: 'General Medicine', status: 'Completed' }
      ],
      quickSummary: [
        'Patient Gowtham treated for acute viral fever with body pain.',
        'Temperature normalized (98.4°F) and platelet count stable.',
        'Completed 5-day course of Azithromycin & Paracetamol.',
        'Cleared for normal physical activity and work routines.'
      ]
    },
    treatments: [
      {
        id: 'TRT-211',
        name: 'Acute Viral Fever Management',
        subName: 'General Internal Medicine',
        condition: 'Fever & Body Pain',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        startDate: '01 Aug 2026',
        endDate: '10 Aug 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'Daily temperature log',
        plannedDuration: '10 Days',
        startedOn: '01 Aug 2026',
        notes: 'High fever 101.2°F reduced to normal within 48h.',
        treatmentNotes: 'Patient Gowtham presented with fever, chills, and severe headache. Antipyretics and oral hydration initiated immediately.',
        therapyPlan: ['Paracetamol 650mg TDP', 'Hydration salts ORS', 'Complete bed rest'],
        progressSummary: { title: 'Fully Recovered', desc: 'Fever subsiding completely, vital parameters normal.', history: [{ date: '01 Aug', level: 9 }, { date: '05 Aug', level: 3 }, { date: '10 Aug', level: 0 }] },
        doctorRemarks: 'Temperature 98.4°F, hydration good. No further fever episodes.',
        lastUpdated: '10 Aug 2026, 11:00 AM',
        updatedBy: 'Dr. Kiran Mehta'
      },
      {
        id: 'TRT-212',
        name: 'Body Pain & Myalgia Relief Protocol',
        subName: 'Musculoskeletal Care',
        condition: 'Post-Viral Fatigue',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        startDate: '05 Aug 2026',
        endDate: '15 Aug 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'As needed',
        plannedDuration: '10 Days',
        startedOn: '05 Aug 2026',
        notes: 'Muscle soreness fully resolved.',
        treatmentNotes: 'Viral myalgia managed with mild analgesics and warmth compression.',
        therapyPlan: ['Mild muscle relaxant', 'Warm water bath', 'Vitamin D3 supplementation'],
        progressSummary: { title: 'Pain Free', desc: 'Full physical strength restored.', history: [{ date: '05 Aug', level: 7 }, { date: '15 Aug', level: 0 }] },
        doctorRemarks: 'Patient active and symptom free.',
        lastUpdated: '15 Aug 2026',
        updatedBy: 'Dr. Kiran Mehta'
      },
      {
        id: 'TRT-213',
        name: 'Electrolyte & Hydration Recovery Plan',
        subName: 'Metabolic Hydration',
        condition: 'Mild Dehydration',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        startDate: '08 Aug 2026',
        endDate: '18 Aug 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'Daily fluids',
        plannedDuration: '10 Days',
        startedOn: '08 Aug 2026',
        notes: 'Electrolytes sodium & potassium normal.',
        treatmentNotes: 'Oral hydration therapy successfully completed with normal urine output.',
        therapyPlan: ['ORS sachets daily', 'Coconut water', 'Hydration tracking'],
        progressSummary: { title: 'Hydrated', desc: 'Skin turgor and pulse normal.', history: [{ date: '08 Aug', level: 5 }, { date: '18 Aug', level: 0 }] },
        doctorRemarks: 'Maintain 2.5L daily fluid intake.',
        lastUpdated: '18 Aug 2026',
        updatedBy: 'Dr. Kiran Mehta'
      },
      {
        id: 'TRT-214',
        name: 'Immunological Post-Viral Clearance',
        subName: 'Immunity & Infection Control',
        condition: 'Post-Infectious Recovery',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        startDate: '12 Aug 2026',
        endDate: '20 Aug 2026',
        status: 'Completed',
        nextFollowUp: 'Completed',
        frequency: 'Single assessment',
        plannedDuration: '8 Days',
        startedOn: '12 Aug 2026',
        notes: 'CBC and inflammatory markers normal.',
        treatmentNotes: 'Platelets steady at 2.4 Lakhs/mm³. CRP level negative.',
        therapyPlan: ['Immunity booster vitamins', 'Proteinous diet', 'Adequate sleep'],
        progressSummary: { title: 'Cleared', desc: '100% immune recovery.', history: [{ date: '12 Aug', level: 3 }, { date: '20 Aug', level: 0 }] },
        doctorRemarks: 'Cleared for full work resumption.',
        lastUpdated: '20 Aug 2026',
        updatedBy: 'Dr. Kiran Mehta'
      },
      {
        id: 'TRT-215',
        name: 'Routine Seasonal Allergy Screening',
        subName: 'Allergy & Respiratory Care',
        condition: 'Seasonal Allergic Rhinitis',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        startDate: '20 Aug 2026',
        endDate: '20 Sep 2026',
        status: 'Ongoing',
        nextFollowUp: '15 Sep 2026',
        frequency: 'Monthly checkup',
        plannedDuration: '4 Weeks',
        startedOn: '20 Aug 2026',
        notes: 'Mild sneezing on exposure to dust.',
        treatmentNotes: 'Antihistamine prescribed as prophylactic measure during weather change.',
        therapyPlan: ['Cetirizine 10mg as needed', 'Steam inhalation', 'Dust mask outdoor'],
        progressSummary: { title: 'Controlled', desc: 'Symptom free with minimal meds.', history: [{ date: '20 Aug', level: 2 }] },
        doctorRemarks: 'Take Cetirizine only if sneezing occurs.',
        lastUpdated: '20 Aug 2026',
        updatedBy: 'Dr. Kiran Mehta'
      }
    ],
    prescriptions: [
      {
        id: 'RX-311',
        name: 'Antipyretic & Antibiotic Therapy',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        date: '01 Aug 2026',
        time: '09:00 AM',
        followUpDate: '15 Aug 2026',
        validUntil: '15 Aug 2026',
        status: 'Completed',
        diagnosis: 'Acute Viral Fever',
        icdCode: 'ICD-10-A99',
        diagnosisNotes: 'High fever with body ache.',
        notes: 'Take Paracetamol only if temperature exceeds 99°F.',
        doctorAdvice: 'Drink 3 liters of fluid daily and take rest.',
        doctorRemarks: 'Course completed, patient fever-free.',
        createdBy: 'Dr. Kiran Mehta',
        lastUpdated: '10 Aug 2026',
        medications: [
          { id: 1, name: 'Paracetamol 650mg', dosage: '1 Tablet', frequency: 'Thrice Daily (TID)', duration: '5 Days', instructions: 'After Food' },
          { id: 2, name: 'Azithromycin 500mg', dosage: '1 Tablet', frequency: 'Once Daily (OD)', duration: '5 Days', instructions: 'After Food' },
          { id: 3, name: 'ORS Electrolyte Sachet', dosage: '1 Sachet in 1L Water', frequency: 'Twice Daily', duration: '5 Days', instructions: 'Throughout Day' }
        ]
      },
      {
        id: 'RX-312',
        name: 'Analgesic & Muscle Relaxant Course',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        date: '05 Aug 2026',
        time: '11:00 AM',
        followUpDate: '15 Aug 2026',
        validUntil: '15 Aug 2026',
        status: 'Completed',
        diagnosis: 'Post-Viral Myalgia',
        icdCode: 'ICD-10-M79.1',
        diagnosisNotes: 'Generalized body discomfort following fever.',
        notes: 'Take with food to avoid stomach distress.',
        doctorAdvice: 'Avoid strenuous physical lifting.',
        doctorRemarks: 'Myalgia relieved.',
        createdBy: 'Dr. Kiran Mehta',
        lastUpdated: '15 Aug 2026',
        medications: [
          { id: 1, name: 'Aceclofenac 100mg', dosage: '1 Tablet', frequency: 'Twice Daily', duration: '5 Days', instructions: 'After Food' }
        ]
      },
      {
        id: 'RX-313',
        name: 'Oral Rehydration & Mineral Sachet Pack',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        date: '08 Aug 2026',
        time: '10:30 AM',
        followUpDate: '18 Aug 2026',
        validUntil: '18 Aug 2026',
        status: 'Completed',
        diagnosis: 'Mild Dehydration Care',
        icdCode: 'ICD-10-E86.0',
        diagnosisNotes: 'Electrolyte balance maintenance.',
        notes: 'Mix 1 sachet in boiled & cooled water.',
        doctorAdvice: 'Drink frequently throughout the day.',
        doctorRemarks: 'Hydration status optimal.',
        createdBy: 'Dr. Kiran Mehta',
        lastUpdated: '18 Aug 2026',
        medications: [
          { id: 1, name: 'Electral ORS Sachet', dosage: '1 Sachet', frequency: 'Twice Daily', duration: '7 Days', instructions: 'With Water' }
        ]
      },
      {
        id: 'RX-314',
        name: 'Multivitamin & Immunity Booster Syrup',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        date: '15 Aug 2026',
        time: '02:15 PM',
        followUpDate: '15 Sep 2026',
        validUntil: '15 Nov 2026',
        status: 'Active',
        diagnosis: 'Immune Convalescence',
        icdCode: 'ICD-10-Z54.0',
        diagnosisNotes: 'Nutritional recovery after acute infection.',
        notes: 'Take 10ml syrup after lunch.',
        doctorAdvice: 'Eat fresh fruits and greens.',
        doctorRemarks: 'Patient vitality improving.',
        createdBy: 'Dr. Kiran Mehta',
        lastUpdated: '15 Aug 2026',
        medications: [
          { id: 1, name: 'Multivitamin + Zinc Syrup', dosage: '10 ml', frequency: 'Once Daily', duration: '30 Days', instructions: 'After Lunch' }
        ]
      },
      {
        id: 'RX-315',
        name: 'Antihistamine & Nasal Relief Regimen',
        doctor: 'Dr. Kiran Mehta',
        doctorDept: 'General Medicine',
        doctorReg: 'Reg. No. MED-4410',
        date: '20 Aug 2026',
        time: '10:30 AM',
        followUpDate: '20 Sep 2026',
        validUntil: '20 Oct 2026',
        status: 'Active',
        diagnosis: 'Seasonal Allergic Rhinitis',
        icdCode: 'ICD-10-J30.9',
        diagnosisNotes: 'Mild seasonal nasal congestion.',
        notes: 'Take 1 tablet at night if needed.',
        doctorAdvice: 'Avoid cold beverages and dust.',
        doctorRemarks: 'Symptoms well controlled.',
        createdBy: 'Dr. Kiran Mehta',
        lastUpdated: '20 Aug 2026',
        medications: [
          { id: 1, name: 'Cetirizine 10mg', dosage: '1 Tablet', frequency: 'Once Daily (SOS)', duration: '30 Days', instructions: 'Before Bed' }
        ]
      }
    ],
    medicalRecords: [
      {
        id: 'MR-411',
        title: 'Complete Blood Count (CBC) & Dengue NS1',
        category: 'Lab Report',
        date: '02 Aug 2026',
        uploadedBy: 'Dr. Kiran Mehta',
        fileSize: '1.8 MB',
        fileType: 'PDF Document',
        summary: 'WBC 6,800/mm³, Platelets 2.1 Lakhs/mm³, Dengue NS1 Negative.',
        keyFindings: ['Platelet Count: 2,10,000 /uL (Normal)', 'WBC: 6,800 /uL', 'Dengue NS1 Antigen: Negative'],
        notes: 'Ruled out dengue and typhoid fever. Normal CBC profile.'
      },
      {
        id: 'MR-412',
        title: 'Serum Electrolyte & Liver Enzyme Panel',
        category: 'Lab Report',
        date: '08 Aug 2026',
        uploadedBy: 'Dr. Kiran Mehta',
        fileSize: '1.5 MB',
        fileType: 'PDF Document',
        summary: 'Sodium 138 mEq/L, Potassium 4.1 mEq/L, SGOT 28 U/L, SGPT 32 U/L.',
        keyFindings: ['Serum Sodium: 138 mEq/L (Normal)', 'Serum Potassium: 4.1 mEq/L (Normal)', 'SGOT / SGPT: Normal limits'],
        notes: 'Electrolyte and hepatic parameters in optimal range.'
      },
      {
        id: 'MR-413',
        title: 'Chest Digital X-Ray (PA View)',
        category: 'Radiology Imaging',
        date: '10 Aug 2026',
        uploadedBy: 'Dr. Kiran Mehta',
        fileSize: '3.4 MB',
        fileType: 'DICOM / PDF',
        summary: 'Lungs clear bilaterally. No focal opacity, consolidation or pleural effusion.',
        keyFindings: ['Lung Fields: Clear', 'Cardiac Shadow: Normal size', 'Diaphragm: Intact'],
        notes: 'Normal chest radiography.'
      },
      {
        id: 'MR-414',
        title: 'Urine Routine & Microscopic Screening',
        category: 'Lab Report',
        date: '12 Aug 2026',
        uploadedBy: 'Dr. Kiran Mehta',
        fileSize: '1.2 MB',
        fileType: 'PDF Document',
        summary: 'Pus cells 1-2/hpf, RBC Nil, Sugar Nil, Albumin Nil.',
        keyFindings: ['Pus Cells: 1-2 /hpf (Normal)', 'Protein / Sugar: Nil', 'Specific Gravity: 1.015'],
        notes: 'No urinary tract infection detected.'
      },
      {
        id: 'MR-415',
        title: 'Immunological Clearance Certificate',
        category: 'Other Document',
        date: '20 Aug 2026',
        uploadedBy: 'Dr. Kiran Mehta',
        fileSize: '1.1 MB',
        fileType: 'PDF Document',
        summary: 'Post-viral recovery clearance issued.',
        keyFindings: ['Fever: Completely Resolved', 'Vital Signs: Stable', 'Recovery Score: 88%'],
        notes: 'Fit for resume of work and regular physical routines.'
      }
    ],
    billings: [
      {
        id: 'INV-511',
        invoiceNumber: 'INV-2026-3312',
        date: '01 Aug 2026',
        dueDate: '01 Aug 2026',
        visit: 'General Medicine OPD Visit',
        doctor: 'Dr. Kiran Mehta',
        department: 'General Medicine',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '01 Aug 2026',
        paymentMethod: 'UPI (GPay)',
        transactionId: 'TXN-991201',
        status: 'Paid',
        amount: 2350,
        paidAmount: 2350,
        tax: 200,
        totalAmount: 2350,
        notes: 'General Physician consultation & CBC test.',
        items: [
          { description: 'General Physician Consultation Fee', cost: 850 },
          { description: 'Complete Blood Count (CBC) Lab Test', cost: 650 },
          { description: 'Dengue NS1 Antigen Screening', cost: 650 }
        ]
      },
      {
        id: 'INV-512',
        invoiceNumber: 'INV-2026-3313',
        date: '08 Aug 2026',
        dueDate: '08 Aug 2026',
        visit: 'Lab Visit',
        doctor: 'Dr. Kiran Mehta',
        department: 'General Medicine',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '08 Aug 2026',
        paymentMethod: 'Cash',
        transactionId: 'TXN-991202',
        status: 'Paid',
        amount: 1800,
        paidAmount: 1800,
        tax: 150,
        totalAmount: 1800,
        notes: 'Electrolyte and liver panel testing.',
        items: [
          { description: 'Serum Electrolytes Panel', cost: 900 },
          { description: 'Liver Enzyme Profile (SGOT/SGPT)', cost: 900 }
        ]
      },
      {
        id: 'INV-513',
        invoiceNumber: 'INV-2026-3314',
        date: '10 Aug 2026',
        dueDate: '10 Aug 2026',
        visit: 'Radiology Visit',
        doctor: 'Dr. Kiran Mehta',
        department: 'General Medicine',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '10 Aug 2026',
        paymentMethod: 'UPI (PhonePe)',
        transactionId: 'TXN-991203',
        status: 'Paid',
        amount: 1200,
        paidAmount: 1200,
        tax: 100,
        totalAmount: 1200,
        notes: 'Digital Chest X-Ray procedure.',
        items: [
          { description: 'Digital Chest X-Ray (PA View)', cost: 1200 }
        ]
      },
      {
        id: 'INV-514',
        invoiceNumber: 'INV-2026-3315',
        date: '15 Aug 2026',
        dueDate: '15 Aug 2026',
        visit: 'Pharmacy Desk',
        doctor: 'Dr. Kiran Mehta',
        department: 'General Medicine',
        billedBy: 'Hospital Pharmacy',
        paymentDate: '15 Aug 2026',
        paymentMethod: 'Debit Card (HDFC)',
        transactionId: 'TXN-991204',
        status: 'Paid',
        amount: 950,
        paidAmount: 950,
        tax: 50,
        totalAmount: 950,
        notes: 'Recovery vitamins and medication package.',
        items: [
          { description: 'Multivitamin & Zinc Supplement Package', cost: 950 }
        ]
      },
      {
        id: 'INV-515',
        invoiceNumber: 'INV-2026-3316',
        date: '20 Aug 2026',
        dueDate: '20 Aug 2026',
        visit: 'General Medicine OPD Visit',
        doctor: 'Dr. Kiran Mehta',
        department: 'General Medicine',
        billedBy: 'Accounts & Billing Dept',
        paymentDate: '20 Aug 2026',
        paymentMethod: 'Cash',
        transactionId: 'TXN-991205',
        status: 'Paid',
        amount: 850,
        paidAmount: 850,
        tax: 50,
        totalAmount: 850,
        notes: 'Final consultation & clearance certificate.',
        items: [
          { description: 'Follow-up Consultation & Clearance Fee', cost: 850 }
        ]
      }
    ]
  }
};

const initialAICalls = [
  {
    id: 'AI-101',
    timeOfCall: '16 May 2025 10:30 AM',
    patientName: 'Priya Sharma',
    patientPhone: '+91 98765 43210',
    patientId: 'P10234',
    patientAge: 28,
    patientGender: 'Female',
    isNewPatient: true,
    callType: 'Appointment Booking',
    status: 'Completed',
    duration: '00:48',
    aiAgent: 'SecurAI Voice Agent',
    callSummary: 'Priya Sharma called to book an appointment with Dr. Rahul Verma at the Cardiology department. Confirmed slot for 20 May 2025 at 11:00 AM.',
    appointmentDetails: {
      date: '20 May 2025',
      time: '11:00 AM',
      doctor: 'Dr. Rahul Verma',
      department: 'Cardiology',
      purpose: 'Cardiology Consultation'
    },
    patientDetailsGathered: {
      fullName: 'Priya Sharma',
      phone: '+91 98765 43210',
      age: 28,
      gender: 'Female',
      symptoms: 'Mild chest tightness, fatigue',
      preferredDate: '20 May 2025',
      preferredTime: '11:00 AM',
      additionalNotes: 'First-time consultation'
    },
    transcript: [
      { speaker: 'AI Agent', time: '10:30:04 AM', text: 'Hello! This is SecurAI Assistant from SecurClinic. How can I assist you today?' },
      { speaker: 'Priya Sharma', time: '10:30:10 AM', text: 'Hi... hmm, I would like to book an appointment with a heart specialist, please.' },
      { speaker: 'AI Agent', time: '10:30:15 AM', text: 'I can certainly help you with that. May I know your full name please?' },
      { speaker: 'Priya Sharma', time: '10:30:20 AM', text: 'Hmm... yes, my name is Priya Sharma.' },
      { speaker: 'AI Agent', time: '10:30:24 AM', text: 'Thank you Priya. And what contact number should we register for your profile?' },
      { speaker: 'Priya Sharma', time: '10:30:29 AM', text: 'Yeah... haa, my phone number is 98765 43210.' },
      { speaker: 'AI Agent', time: '10:30:35 AM', text: 'We have an opening with Dr. Rahul Verma in Cardiology this Wednesday, May 20th at 11:00 AM. Does that slot work for you?' },
      { speaker: 'Priya Sharma', time: '10:30:42 AM', text: 'Haa... hmm, let me see... Yes! Aha, 11:00 AM on Wednesday is great.' },
      { speaker: 'AI Agent', time: '10:30:48 AM', text: 'Your appointment is booked with Dr. Rahul Verma for May 20 at 11:00 AM. A confirmation message has been sent.' },
      { speaker: 'Priya Sharma', time: '10:30:54 AM', text: 'Aha, wonderful! Haa, thank you so much! Have a nice day.' }
    ]
  },
  {
    id: 'AI-102',
    timeOfCall: '15 May 2025 03:15 PM',
    patientName: 'Ramesh Kumar',
    patientPhone: '+91 91234 56789',
    patientId: 'P10235',
    patientAge: 45,
    patientGender: 'Male',
    isNewPatient: false,
    callType: 'Reschedule',
    status: 'Completed',
    duration: '00:36',
    aiAgent: 'SecurAI Voice Agent',
    callSummary: 'Ramesh Kumar called to reschedule his appointment with Dr. Priya Nair from 15 May to 18 May at 02:00 PM.',
    appointmentDetails: {
      date: '18 May 2025',
      time: '02:00 PM',
      doctor: 'Dr. Priya Nair',
      department: 'General Medicine',
      purpose: 'Follow-up Consultation'
    },
    patientDetailsGathered: {
      fullName: 'Ramesh Kumar',
      phone: '+91 91234 56789',
      age: 45,
      gender: 'Male',
      symptoms: 'Fever follow-up check',
      preferredDate: '18 May 2025',
      preferredTime: '02:00 PM',
      additionalNotes: 'Rescheduled from May 15'
    },
    transcript: [
      { speaker: 'AI Agent', time: '03:15:02 PM', text: 'Welcome to SecurClinic AI voice assistant. How may I help you today?' },
      { speaker: 'Ramesh Kumar', time: '03:15:08 PM', text: 'Hello... hmm, yeah, I have an appointment scheduled with Dr. Priya Nair, but I need to reschedule it.' },
      { speaker: 'AI Agent', time: '03:15:15 PM', text: 'Certainly Mr. Ramesh. What date and time would be more convenient for you?' },
      { speaker: 'Ramesh Kumar', time: '03:15:21 PM', text: 'Hmm... haa, could we move it to Friday, May 18th in the afternoon?' },
      { speaker: 'AI Agent', time: '03:15:27 PM', text: 'Checking Dr. Priya Nair availability... Yes, 2:00 PM on May 18th is open. Shall I confirm that?' },
      { speaker: 'Ramesh Kumar', time: '03:15:34 PM', text: 'Haa, yeah! Hmm, 2:00 PM on Friday works great for me.' },
      { speaker: 'AI Agent', time: '03:15:40 PM', text: 'Done! Your consultation has been rescheduled to May 18th at 2:00 PM. We look forward to seeing you.' },
      { speaker: 'Ramesh Kumar', time: '03:15:46 PM', text: 'Aha, perfect. Haa, thank you so much for your help!' }
    ]
  },
  {
    id: 'AI-103',
    timeOfCall: '14 May 2025 11:20 AM',
    patientName: 'Anita Desai',
    patientPhone: '+91 99887 66554',
    patientId: 'P10236',
    patientAge: 34,
    patientGender: 'Female',
    isNewPatient: true,
    callType: 'Appointment Booking',
    status: 'Completed',
    duration: '00:40',
    aiAgent: 'SecurAI Voice Agent',
    callSummary: 'Anita Desai booked a skin consultation with Dr. Sneha Rao for Thursday 16 May at 11:30 AM.',
    appointmentDetails: {
      date: '16 May 2025',
      time: '11:30 AM',
      doctor: 'Dr. Sneha Rao',
      department: 'Dermatology',
      purpose: 'Skin Allergy Check'
    },
    patientDetailsGathered: {
      fullName: 'Anita Desai',
      phone: '+91 99887 66554',
      age: 34,
      gender: 'Female',
      symptoms: 'Skin irritation & rash',
      preferredDate: '16 May 2025',
      preferredTime: '11:30 AM',
      additionalNotes: 'New patient'
    },
    transcript: [
      { speaker: 'AI Agent', time: '11:20:01 AM', text: 'Hello, thank you for calling SecurClinic. How may I assist you today?' },
      { speaker: 'Anita Desai', time: '11:20:07 AM', text: 'Hello... hmm, haa, I would like to book a consultation with a dermatologist, please.' },
      { speaker: 'AI Agent', time: '11:20:13 AM', text: 'Dr. Sneha Rao in Dermatology has openings this Thursday at 11:30 AM. Would that work?' },
      { speaker: 'Anita Desai', time: '11:20:19 AM', text: 'Hmm... haa, let me check my schedule. Aha, yes! Thursday at 11:30 AM is very good.' },
      { speaker: 'AI Agent', time: '11:20:25 AM', text: 'Great! May I confirm your name and contact phone number?' },
      { speaker: 'Anita Desai', time: '11:20:30 AM', text: 'Yeah... my name is Anita Desai, phone is 99887 66554.' },
      { speaker: 'AI Agent', time: '11:20:36 AM', text: 'Your appointment is booked with Dr. Sneha Rao for Thursday May 16th at 11:30 AM.' },
      { speaker: 'Anita Desai', time: '11:20:41 AM', text: 'Aha, wonderful! Haa, thank you so much.' }
    ]
  },
  {
    id: 'AI-104',
    timeOfCall: '12 May 2025 09:45 AM',
    patientName: 'Selva Raj',
    patientPhone: '+91 94441 23456',
    patientId: 'P10237',
    patientAge: 52,
    patientGender: 'Male',
    isNewPatient: false,
    callType: 'Appointment Booking',
    status: 'Completed',
    duration: '00:38',
    aiAgent: 'SecurAI Voice Agent',
    callSummary: 'Selva Raj booked an orthopedics consultation with Dr. Rajesh Iyer for May 22 at 10:00 AM.',
    appointmentDetails: {
      date: '22 May 2025',
      time: '10:00 AM',
      doctor: 'Dr. Rajesh Iyer',
      department: 'Orthopedics',
      purpose: 'Knee Joint Pain'
    },
    patientDetailsGathered: {
      fullName: 'Selva Raj',
      phone: '+91 94441 23456',
      age: 52,
      gender: 'Male',
      symptoms: 'Knee joint pain when climbing stairs',
      preferredDate: '22 May 2025',
      preferredTime: '10:00 AM',
      additionalNotes: 'Follow-up on previous scan'
    },
    transcript: [
      { speaker: 'AI Agent', time: '09:45:02 AM', text: 'Good morning! Welcome to SecurClinic AI voice service. How may I help you today?' },
      { speaker: 'Selva Raj', time: '09:45:08 AM', text: 'Hi... hmm, yes, I need to see an orthopedic doctor for my knee pain.' },
      { speaker: 'AI Agent', time: '09:45:14 AM', text: 'Dr. Rajesh Iyer is available on May 22nd at 10:00 AM. Does that time suit you?' },
      { speaker: 'Selva Raj', time: '09:45:21 AM', text: 'Hmm... haa, the morning slot, 10:00 AM would be very good for me.' },
      { speaker: 'AI Agent', time: '09:45:26 AM', text: 'May I have your name and contact number to confirm the booking?' },
      { speaker: 'Selva Raj', time: '09:45:31 AM', text: 'Yeah... my name is Selva Raj, and phone number is 94441 23456.' },
      { speaker: 'AI Agent', time: '09:45:37 AM', text: 'Confirmed Mr. Selva! You are scheduled for May 22nd at 10:00 AM with Dr. Rajesh Iyer.' },
      { speaker: 'Selva Raj', time: '09:45:43 AM', text: 'Aha, excellent. Haa, thank you very much!' }
    ]
  },
  {
    id: 'AI-105',
    timeOfCall: '10 May 2025 04:10 PM',
    patientName: 'Sneha Kapoor',
    patientPhone: '+91 97654 32109',
    patientId: 'P10238',
    patientAge: 31,
    patientGender: 'Female',
    isNewPatient: true,
    callType: 'Appointment Booking',
    status: 'Completed',
    duration: '00:35',
    aiAgent: 'SecurAI Voice Agent',
    callSummary: 'Sneha Kapoor booked a pediatric consultation with Dr. Sunita Mehra for tomorrow at 04:00 PM.',
    appointmentDetails: {
      date: '11 May 2025',
      time: '04:00 PM',
      doctor: 'Dr. Sunita Mehra',
      department: 'Pediatrics',
      purpose: 'Child Health Checkup'
    },
    patientDetailsGathered: {
      fullName: 'Sneha Kapoor',
      phone: '+91 97654 32109',
      age: 31,
      gender: 'Female',
      symptoms: 'Cough and mild fever for child',
      preferredDate: '11 May 2025',
      preferredTime: '04:00 PM',
      additionalNotes: 'Pediatric checkup'
    },
    transcript: [
      { speaker: 'AI Agent', time: '04:10:02 PM', text: 'Hello! You have reached SecurClinic AI Assistant. How can I help you today?' },
      { speaker: 'Sneha Kapoor', time: '04:10:08 PM', text: 'Hi... hmm, I would like to book an appointment for my 4-year-old son with a pediatrician.' },
      { speaker: 'AI Agent', time: '04:10:15 PM', text: 'Certainly! Dr. Sunita Mehra in Pediatrics has an opening tomorrow at 4:00 PM.' },
      { speaker: 'Sneha Kapoor', time: '04:10:21 PM', text: 'Hmm... haa, 4:00 PM tomorrow is just right. He has had a mild cough.' },
      { speaker: 'AI Agent', time: '04:10:27 PM', text: 'I have reserved the 4:00 PM slot tomorrow with Dr. Sunita Mehra for your son.' },
      { speaker: 'Sneha Kapoor', time: '04:10:33 PM', text: 'Aha, thank you so much! Haa, that was very quick and helpful.' }
    ]
  }
];

export function PortalProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(initialCurrentUser);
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

  // Helper functions
  const addPatient = (patientData) => {
    const newPatient = {
      id: `P00${patients.length + 12}`,
      patientId: `PT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      name: patientData.fullName || patientData.name || 'New Patient',
      age: parseInt(patientData.age) || 30,
      gender: patientData.gender || 'Male',
      phone: patientData.phone || '',
      email: patientData.email || '',
      bloodGroup: patientData.bloodGroup || 'O+',
      lastVisit: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      doctor: patientData.doctor || 'Dr. Arjun Patel',
      department: patientData.department || 'Cardiology',
      condition: patientData.condition || patientData.symptoms || 'General Checkup',
      status: 'Active',
      action: 'Admit'
    };
    setPatients(prev => [newPatient, ...prev]);

    setPatientRecords(prev => ({
      ...prev,
      [newPatient.id]: {
        overview: {
          totalAppointments: 1,
          doctorsVisited: 1,
          totalVisits: 1,
          lastVisit: newPatient.lastVisit,
          doctorsVisitedList: [
            { id: 'D001', name: 'Dr. Arjun Patel', department: 'Cardiology', date: newPatient.lastVisit, label: 'Initial Visit' }
          ],
          recentAppointments: [
            { date: 'SEP 04', fullDate: `${newPatient.lastVisit}, 09:30 AM`, doctor: 'Dr. Arjun Patel', department: 'Cardiology', status: 'Confirmed' }
          ],
          quickSummary: [
            `Patient ${newPatient.name} registered.`,
            `Contact: ${newPatient.phone || '-'}`,
            `Address: ${newPatient.address || '-'}`
          ]
        },
        treatments: [],
        prescriptions: [],
        medicalRecords: [],
        billings: []
      }
    }));
    return newPatient;
  };

  const getPatient = (id) => patients.find(p => p.id === id || p.patientId === id);

  const addDoctor = (docData) => {
    const newDoc = {
      id: `D0${doctors.length + 1 < 10 ? '0' + (doctors.length + 1) : doctors.length + 1}`,
      name: docData.name || 'Dr. New Doctor',
      initials: (docData.name || 'Dr. New Doctor').replace('Dr. ', '').trim().split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ND',
      qualification: docData.qualification || 'MBBS, MD',
      department: docData.department || 'Cardiology',
      specialty: docData.specialty || docData.department || 'Cardiology',
      title: docData.title || docData.about || 'Consultant Specialist',
      experience: docData.experience ? (String(docData.experience).includes('Year') ? docData.experience : `${docData.experience} Years`) : '8+ Years',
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
        Sun: null
      },
      ...docData
    };
    setDoctors(prev => [newDoc, ...prev]);
    return newDoc;
  };

  const updateDoctor = (id, updatedFields) => {
    setDoctors(prev => prev.map(d => {
      if (d.id === id) {
        const updated = { ...d, ...updatedFields };
        if (updatedFields.name) {
          updated.initials = updated.name.replace('Dr. ', '').trim().split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        }
        return updated;
      }
      return d;
    }));
  };

  const deleteDoctor = (id) => {
    setDoctors(prev => prev.filter(d => d.id !== id));
  };

  const updateDoctorSchedule = (doctorId, scheduleData) => {
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, schedule: scheduleData } : d));
  };

  const addDepartment = (deptData) => {
    const newDept = {
      id: `DEP00${departments.length + 1}`,
      status: 'Active',
      order: departments.length + 1,
      ...deptData
    };
    setDepartments(prev => [newDept, ...prev]);
    return newDept;
  };

  const updateDepartment = (id, updatedFields) => {
    setDepartments(prev => prev.map(dep => dep.id === id ? { ...dep, ...updatedFields } : dep));
  };

  const deleteDepartment = (id) => {
    setDepartments(prev => prev.filter(dep => dep.id !== id));
  };

  const addAppointment = (aptData) => {
    const newApt = {
      id: `APT00${appointments.length + 1}`,
      patient: aptData.patient || 'New Patient',
      patientId: aptData.patientId || 'P0012',
      doctor: aptData.doctor || 'Dr. Arjun Patel',
      department: aptData.department || 'Cardiology',
      date: aptData.date || '2026-09-04',
      time: aptData.time || '09:30 AM',
      type: aptData.type || 'Consultation',
      status: aptData.status || 'Confirmed',
      duration: aptData.duration || '20 min',
      notes: aptData.notes || '',
      initials: (aptData.patient || 'NP').split(' ').map(n => n[0]).join('').slice(0, 2)
    };
    setAppointments(prev => [newApt, ...prev]);

    const pId = aptData.patientId || 'P0011';
    setPatientRecords(prev => {
      const currentP = prev[pId] || {
        overview: { totalAppointments: 0, doctorsVisited: 1, totalVisits: 0, recentAppointments: [] },
        treatments: [],
        prescriptions: [],
        medicalRecords: [],
        billings: []
      };

      const datePrefix = aptData.date ? aptData.date.substring(0, 6).toUpperCase() : 'SEP 04';
      const updatedRecent = [
        {
          date: datePrefix,
          fullDate: `${aptData.date || '04 Sep 2026'}, ${aptData.time || '09:30 AM'}`,
          doctor: aptData.doctor || 'Dr. Arjun Patel',
          department: aptData.department || 'Cardiology',
          status: 'Confirmed'
        },
        ...(currentP.overview?.recentAppointments || [])
      ];

      return {
        ...prev,
        [pId]: {
          ...currentP,
          overview: {
            ...currentP.overview,
            totalAppointments: (currentP.overview?.totalAppointments || 0) + 1,
            recentAppointments: updatedRecent,
            lastVisit: aptData.date || '04 Sep 2026'
          }
        }
      };
    });

    return newApt;
  };

  const updateAppointmentStatus = (id, status) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const addPatientRecord = (patientId, recordType, recordData) => {
    const pId = patientId || 'P0012';
    setPatientRecords(prev => {
      const current = prev[pId] || { overview: {}, treatments: [], prescriptions: [], medicalRecords: [], billings: [] };
      if (recordType === 'Treatment') {
        return { ...prev, [pId]: { ...current, treatments: [recordData, ...current.treatments] } };
      } else if (recordType === 'Prescriptions') {
        return { ...prev, [pId]: { ...current, prescriptions: [recordData, ...current.prescriptions] } };
      } else if (recordType === 'Medical Records') {
        return { ...prev, [pId]: { ...current, medicalRecords: [recordData, ...current.medicalRecords] } };
      } else if (recordType === 'Billings') {
        return { ...prev, [pId]: { ...current, billings: [recordData, ...current.billings] } };
      }
      return prev;
    });
  };

  const addUser = (userData) => {
    const newUser = {
      id: `U00${users.length + 1}`,
      lastLogin: 'Just now',
      initials: userData.name ? userData.name.split(' ').map(n => n[0]).join('') : 'AD',
      status: 'Active',
      ...userData
    };
    setUsers(prev => [newUser, ...prev]);
    return newUser;
  };

  const updateUser = (id, updatedFields) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updatedFields } : u));
  };

  const addBackup = (type = 'Manual') => {
    const now = new Date();
    const newBak = {
      id: `BAK00${backupHistory.length + 1}`,
      name: `Manual_Backup_${now.getDate()}${now.toLocaleString('en', { month: 'short' })}${now.getFullYear()}`,
      date: `${now.getDate()} ${now.toLocaleString('en', { month: 'short' })} ${now.getFullYear()}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      size: '2.45 GB',
      type: type,
      status: 'Success'
    };
    setBackupHistory(prev => [newBak, ...prev]);
    return newBak;
  };

  return (
    <PortalContext.Provider
      value={{
        currentUser,
        setCurrentUser,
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
        addBackup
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
