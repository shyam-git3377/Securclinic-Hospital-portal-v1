// ================================================================
// SECuroCLINIC — Mock Data
// Realistic hospital data for frontend demonstration
// ================================================================

export const currentUser = {
  id: 'u001',
  name: 'Rahul Sharma',
  email: 'rahul.sharma@securclinic.com',
  role: 'Admin',
  avatar: null,
  initials: 'RS',
  department: 'Administration',
  employeeId: 'EMP001',
  phone: '+91 98765 43210',
  joiningDate: '2022-01-15',
  status: 'Active',
};

export const patients = [
  { id: 'P0011', patientId: 'PT-2026-8801', name: 'Shyam Sundar', age: 23, gender: 'Male', phone: '+91 63023 28008', email: 'shyam3377it@gmail.com', emergencyContactName: 'Tejasri (Nanbi)', emergencyPhone: '+91 76749 89850', blood: 'O+', address: '45, Hospital Road, T. Nagar, Chennai, Tamil Nadu - 600017', lastVisit: '2026-09-04', status: 'Active', doctor: 'Dr. Arjun Patel', department: 'Cardiology', condition: 'Routine Heart Checkup', initials: 'SS' },
  { id: 'P0012', patientId: 'PT-2026-2994', name: 'Gowtham', age: 25, gender: 'Male', phone: '+91 97032 05459', email: 'gowtham.g@gmail.com', emergencyContactName: 'Keerthana (Sister)', emergencyPhone: '+91 98401 23456', blood: 'B+', address: '12, Gandhi Road, Velachery, Chennai, Tamil Nadu - 600042', lastVisit: '2026-08-20', status: 'Active', doctor: 'Dr. Kiran Mehta', department: 'General Medicine', condition: 'Fever & Body Pain', initials: 'G' },
  { id: 'P0013', patientId: 'PT-2026-2175', name: 'Kiran', age: 24, gender: 'Male', phone: '+91 96161 61313', email: 'kiran.k@gmail.com', emergencyContactName: 'Lokesh (Brother)', emergencyPhone: '+91 94441 87654', blood: 'B+', address: '34-330, Old Street, Murukambut, Tamil Nadu', lastVisit: '2026-07-02', status: 'Active', doctor: 'Dr. Rahul Verma', department: 'Orthopedics', condition: 'Sprain & Joint Checkup', initials: 'K' },
  { id: 'P0014', patientId: 'PT-2026-3420', name: 'Selva Kumar', age: 27, gender: 'Male', phone: '+91 98405 67890', email: 'selvakumar@gmail.com', emergencyContactName: 'Murugan (Father)', emergencyPhone: '+91 94432 10987', blood: 'A+', address: '78, Anna Salai, Guindy, Chennai, Tamil Nadu - 600032', lastVisit: '2026-06-15', status: 'Active', doctor: 'Dr. Arjun Patel', department: 'Cardiology', condition: 'Hypertension Evaluation', initials: 'SK' },
  { id: 'P0015', patientId: 'PT-2026-4105', name: 'Pavithra', age: 29, gender: 'Female', phone: '+91 97901 23456', email: 'pavithra.p@gmail.com', emergencyContactName: 'Suresh (Husband)', emergencyPhone: '+91 98412 34567', blood: 'O+', address: '15, South Mada Street, Mylapore, Chennai, Tamil Nadu - 600004', lastVisit: '2026-05-18', status: 'Active', doctor: 'Dr. Kavita Singh', department: 'Gynecology', condition: 'Routine Antenatal Checkup', initials: 'P' },
  { id: 'P0016', patientId: 'PT-2026-5210', name: 'Nina', age: 26, gender: 'Female', phone: '+91 98840 12345', email: 'nina.n@gmail.com', emergencyContactName: 'Rajesh (Father)', emergencyPhone: '+91 94440 56789', blood: 'A-', address: '89, LB Road, Adyar, Chennai, Tamil Nadu - 600020', lastVisit: '2026-05-12', status: 'Active', doctor: 'Dr. Riya Joshi', department: 'Pediatrics', condition: 'General Health Review', initials: 'N' },
  { id: 'P0017', patientId: 'PT-2026-6330', name: 'Abdul', age: 22, gender: 'Male', phone: '+91 98408 90123', email: 'abdul.m@gmail.com', emergencyContactName: 'Rahim (Brother)', emergencyPhone: '+91 97908 12345', blood: 'B-', address: '23, Mount Road, Triplicane, Chennai, Tamil Nadu - 600005', lastVisit: '2026-04-28', status: 'Active', doctor: 'Dr. Kiran Mehta', department: 'General Medicine', condition: 'Gastritis Follow-up', initials: 'A' },
  { id: 'P0018', patientId: 'PT-2026-7440', name: 'Mahesh', age: 39, gender: 'Male', phone: '+91 98402 34567', email: 'mahesh.v@gmail.com', emergencyContactName: 'Venkatesh (Father)', emergencyPhone: '+91 94443 21098', blood: 'AB+', address: '56, Trunk Road, Poonamallee, Chennai, Tamil Nadu - 600056', lastVisit: '2026-04-10', status: 'Active', doctor: 'Dr. Rahul Verma', department: 'Orthopedics', condition: 'Back Strain Checkup', initials: 'M' }
];

export const doctors = [
  {
    id: 'D001', name: 'Dr. Arjun Patel', specialty: 'Cardiology', department: 'Cardiology',
    qualification: 'MBBS, MD', title: 'Interventional Cardiologist',
    experience: '12+ Years', consultTime: '20 mins', workingDays: 'Mon - Sat',
    phone: '+91 98001 12345', email: 'arjun.patel@securclinic.com',
    status: 'Active', patients: 312, initials: 'AP', rating: 4.8, consultationFee: '800',
    schedule: {
      Mon: ['09:00 AM - 11:00 AM', '02:00 PM - 04:00 PM'],
      Tue: ['09:00 AM - 11:00 AM', '11:30 AM - 01:30 PM'],
      Wed: ['09:00 AM - 12:00 PM'],
      Thu: ['10:00 AM - 01:00 PM', '03:00 PM - 05:00 PM'],
      Fri: ['09:00 AM - 11:00 AM'],
      Sat: ['09:00 AM - 12:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D002', name: 'Dr. Rahul Verma', specialty: 'Orthopedics', department: 'Orthopedics',
    qualification: 'MBBS, MS', title: 'Senior Orthopedic Surgeon',
    experience: '8+ Years', consultTime: '15 mins', workingDays: 'Mon - Fri',
    phone: '+91 98002 23456', email: 'rahul.verma@securclinic.com',
    status: 'Active', patients: 245, initials: 'RV', rating: 4.7, consultationFee: '750',
    schedule: {
      Mon: ['08:00 AM - 12:00 PM'],
      Tue: ['10:00 AM - 01:00 PM'],
      Wed: ['08:00 AM - 12:00 PM'],
      Thu: ['10:00 AM - 01:00 PM', '02:00 PM - 05:00 PM'],
      Fri: ['08:00 AM - 12:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D003', name: 'Dr. Kavita Singh', specialty: 'Gynecology', department: 'Gynecology',
    qualification: 'MBBS, MD', title: 'Senior Gynecologist',
    experience: '10+ Years', consultTime: '25 mins', workingDays: 'Mon - Sat',
    phone: '+91 98003 34567', email: 'kavita.singh@securclinic.com',
    status: 'Active', patients: 289, initials: 'KS', rating: 4.9, consultationFee: '850',
    schedule: {
      Mon: ['09:00 AM - 01:00 PM'],
      Tue: ['02:00 PM - 06:00 PM'],
      Wed: ['09:00 AM - 01:00 PM'],
      Thu: ['02:00 PM - 06:00 PM'],
      Fri: ['09:00 AM - 01:00 PM'],
      Sat: ['10:00 AM - 01:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D004', name: 'Dr. Kiran Mehta', specialty: 'General Medicine', department: 'General Medicine',
    qualification: 'MBBS, MD', title: 'General Physician',
    experience: '6+ Years', consultTime: '15 mins', workingDays: 'Mon - Sat',
    phone: '+91 98004 45678', email: 'kiran.mehta@securclinic.com',
    status: 'Active', patients: 410, initials: 'KM', rating: 4.6, consultationFee: '600',
    schedule: {
      Mon: ['08:00 AM - 01:00 PM', '03:00 PM - 06:00 PM'],
      Tue: ['08:00 AM - 01:00 PM'],
      Wed: ['08:00 AM - 01:00 PM', '03:00 PM - 06:00 PM'],
      Thu: ['08:00 AM - 01:00 PM'],
      Fri: ['08:00 AM - 01:00 PM', '03:00 PM - 06:00 PM'],
      Sat: ['09:00 AM - 01:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D005', name: 'Dr. Riya Joshi', specialty: 'Pediatrics', department: 'Pediatrics',
    qualification: 'MBBS, MD Pediatrics', title: 'Senior Pediatrician',
    experience: '9+ Years', consultTime: '20 mins', workingDays: 'Mon - Fri',
    phone: '+91 98005 56789', email: 'riya.joshi@securclinic.com',
    status: 'Active', patients: 198, initials: 'RJ', rating: 4.9, consultationFee: '700',
    schedule: {
      Mon: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'],
      Tue: ['09:00 AM - 12:00 PM'],
      Wed: ['02:00 PM - 05:00 PM'],
      Thu: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'],
      Fri: ['09:00 AM - 12:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D006', name: 'Dr. Sameer Bose', specialty: 'Neurology', department: 'Neurology',
    qualification: 'MBBS, DM Neurology', title: 'Consultant Neurologist',
    experience: '14+ Years', consultTime: '30 mins', workingDays: 'Mon - Fri',
    phone: '+91 98006 67890', email: 'sameer.bose@securclinic.com',
    status: 'Active', patients: 215, initials: 'SB', rating: 4.8, consultationFee: '1000',
    schedule: {
      Mon: ['10:00 AM - 02:00 PM'],
      Tue: ['10:00 AM - 02:00 PM'],
      Wed: ['10:00 AM - 02:00 PM'],
      Thu: ['10:00 AM - 02:00 PM'],
      Fri: ['10:00 AM - 02:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D007', name: 'Dr. Priya Tiwari', specialty: 'Dermatology', department: 'Dermatology',
    qualification: 'MBBS, MD Dermatology', title: 'Consultant Dermatologist',
    experience: '7+ Years', consultTime: '15 mins', workingDays: 'Tue - Sat',
    phone: '+91 98007 78901', email: 'priya.tiwari@securclinic.com',
    status: 'Inactive', patients: 160, initials: 'PT', rating: 4.5, consultationFee: '650',
    schedule: {
      Mon: null,
      Tue: ['11:00 AM - 03:00 PM'],
      Wed: ['11:00 AM - 03:00 PM'],
      Thu: ['11:00 AM - 03:00 PM'],
      Fri: ['11:00 AM - 03:00 PM'],
      Sat: ['10:00 AM - 01:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D008', name: 'Dr. Vikram Das', specialty: 'Ophthalmology', department: 'Ophthalmology',
    qualification: 'MBBS, MS Ophthalmology', title: 'Chief Eye Surgeon',
    experience: '11+ Years', consultTime: '20 mins', workingDays: 'Mon - Sat',
    phone: '+91 98008 89012', email: 'vikram.das@securclinic.com',
    status: 'Active', patients: 340, initials: 'VD', rating: 4.9, consultationFee: '750',
    schedule: {
      Mon: ['09:00 AM - 01:00 PM'],
      Tue: ['09:00 AM - 01:00 PM'],
      Wed: ['09:00 AM - 01:00 PM'],
      Thu: ['09:00 AM - 01:00 PM'],
      Fri: ['09:00 AM - 01:00 PM'],
      Sat: ['09:00 AM - 12:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D009', name: 'Dr. Ananya Sen', specialty: 'Cardiology', department: 'Cardiology',
    qualification: 'MBBS, DNB Cardiology', title: 'Consultant Cardiologist',
    experience: '9+ Years', consultTime: '20 mins', workingDays: 'Mon - Fri',
    phone: '+91 98009 90123', email: 'ananya.sen@securclinic.com',
    status: 'Active', patients: 230, initials: 'AS', rating: 4.7, consultationFee: '800',
    schedule: {
      Mon: ['10:00 AM - 03:00 PM'],
      Tue: ['10:00 AM - 03:00 PM'],
      Wed: ['10:00 AM - 03:00 PM'],
      Thu: ['10:00 AM - 03:00 PM'],
      Fri: ['10:00 AM - 03:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D010', name: 'Dr. Rajesh Sharma', specialty: 'Orthopedics', department: 'Orthopedics',
    qualification: 'MBBS, MS Ortho', title: 'Sports Injury Specialist',
    experience: '13+ Years', consultTime: '20 mins', workingDays: 'Mon - Sat',
    phone: '+91 98010 01234', email: 'rajesh.sharma@securclinic.com',
    status: 'Active', patients: 380, initials: 'RS', rating: 4.8, consultationFee: '800',
    schedule: {
      Mon: ['08:30 AM - 01:30 PM'],
      Tue: ['08:30 AM - 01:30 PM'],
      Wed: ['08:30 AM - 01:30 PM'],
      Thu: ['08:30 AM - 01:30 PM'],
      Fri: ['08:30 AM - 01:30 PM'],
      Sat: ['09:00 AM - 01:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D011', name: 'Dr. Meena Iyer', specialty: 'General Medicine', department: 'General Medicine',
    qualification: 'MBBS, MD Internal Medicine', title: 'Consultant Diabetologist',
    experience: '15+ Years', consultTime: '20 mins', workingDays: 'Mon - Fri',
    phone: '+91 98011 12345', email: 'meena.iyer@securclinic.com',
    status: 'Active', patients: 450, initials: 'MI', rating: 4.9, consultationFee: '850',
    schedule: {
      Mon: ['09:00 AM - 02:00 PM'],
      Tue: ['09:00 AM - 02:00 PM'],
      Wed: ['09:00 AM - 02:00 PM'],
      Thu: ['09:00 AM - 02:00 PM'],
      Fri: ['09:00 AM - 02:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D012', name: 'Dr. Sneha Rao', specialty: 'Dermatology', department: 'Dermatology',
    qualification: 'MBBS, DVD, MD', title: 'Aesthetic & Clinical Dermatologist',
    experience: '8+ Years', consultTime: '15 mins', workingDays: 'Mon - Sat',
    phone: '+91 98012 23456', email: 'sneha.rao@securclinic.com',
    status: 'Active', patients: 275, initials: 'SR', rating: 4.8, consultationFee: '700',
    schedule: {
      Mon: ['10:00 AM - 04:00 PM'],
      Tue: ['10:00 AM - 04:00 PM'],
      Wed: ['10:00 AM - 04:00 PM'],
      Thu: ['10:00 AM - 04:00 PM'],
      Fri: ['10:00 AM - 04:00 PM'],
      Sat: ['10:00 AM - 01:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D013', name: 'Dr. Amit Saxena', specialty: 'Neurology', department: 'Neurology',
    qualification: 'MBBS, MD, DM', title: 'Neuro Interventionist',
    experience: '10+ Years', consultTime: '25 mins', workingDays: 'Mon - Fri',
    phone: '+91 98013 34567', email: 'amit.saxena@securclinic.com',
    status: 'Active', patients: 195, initials: 'AS', rating: 4.7, consultationFee: '950',
    schedule: {
      Mon: ['09:00 AM - 01:00 PM'],
      Tue: ['09:00 AM - 01:00 PM'],
      Wed: ['09:00 AM - 01:00 PM'],
      Thu: ['09:00 AM - 01:00 PM'],
      Fri: ['09:00 AM - 01:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D014', name: 'Dr. Pooja Chawla', specialty: 'Gynecology', department: 'Gynecology',
    qualification: 'MBBS, MS, DNB', title: 'Infertility Specialist',
    experience: '11+ Years', consultTime: '20 mins', workingDays: 'Mon - Fri',
    phone: '+91 98014 45678', email: 'pooja.chawla@securclinic.com',
    status: 'Inactive', patients: 220, initials: 'PC', rating: 4.6, consultationFee: '800',
    schedule: {
      Mon: ['02:00 PM - 06:00 PM'],
      Tue: ['02:00 PM - 06:00 PM'],
      Wed: ['02:00 PM - 06:00 PM'],
      Thu: ['02:00 PM - 06:00 PM'],
      Fri: ['02:00 PM - 06:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D015', name: 'Dr. Sanjay Gupta', specialty: 'Pediatrics', department: 'Pediatrics',
    qualification: 'MBBS, MD Pediatrics, FIAP', title: 'Chief Neonatologist',
    experience: '16+ Years', consultTime: '20 mins', workingDays: 'Mon - Sat',
    phone: '+91 98015 56789', email: 'sanjay.gupta@securclinic.com',
    status: 'Active', patients: 510, initials: 'SG', rating: 4.9, consultationFee: '900',
    schedule: {
      Mon: ['08:00 AM - 01:00 PM'],
      Tue: ['08:00 AM - 01:00 PM'],
      Wed: ['08:00 AM - 01:00 PM'],
      Thu: ['08:00 AM - 01:00 PM'],
      Fri: ['08:00 AM - 01:00 PM'],
      Sat: ['08:00 AM - 12:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D016', name: 'Dr. Sunita Mehra', specialty: 'General Medicine', department: 'General Medicine',
    qualification: 'MBBS, MD', title: 'Senior Consultant Physician',
    experience: '12+ Years', consultTime: '15 mins', workingDays: 'Mon - Sat',
    phone: '+91 98016 67890', email: 'sunita.mehra@securclinic.com',
    status: 'Active', patients: 390, initials: 'SM', rating: 4.7, consultationFee: '650',
    schedule: {
      Mon: ['10:00 AM - 03:00 PM'],
      Tue: ['10:00 AM - 03:00 PM'],
      Wed: ['10:00 AM - 03:00 PM'],
      Thu: ['10:00 AM - 03:00 PM'],
      Fri: ['10:00 AM - 03:00 PM'],
      Sat: ['10:00 AM - 01:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D017', name: 'Dr. Rohan Kulkarni', specialty: 'Cardiology', department: 'Cardiology',
    qualification: 'MBBS, MD, DM', title: 'Cardiac Electrophysiologist',
    experience: '10+ Years', consultTime: '25 mins', workingDays: 'Mon - Fri',
    phone: '+91 98017 78901', email: 'rohan.kulkarni@securclinic.com',
    status: 'Inactive', patients: 180, initials: 'RK', rating: 4.6, consultationFee: '850',
    schedule: {
      Mon: ['01:00 PM - 05:00 PM'],
      Tue: ['01:00 PM - 05:00 PM'],
      Wed: ['01:00 PM - 05:00 PM'],
      Thu: ['01:00 PM - 05:00 PM'],
      Fri: ['01:00 PM - 05:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D018', name: 'Dr. Neha Kapoor', specialty: 'Ophthalmology', department: 'Ophthalmology',
    qualification: 'MBBS, MS, FICO', title: 'Glaucoma & Cornea Specialist',
    experience: '8+ Years', consultTime: '20 mins', workingDays: 'Mon - Sat',
    phone: '+91 98018 89012', email: 'neha.kapoor@securclinic.com',
    status: 'Active', patients: 260, initials: 'NK', rating: 4.8, consultationFee: '700',
    schedule: {
      Mon: ['09:30 AM - 01:30 PM'],
      Tue: ['09:30 AM - 01:30 PM'],
      Wed: ['09:30 AM - 01:30 PM'],
      Thu: ['09:30 AM - 01:30 PM'],
      Fri: ['09:30 AM - 01:30 PM'],
      Sat: ['09:30 AM - 12:30 PM'],
      Sun: null,
    }
  },
  {
    id: 'D019', name: 'Dr. Harish Nair', specialty: 'Orthopedics', department: 'Orthopedics',
    qualification: 'MBBS, MS, M.Ch Ortho', title: 'Spine & Joint Surgeon',
    experience: '14+ Years', consultTime: '20 mins', workingDays: 'Mon - Fri',
    phone: '+91 98019 90123', email: 'harish.nair@securclinic.com',
    status: 'Active', patients: 310, initials: 'HN', rating: 4.9, consultationFee: '900',
    schedule: {
      Mon: ['10:00 AM - 02:00 PM'],
      Tue: ['10:00 AM - 02:00 PM'],
      Wed: ['10:00 AM - 02:00 PM'],
      Thu: ['10:00 AM - 02:00 PM'],
      Fri: ['10:00 AM - 02:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D020', name: 'Dr. Vandana Bhat', specialty: 'Gynecology', department: 'Gynecology',
    qualification: 'MBBS, DGO, DNB', title: 'High-Risk Pregnancy Specialist',
    experience: '13+ Years', consultTime: '20 mins', workingDays: 'Mon - Sat',
    phone: '+91 98020 01234', email: 'vandana.bhat@securclinic.com',
    status: 'Active', patients: 365, initials: 'VB', rating: 4.8, consultationFee: '800',
    schedule: {
      Mon: ['09:00 AM - 01:00 PM'],
      Tue: ['09:00 AM - 01:00 PM'],
      Wed: ['09:00 AM - 01:00 PM'],
      Thu: ['09:00 AM - 01:00 PM'],
      Fri: ['09:00 AM - 01:00 PM'],
      Sat: ['09:00 AM - 12:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D021', name: 'Dr. Alok Mathur', specialty: 'Neurology', department: 'Neurology',
    qualification: 'MBBS, MD, DM', title: 'Epilepsy & Sleep Specialist',
    experience: '9+ Years', consultTime: '30 mins', workingDays: 'Mon - Thu',
    phone: '+91 98021 12345', email: 'alok.mathur@securclinic.com',
    status: 'Inactive', patients: 140, initials: 'AM', rating: 4.5, consultationFee: '850',
    schedule: {
      Mon: ['02:00 PM - 05:00 PM'],
      Tue: ['02:00 PM - 05:00 PM'],
      Wed: ['02:00 PM - 05:00 PM'],
      Thu: ['02:00 PM - 05:00 PM'],
      Fri: null,
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D022', name: 'Dr. Divya Pillai', specialty: 'Dermatology', department: 'Dermatology',
    qualification: 'MBBS, MD, FAM', title: 'Trichologist & Laser Surgeon',
    experience: '6+ Years', consultTime: '15 mins', workingDays: 'Mon - Sat',
    phone: '+91 98022 23456', email: 'divya.pillai@securclinic.com',
    status: 'Active', patients: 240, initials: 'DP', rating: 4.7, consultationFee: '700',
    schedule: {
      Mon: ['11:00 AM - 04:00 PM'],
      Tue: ['11:00 AM - 04:00 PM'],
      Wed: ['11:00 AM - 04:00 PM'],
      Thu: ['11:00 AM - 04:00 PM'],
      Fri: ['11:00 AM - 04:00 PM'],
      Sat: ['10:00 AM - 02:00 PM'],
      Sun: null,
    }
  },
  {
    id: 'D023', name: 'Dr. Manoj Deshmukh', specialty: 'Pediatrics', department: 'Pediatrics',
    qualification: 'MBBS, DCH, DNB', title: 'Pediatric Pulmonologist',
    experience: '10+ Years', consultTime: '20 mins', workingDays: 'Mon - Fri',
    phone: '+91 98023 34567', email: 'manoj.deshmukh@securclinic.com',
    status: 'Active', patients: 290, initials: 'MD', rating: 4.8, consultationFee: '750',
    schedule: {
      Mon: ['09:00 AM - 01:00 PM'],
      Tue: ['09:00 AM - 01:00 PM'],
      Wed: ['09:00 AM - 01:00 PM'],
      Thu: ['09:00 AM - 01:00 PM'],
      Fri: ['09:00 AM - 01:00 PM'],
      Sat: null,
      Sun: null,
    }
  },
  {
    id: 'D024', name: 'Dr. Suresh Bhatt', specialty: 'General Medicine', department: 'General Medicine',
    qualification: 'MBBS, MD', title: 'Consultant Critical Care & Internal Med',
    experience: '12+ Years', consultTime: '15 mins', workingDays: 'Mon - Sat',
    phone: '+91 98024 45678', email: 'suresh.bhatt@securclinic.com',
    status: 'Active', patients: 370, initials: 'SB', rating: 4.8, consultationFee: '700',
    schedule: {
      Mon: ['08:00 AM - 02:00 PM'],
      Tue: ['08:00 AM - 02:00 PM'],
      Wed: ['08:00 AM - 02:00 PM'],
      Thu: ['08:00 AM - 02:00 PM'],
      Fri: ['08:00 AM - 02:00 PM'],
      Sat: ['08:00 AM - 01:00 PM'],
      Sun: null,
    }
  },
];

export const departments = [
  { id: 'DEP001', name: 'Cardiology', code: 'CARD', description: 'Diagnosis and treatment of heart-related conditions and cardiovascular diseases.', head: 'Dr. Arjun Patel', doctors: 8, status: 'Active', order: 1 },
  { id: 'DEP002', name: 'General Medicine', code: 'GMED', description: 'General healthcare, diagnosis, and treatment of common medical conditions.', head: 'Dr. Kiran Mehta', doctors: 12, status: 'Active', order: 2 },
  { id: 'DEP003', name: 'Orthopedics', code: 'ORTH', description: 'Treatment of musculoskeletal system, bones, joints, and related conditions.', head: 'Dr. Rahul Verma', doctors: 6, status: 'Active', order: 3 },
  { id: 'DEP004', name: 'Pediatrics', code: 'PEDI', description: 'Medical care for infants, children, and adolescents up to 18 years of age.', head: 'Dr. Riya Joshi', doctors: 5, status: 'Active', order: 4 },
  { id: 'DEP005', name: 'Gynecology', code: 'GYNE', description: 'Women\'s reproductive health, obstetrics, and gynecological conditions.', head: 'Dr. Kavita Singh', doctors: 7, status: 'Active', order: 5 },
  { id: 'DEP006', name: 'Neurology', code: 'NEUR', description: 'Diagnosis and treatment of nervous system disorders and neurological conditions.', head: 'Dr. Sameer Bose', doctors: 4, status: 'Active', order: 6 },
  { id: 'DEP007', name: 'Dermatology', code: 'DERM', description: 'Diagnosis and treatment of skin, hair, and nail conditions.', head: 'Dr. Priya Tiwari', doctors: 3, status: 'Unavailable', order: 7 },
  { id: 'DEP008', name: 'Ophthalmology', code: 'OPHT', description: 'Diagnosis and treatment of eye disorders and vision-related conditions.', head: 'Dr. Vikram Das', doctors: 4, status: 'Active', order: 8 },
];

export const appointments = [
  { id: 'APT001', patient: 'Priya Sharma', patientId: 'P0012', doctor: 'Dr. Arjun Patel', department: 'Cardiology', date: '2025-05-20', time: '09:00 AM', type: 'Consultation', status: 'Confirmed', duration: '20 min', notes: 'BP monitoring follow-up', initials: 'PS' },
  { id: 'APT002', patient: 'Rohit Kumar', patientId: 'P0013', doctor: 'Dr. Rahul Verma', department: 'Orthopedics', date: '2025-05-20', time: '10:30 AM', type: 'Follow-up', status: 'Confirmed', duration: '15 min', notes: 'Post surgery check', initials: 'RK' },
  { id: 'APT003', patient: 'Anjali Verma', patientId: 'P0014', doctor: 'Dr. Kavita Singh', department: 'Gynecology', date: '2025-05-20', time: '11:00 AM', type: 'Routine', status: 'Pending', duration: '25 min', notes: '', initials: 'AV' },
  { id: 'APT004', patient: 'Vikram Singh', patientId: 'P0015', doctor: 'Dr. Arjun Patel', department: 'Cardiology', date: '2025-05-20', time: '02:00 PM', type: 'Emergency', status: 'Confirmed', duration: '30 min', notes: 'Chest pain evaluation', initials: 'VS' },
  { id: 'APT005', patient: 'Meera Iyer', patientId: 'P0016', doctor: 'Dr. Kiran Mehta', department: 'General Medicine', date: '2025-05-20', time: '03:30 PM', type: 'Consultation', status: 'Cancelled', duration: '15 min', notes: '', initials: 'MI' },
  { id: 'APT006', patient: 'Sunita Gupta', patientId: 'P0018', doctor: 'Dr. Riya Joshi', department: 'Pediatrics', date: '2025-05-21', time: '09:00 AM', type: 'Vaccination', status: 'Confirmed', duration: '15 min', notes: 'MMR vaccine', initials: 'SG' },
  { id: 'APT007', patient: 'Deepak Malhotra', patientId: 'P0019', doctor: 'Dr. Arjun Patel', department: 'Cardiology', date: '2025-05-21', time: '10:00 AM', type: 'Follow-up', status: 'Pending', duration: '20 min', notes: 'ECG review', initials: 'DM' },
  { id: 'APT008', patient: 'Arjun Nair', patientId: 'P0017', doctor: 'Dr. Rahul Verma', department: 'Orthopedics', date: '2025-05-22', time: '11:00 AM', type: 'Consultation', status: 'Confirmed', duration: '20 min', notes: '', initials: 'AN' },
];

export const users = [
  { id: 'U001', name: 'Rahul Sharma', email: 'rahul.sharma@securclinic.com', role: 'Super Admin', status: 'Active', lastLogin: '2025-05-20 09:15 AM', phone: '+91 98765 43210', department: 'Administration', employeeId: 'EMP001', initials: 'RS', joiningDate: '2022-01-15' },
  { id: 'U002', name: 'Priya Nair', email: 'priya.nair@securclinic.com', role: 'Admin', status: 'Active', lastLogin: '2025-05-20 08:45 AM', phone: '+91 87654 32109', department: 'Reception', employeeId: 'EMP002', initials: 'PN', joiningDate: '2022-03-10' },
  { id: 'U003', name: 'Arjun Patel', email: 'arjun.patel@securclinic.com', role: 'Manager', status: 'Active', lastLogin: '2025-05-19 05:30 PM', phone: '+91 76543 21098', department: 'Cardiology', employeeId: 'EMP003', initials: 'AP', joiningDate: '2021-11-20' },
  { id: 'U004', name: 'Deepika Rao', email: 'deepika.rao@securclinic.com', role: 'Admin', status: 'Inactive', lastLogin: '2025-05-10 02:15 PM', phone: '+91 65432 10987', department: 'Billing', employeeId: 'EMP004', initials: 'DR', joiningDate: '2023-02-01' },
  { id: 'U005', name: 'Karan Mehta', email: 'karan.mehta@securclinic.com', role: 'Manager', status: 'Active', lastLogin: '2025-05-20 10:00 AM', phone: '+91 54321 09876', department: 'IT', employeeId: 'EMP005', initials: 'KM', joiningDate: '2022-07-15' },
];

export const dashboardStats = {
  totalPatients: 1247,
  todayAppointments: 28,
  availableDoctors: 18,
  monthlyRevenue: '₹8,42,500',
  patientChange: '+12%',
  appointmentChange: '+5',
  doctorChange: '-2',
  revenueChange: '+18%',
};

export const recentActivity = [
  { id: 1, type: 'appointment', title: 'New appointment booked', description: 'Priya Sharma — Dr. Arjun Patel, Cardiology', time: '5 min ago', color: '#1554EF' },
  { id: 2, type: 'patient', title: 'New patient registered', description: 'Rohit Kumar — P0013 — General Medicine', time: '18 min ago', color: '#16A34A' },
  { id: 3, type: 'record', title: 'Medical record uploaded', description: 'Anjali Verma — Lab Report — Gynecology', time: '45 min ago', color: '#7C3AED' },
  { id: 4, type: 'billing', title: 'Payment received', description: 'Vikram Singh — Invoice #INV-2025-441 — ₹3,200', time: '1 hr ago', color: '#EA580C' },
  { id: 5, type: 'appointment', title: 'Appointment cancelled', description: 'Meera Iyer — Dr. Kiran Mehta, General Medicine', time: '2 hrs ago', color: '#64748B' },
];

export const timeSlots = [
  '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM',
];

export const bookedSlots = ['08:00 AM', '09:30 AM', '11:00 AM', '02:00 PM', '04:00 PM'];

export const hospitalInfo = {
  name: 'SecurClinic Hospital',
  id: 'HOSP-2022-MH-001',
  type: 'Multi-Specialty',
  established: '2018',
  beds: '250',
  description: 'SecurClinic is a premier multi-specialty hospital dedicated to providing world-class healthcare services with cutting-edge technology and compassionate care.',
  address1: '14, Linking Road, Bandra West',
  address2: 'Near National College',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400050',
  country: 'India',
  phone: '+91 22 6789 0123',
  email: 'info@securclinic.com',
  website: 'www.securclinic.com',
};

export const permissions = {
  userManagement: ['View Users', 'Add Users', 'Edit Users', 'Delete Users'],
  appointments: ['View Appointments', 'Create Appointments', 'Edit Appointments', 'Cancel Appointments'],
  reports: ['View Reports', 'Export Reports'],
  settings: ['System Settings', 'General Settings'],
  roleManagement: ['View Roles', 'Manage Roles'],
};

export const backupHistory = [
  { id: 'BAK001', name: 'Full_Backup_20May2025', date: '2025-05-20 02:00 AM', size: '2.4 GB', type: 'Full', status: 'Success' },
  { id: 'BAK002', name: 'Incremental_19May2025', date: '2025-05-19 02:00 AM', size: '320 MB', type: 'Incremental', status: 'Success' },
  { id: 'BAK003', name: 'Incremental_18May2025', date: '2025-05-18 02:00 AM', size: '285 MB', type: 'Incremental', status: 'Success' },
  { id: 'BAK004', name: 'Full_Backup_13May2025', date: '2025-05-13 02:00 AM', size: '2.2 GB', type: 'Full', status: 'Success' },
  { id: 'BAK005', name: 'Incremental_12May2025', date: '2025-05-12 02:00 AM', size: '198 MB', type: 'Incremental', status: 'Failed' },
];
