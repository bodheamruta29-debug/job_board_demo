const JOB_TYPES = [
  'Contract',
  'Travel',
  'Permanent',
  'Locum',
  'Per Diem',
  'Full-Time',
  'Part-Time',
];

const STAFF_TYPES = [
  'RN',
  'CNA',
  'LPN',
  'LVN',
  'Allied Health',
  'Physician',
  'Nurse Practitioner',
];

const SPECIALTIES = [
  'ICU',
  'Emergency Room',
  'Medical Surgical',
  'Pediatrics',
  'Telemetry',
  'Operating Room',
  'Labor & Delivery',
  'Geriatrics',
  'Primary Care',
  'Radiology',
  'Oncology',
  'Behavioral Health',
  'Other',
];

const SHIFTS = ['Day', 'Night', 'Evening', 'Rotating'];

const PAY_FREQUENCIES = ['Weekly', 'Hourly', 'Annual'];

const JOB_STATUSES = ['draft', 'published', 'closed'];

const APPLICATION_STATUSES = [
  'New',
  'Under Review',
  'Shortlisted',
  'Hired',
  'Rejected',
];

module.exports = {
  JOB_TYPES,
  STAFF_TYPES,
  SPECIALTIES,
  SHIFTS,
  PAY_FREQUENCIES,
  JOB_STATUSES,
  APPLICATION_STATUSES,
};
