import React, { useState } from 'react';
import { Upload, CheckCircle2, FileText, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { BRAND_CONFIG, FILTER_OPTIONS } from '../config/brand';
import { useToast } from '../context/ToastContext';

const ALLOWED_EXT = ['.pdf', '.doc', '.docx'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function ApplicationForm({ job = null, onSuccess }) {
  const { showToast } = useToast();
  const isTalentPool = !job;

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    designation: job?.staff_type || 'RN',
    years_experience: '',
    preferred_specialty: '',
    preferred_location: '',
    consent_accepted: false,
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setErrorMsg('');
    if (!file) {
      setResumeFile(null);
      return;
    }

    const lower = file.name.toLowerCase();
    const hasValidExt = ALLOWED_EXT.some((ext) => lower.endsWith(ext));
    if (!hasValidExt) {
      setErrorMsg('Please upload a PDF, DOC, or DOCX file.');
      setResumeFile(null);
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg('Resume file size must be 5 MB or less.');
      setResumeFile(null);
      return;
    }

    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');

    if (
      !form.first_name.trim() ||
      !form.last_name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.designation.trim() ||
      form.years_experience === ''
    ) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    if (!resumeFile) {
      setErrorMsg('Please attach your resume (PDF, DOC, or DOCX up to 5 MB).');
      return;
    }

    if (!form.consent_accepted) {
      setErrorMsg('Please accept the privacy policy consent to continue.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = new FormData();
      if (job?.id) {
        payload.append('job_id', String(job.id));
      }
      payload.append('first_name', form.first_name.trim());
      payload.append('last_name', form.last_name.trim());
      payload.append('email', form.email.trim());
      payload.append('phone', form.phone.trim());
      payload.append('designation', form.designation.trim());
      payload.append('years_experience', form.years_experience);
      if (isTalentPool) {
        payload.append('preferred_specialty', form.preferred_specialty.trim());
        payload.append('preferred_location', form.preferred_location.trim());
      }
      payload.append('consent_accepted', 'true');
      payload.append('resume', resumeFile);

      if (isTalentPool) {
        await api.submitTalentPool(payload);
        showToast('Resume submitted to our talent pool!', 'success');
      } else {
        await api.submitApplication(payload);
        showToast('Application submitted successfully!', 'success');
      }

      setSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMsg(err.message || 'Submission failed. Please try again.');
      showToast(err.message || 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center">
        <CheckCircle2 className="h-12 w-12 text-[#16A34A] mx-auto" />
        <h3 className="mt-3 text-lg font-bold text-[#17212B]">
          {isTalentPool ? 'Resume Received!' : 'Application Submitted!'}
        </h3>
        <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">
          {isTalentPool
            ? 'Thank you for joining our talent pool. Our clinical recruiting team will review your profile and reach out when a matching role opens.'
            : `Thank you for applying to ${job.title} (${job.job_code}). Our recruiting team will review your application shortly.`}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#17212B] mb-1">
            First Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
            placeholder="Jane"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#17212B] mb-1">
            Last Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
            placeholder="Doe"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#17212B] mb-1">
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
            placeholder="jane.doe@example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#17212B] mb-1">
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
            placeholder="(555) 234-5678"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#17212B] mb-1">
            Professional Designation <span className="text-rose-500">*</span>
          </label>
          <select
            required
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
          >
            {FILTER_OPTIONS.staffTypes.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#17212B] mb-1">
            Years of Experience <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            max="60"
            step="0.5"
            required
            value={form.years_experience}
            onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
            placeholder="e.g. 3"
          />
        </div>
      </div>

      {isTalentPool && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Preferred Specialty
            </label>
            <select
              value={form.preferred_specialty}
              onChange={(e) =>
                setForm({ ...form, preferred_specialty: e.target.value })
              }
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
            >
              <option value="">Any Specialty</option>
              {FILTER_OPTIONS.specialties.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Preferred Location
            </label>
            <input
              type="text"
              value={form.preferred_location}
              onChange={(e) =>
                setForm({ ...form, preferred_location: e.target.value })
              }
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
              placeholder="City, State or Nationwide"
            />
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-[#17212B] mb-1">
          Resume Upload (PDF, DOC, DOCX · Max 5 MB) <span className="text-rose-500">*</span>
        </label>
        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E2E8F0] hover:border-[#3065F5] bg-[#F5F7FA]/60 px-4 py-5 cursor-pointer transition-colors">
          {resumeFile ? (
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#17212B]">
              <FileText className="h-5 w-5 text-[#3065F5]" />
              <span>{resumeFile.name}</span>
              <span className="text-xs text-[#64748B]">
                ({(resumeFile.size / (1024 * 1024)).toFixed(2)} MB)
              </span>
            </div>
          ) : (
            <div className="text-center">
              <Upload className="h-6 w-6 text-[#3065F5] mx-auto mb-1.5" />
              <p className="text-sm font-medium text-[#17212B]">
                Click to select your resume
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                Accepted formats: .pdf, .doc, .docx up to 5 MB
              </p>
            </div>
          )}
          <input
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#64748B] cursor-pointer">
        <input
          type="checkbox"
          checked={form.consent_accepted}
          onChange={(e) => setForm({ ...form, consent_accepted: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-[#E2E8F0] text-[#3065F5] focus:ring-[#3065F5]"
        />
        <span>
          I consent to the processing of my personal information and resume for recruitment
          purposes. {BRAND_CONFIG.privacyPolicySummary}
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#3065F5] hover:bg-[#2554D9] disabled:opacity-60 px-5 py-3 text-sm font-semibold text-white transition-colors shadow-sm"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting
          ? 'Submitting...'
          : isTalentPool
          ? 'Submit Resume to Talent Pool'
          : 'Submit Application'}
      </button>
    </form>
  );
}
