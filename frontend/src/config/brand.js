// Central Brand & Client Customization Configuration
// Update these values to rebrand the job board for any healthcare staffing client.

export const BRAND_CONFIG = {
  companyName: 'PulseCare Staffing',
  shortName: 'PulseCare',
  tagline: 'Connecting dedicated clinicians with top healthcare facilities nationwide.',
  supportEmail: 'recruiting@pulsecarestaffing.com',
  // Set logoUrl to an image path (e.g., '/logo.png') to replace the default icon mark
  logoUrl: '',
  colors: {
    primary: '#3065F5',
    dark: '#17212B',
    background: '#F5F7FA',
    white: '#FFFFFF',
    mutedText: '#64748B',
    border: '#E2E8F0',
    success: '#16A34A',
  },
  privacyPolicySummary:
    'Your resume and contact information are used solely for recruitment evaluation and will never be sold or shared publicly.',
};

export const FILTER_OPTIONS = {
  jobTypes: [
    'Contract',
    'Travel',
    'Permanent',
    'Locum',
    'Per Diem',
    'Full-Time',
    'Part-Time',
  ],
  staffTypes: [
    'RN',
    'CNA',
    'LPN',
    'LVN',
    'Allied Health',
    'Physician',
    'Nurse Practitioner',
  ],
  specialties: [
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
  ],
  shifts: ['Day', 'Night', 'Evening', 'Rotating'],
  payFrequencies: ['Weekly', 'Hourly', 'Annual'],
  applicationStatuses: ['New', 'Under Review', 'Shortlisted', 'Hired', 'Rejected'],
};
