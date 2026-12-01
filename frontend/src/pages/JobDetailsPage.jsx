import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Calendar,
  DollarSign,
  Stethoscope,
  Bookmark,
  Share2,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';
import { api } from '../services/api';
import {
  formatPay,
  formatPostedDate,
  getJobTypeBadgeClass,
  getSavedJobIds,
  toggleSavedJobId,
} from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import ApplicationForm from '../components/ApplicationForm';

function TextBlockList({ text }) {
  if (!text) return null;
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <ul className="space-y-2.5 text-[#17212B] text-sm sm:text-[15px] leading-relaxed">
      {lines.map((line, idx) => {
        const clean = line.replace(/^[-•*]\s*/, '');
        return (
          <li key={idx} className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-1" />
            <span>{clean}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function JobDetailsPage() {
  const { identifier } = useParams();
  const { showToast } = useToast();
  const applySectionRef = useRef(null);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savedIds, setSavedIds] = useState(() => getSavedJobIds());

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');

    api
      .getJobDetail(identifier)
      .then((res) => {
        if (mounted) setJob(res.job);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Job not found.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [identifier]);

  const handleToggleSave = () => {
    if (!job) return;
    const { savedIds: nextIds, isSaved } = toggleSavedJobId(job.id);
    setSavedIds(nextIds);
    showToast(isSaved ? 'Job saved to your bookmarks.' : 'Removed from saved jobs.', 'info');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Job link copied to clipboard!', 'success');
    } catch {
      showToast('Copy the URL from your browser address bar to share.', 'info');
    }
  };

  const scrollToApply = () => {
    applySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-6 w-32 bg-slate-200 rounded" />
          <div className="h-10 w-2/3 bg-slate-200 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-96 bg-white rounded-2xl border border-[#E2E8F0]" />
            <div className="h-80 bg-white rounded-2xl border border-[#E2E8F0]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 shadow-sm">
          <Briefcase className="h-12 w-12 text-[#64748B]/60 mx-auto" />
          <h1 className="mt-4 text-2xl font-bold text-[#17212B]">Position Unavailable</h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {error || 'This job posting may have been filled, closed, or expired.'}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3065F5] text-white text-sm font-semibold hover:bg-[#2554D9]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Jobs
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = savedIds.includes(job.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#3065F5] transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Jobs
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getJobTypeBadgeClass(
                    job.job_type
                  )}`}
                >
                  {job.job_type}
                </span>
                <span className="text-xs font-semibold text-[#64748B] bg-[#F5F7FA] px-3 py-1 rounded-full border border-[#E2E8F0]">
                  Job ID: {job.job_code}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#17212B] hover:bg-[#F5F7FA]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </button>
                <button
                  type="button"
                  onClick={handleToggleSave}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                    isSaved
                      ? 'bg-blue-50 border-blue-200 text-[#3065F5]'
                      : 'border-[#E2E8F0] text-[#17212B] hover:bg-[#F5F7FA]'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-[#17212B] leading-tight">
              {job.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#3065F5]" />
                {job.city}, {job.state}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Stethoscope className="h-4 w-4 text-[#3065F5]" />
                {job.specialty} ({job.staff_type})
              </span>
              <span>Posted {formatPostedDate(job.published_at || job.created_at)}</span>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-6">
            <section>
              <h2 className="text-lg font-bold text-[#17212B] mb-3">Job Description</h2>
              <p className="text-[#17212B] text-sm sm:text-[15px] leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </section>

            <section className="pt-6 border-t border-[#E2E8F0]">
              <h2 className="text-lg font-bold text-[#17212B] mb-3">
                Requirements &amp; Qualifications
              </h2>
              <TextBlockList text={job.requirements} />
            </section>

            {job.benefits && (
              <section className="pt-6 border-t border-[#E2E8F0]">
                <h2 className="text-lg font-bold text-[#17212B] mb-3">Benefits &amp; Perks</h2>
                <TextBlockList text={job.benefits} />
              </section>
            )}
          </div>

          {/* Application Form Section */}
          <div
            ref={applySectionRef}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-sm"
          >
            <h2 className="text-xl font-bold text-[#17212B]">Apply for this Position</h2>
            <p className="text-sm text-[#64748B] mt-1 mb-6">
              Complete the quick form below—no account registration required.
            </p>
            <ApplicationForm job={job} />
          </div>
        </div>

        {/* Sticky Job Summary Card on Desktop */}
        <aside className="lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Estimated Compensation
              </span>
              <p className="mt-1 text-2xl font-bold text-[#3065F5]">
                {formatPay(job.pay_min, job.pay_max, job.pay_frequency)}
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-[#E2E8F0] text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Job Type
                </span>
                <span className="font-semibold text-[#17212B]">{job.job_type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] flex items-center gap-2">
                  <Stethoscope className="h-4 w-4" />
                  Staff Type
                </span>
                <span className="font-semibold text-[#17212B]">{job.staff_type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Shift
                </span>
                <span className="font-semibold text-[#17212B]">
                  {job.shift} ({job.hours_per_week || 36} hrs/wk)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Duration
                </span>
                <span className="font-semibold text-[#17212B]">
                  {job.contract_duration || 'Ongoing'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Pay Frequency
                </span>
                <span className="font-semibold text-[#17212B]">{job.pay_frequency}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToApply}
              className="w-full rounded-xl bg-[#3065F5] hover:bg-[#2554D9] px-5 py-3 text-sm font-semibold text-white transition-colors shadow-sm"
            >
              Apply Now
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
