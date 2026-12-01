import React, { useEffect, useState } from 'react';
import { Loader2, Save, ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';
import { FILTER_OPTIONS } from '../../config/brand';
import { useToast } from '../../context/ToastContext';

const EMPTY_JOB = {
  job_code: '',
  title: '',
  job_type: 'Travel',
  staff_type: 'RN',
  specialty: 'ICU',
  city: '',
  state: '',
  pay_min: '',
  pay_max: '',
  pay_frequency: 'Weekly',
  shift: 'Day',
  contract_duration: '13 Weeks',
  hours_per_week: 36,
  description: '',
  requirements: '',
  benefits: '',
  expiration_date: '',
  status: 'published',
};

export default function JobFormView({ initialJob = null, onSaved, onCancel }) {
  const { showToast } = useToast();
  const isEditing = Boolean(initialJob?.id);

  const [form, setForm] = useState(() => {
    if (!initialJob) return EMPTY_JOB;
    return {
      ...EMPTY_JOB,
      ...initialJob,
      expiration_date: initialJob.expiration_date
        ? String(initialJob.expiration_date).slice(0, 10)
        : '',
    };
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) {
      api
        .getNextJobCode()
        .then((res) => setForm((prev) => ({ ...prev, job_code: res.job_code })))
        .catch(() => {});
    }
  }, [isEditing]);

  const handleSubmit = async (e, forcedStatus = null) => {
    if (e) e.preventDefault();
    setError('');
    try {
      setSaving(true);
      const payload = {
        ...form,
        status: forcedStatus || form.status,
      };
      if (isEditing) {
        await api.updateJob(initialJob.id, payload);
        showToast('Job updated successfully.', 'success');
      } else {
        await api.createJob(payload);
        showToast(
          payload.status === 'published'
            ? 'Job published to the public board!'
            : 'Job saved as draft.',
          'success'
        );
      }
      onSaved();
    } catch (err) {
      setError(err.message || 'Failed to save job.');
      showToast(err.message || 'Failed to save job.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-xl font-bold text-[#17212B]">
            {isEditing ? `Edit Job (${initialJob.job_code})` : 'Add New Job'}
          </h2>
          <p className="text-sm text-[#64748B] mt-0.5">
            Fill in the details below. Published jobs appear immediately on the public job board.
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm font-medium text-[#17212B] hover:bg-[#F5F7FA]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Jobs
          </button>
        )}
      </div>

      {error && (
        <div className="mt-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e)} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Job Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none focus:ring-2 focus:ring-[#3065F5]/15"
              placeholder="e.g. Travel ICU Registered Nurse (RN)"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Job ID (Auto)
            </label>
            <input
              type="text"
              value={form.job_code}
              onChange={(e) => setForm({ ...form, job_code: e.target.value })}
              disabled={isEditing}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3.5 py-2.5 text-sm font-semibold text-[#17212B]"
              placeholder="HC-1015"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">Job Type</label>
            <select
              value={form.job_type}
              onChange={(e) => setForm({ ...form, job_type: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            >
              {FILTER_OPTIONS.jobTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">Staff Type</label>
            <select
              value={form.staff_type}
              onChange={(e) => setForm({ ...form, staff_type: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            >
              {FILTER_OPTIONS.staffTypes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">Specialty</label>
            <select
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            >
              {FILTER_OPTIONS.specialties.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              City <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
              placeholder="Austin"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              State <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
              placeholder="TX"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Minimum Pay <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              value={form.pay_min}
              onChange={(e) => setForm({ ...form, pay_min: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
              placeholder="2800"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Maximum Pay <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              value={form.pay_max}
              onChange={(e) => setForm({ ...form, pay_max: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
              placeholder="3200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Pay Frequency
            </label>
            <select
              value={form.pay_frequency}
              onChange={(e) => setForm({ ...form, pay_frequency: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            >
              {FILTER_OPTIONS.payFrequencies.map((pf) => (
                <option key={pf} value={pf}>
                  {pf}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">Shift</label>
            <select
              value={form.shift}
              onChange={(e) => setForm({ ...form, shift: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            >
              {FILTER_OPTIONS.shifts.map((sh) => (
                <option key={sh} value={sh}>
                  {sh}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Contract Duration
            </label>
            <input
              type="text"
              value={form.contract_duration}
              onChange={(e) => setForm({ ...form, contract_duration: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
              placeholder="13 Weeks"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Hours / Week
            </label>
            <input
              type="number"
              min="1"
              max="168"
              value={form.hours_per_week}
              onChange={(e) => setForm({ ...form, hours_per_week: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Expiration Date
            </label>
            <input
              type="date"
              value={form.expiration_date}
              onChange={(e) => setForm({ ...form, expiration_date: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">Job Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            >
              <option value="published">Published (Visible on Job Board)</option>
              <option value="draft">Draft (Hidden)</option>
              <option value="closed">Closed (Hidden)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#17212B] mb-1">
            Job Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
            placeholder="Describe unit acuity, facility highlights, and day-to-day responsibilities..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">
              Requirements &amp; Qualifications <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
              placeholder="- Active RN license&#10;- 2+ years ICU experience&#10;- BLS & ACLS"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#17212B] mb-1">Benefits</label>
            <textarea
              rows={4}
              value={form.benefits}
              onChange={(e) => setForm({ ...form, benefits: e.target.value })}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#3065F5] focus:outline-none"
              placeholder="- Weekly direct deposit&#10;- Medical, dental, and vision&#10;- 401(k) match"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-end gap-3">
          {!isEditing && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(null, 'draft')}
              className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#17212B] hover:bg-[#F5F7FA] disabled:opacity-50"
            >
              Save as Draft
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3065F5] hover:bg-[#2554D9] disabled:opacity-60 text-sm font-semibold text-white shadow-sm"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isEditing ? 'Save Changes' : 'Save Job'}
          </button>
        </div>
      </form>
    </div>
  );
}
