const {
  JOB_TYPES,
  STAFF_TYPES,
  SHIFTS,
  PAY_FREQUENCIES,
  JOB_STATUSES,
  APPLICATION_STATUSES,
} = require('../config/constants');

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function sanitizeText(value, maxLen = 5000) {
  if (value === undefined || value === null) return '';
  return String(value).trim().slice(0, maxLen);
}

function validateCandidatePayload(body) {
  const errors = [];
  const firstName = sanitizeText(body.first_name, 100);
  const lastName = sanitizeText(body.last_name, 100);
  const email = sanitizeText(body.email, 190).toLowerCase();
  const phone = sanitizeText(body.phone, 40);
  const designation = sanitizeText(body.designation, 100);
  const yearsExperience = Number(body.years_experience);
  const consentAccepted =
    body.consent_accepted === true ||
    body.consent_accepted === 'true' ||
    body.consent_accepted === '1' ||
    body.consent_accepted === 1;

  if (!firstName) errors.push('First name is required.');
  if (!lastName) errors.push('Last name is required.');
  if (!isValidEmail(email)) errors.push('A valid email address is required.');
  if (!isValidPhone(phone)) errors.push('A valid phone number is required.');
  if (!designation) errors.push('Professional designation is required.');
  if (Number.isNaN(yearsExperience) || yearsExperience < 0 || yearsExperience > 60) {
    errors.push('Years of experience must be between 0 and 60.');
  }
  if (!consentAccepted) {
    errors.push('You must accept the privacy policy to submit.');
  }

  return {
    errors,
    data: {
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      designation,
      years_experience: Number(yearsExperience.toFixed(1)),
      preferred_specialty: sanitizeText(body.preferred_specialty, 120) || null,
      preferred_location: sanitizeText(body.preferred_location, 120) || null,
      consent_accepted: 1,
    },
  };
}

function validateJobPayload(body) {
  const errors = [];
  const title = sanitizeText(body.title, 200);
  const jobCode = sanitizeText(body.job_code, 32).toUpperCase();
  const jobType = sanitizeText(body.job_type, 40);
  const staffType = sanitizeText(body.staff_type, 40);
  const specialty = sanitizeText(body.specialty, 120);
  const city = sanitizeText(body.city, 120);
  const state = sanitizeText(body.state, 60);
  const payMin = Number(body.pay_min);
  const payMax = Number(body.pay_max);
  const payFrequency = sanitizeText(body.pay_frequency, 20) || 'Weekly';
  const shift = sanitizeText(body.shift, 20) || 'Day';
  const contractDuration = sanitizeText(body.contract_duration, 80) || null;
  const hoursPerWeek = body.hours_per_week ? Number(body.hours_per_week) : 36;
  const description = sanitizeText(body.description, 15000);
  const requirements = sanitizeText(body.requirements, 15000);
  const benefits = sanitizeText(body.benefits, 15000) || null;
  const expirationDate = sanitizeText(body.expiration_date, 20) || null;
  const status = sanitizeText(body.status, 20).toLowerCase() || 'draft';

  if (!title) errors.push('Job title is required.');
  if (!JOB_TYPES.includes(jobType)) errors.push('Valid job type is required.');
  if (!STAFF_TYPES.includes(staffType)) errors.push('Valid staff type is required.');
  if (!specialty) errors.push('Specialty is required.');
  if (!city) errors.push('City is required.');
  if (!state) errors.push('State is required.');
  if (Number.isNaN(payMin) || payMin <= 0) errors.push('Valid minimum pay is required.');
  if (Number.isNaN(payMax) || payMax < payMin) {
    errors.push('Maximum pay must be greater than or equal to minimum pay.');
  }
  if (!PAY_FREQUENCIES.includes(payFrequency)) errors.push('Valid pay frequency is required.');
  if (!SHIFTS.includes(shift)) errors.push('Valid shift is required.');
  if (Number.isNaN(hoursPerWeek) || hoursPerWeek < 1 || hoursPerWeek > 168) {
    errors.push('Hours per week must be between 1 and 168.');
  }
  if (!description) errors.push('Job description is required.');
  if (!requirements) errors.push('Requirements are required.');
  if (!JOB_STATUSES.includes(status)) errors.push('Valid job status is required.');
  if (expirationDate && !/^\d{4}-\d{2}-\d{2}$/.test(expirationDate)) {
    errors.push('Expiration date must be in YYYY-MM-DD format.');
  }

  return {
    errors,
    data: {
      job_code: jobCode,
      title,
      job_type: jobType,
      staff_type: staffType,
      specialty,
      city,
      state,
      pay_min: payMin,
      pay_max: payMax,
      pay_frequency: payFrequency,
      shift,
      contract_duration: contractDuration,
      hours_per_week: Math.round(hoursPerWeek),
      description,
      requirements,
      benefits,
      expiration_date: expirationDate,
      status,
    },
  };
}

function isValidApplicationStatus(status) {
  return APPLICATION_STATUSES.includes(status);
}

module.exports = {
  isValidEmail,
  isValidPhone,
  sanitizeText,
  validateCandidatePayload,
  validateJobPayload,
  isValidApplicationStatus,
};
