import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Calendar,
  DollarSign,
  Bookmark,
  Stethoscope,
  ArrowRight,
} from 'lucide-react';
import {
  formatPay,
  formatPostedDate,
  getJobTypeBadgeClass,
} from '../utils/formatters';

export default function JobCard({ job, isSaved, onToggleSave, onApply }) {
  return (
    <article className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-[#3065F5]/40 transition-all duration-200 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getJobTypeBadgeClass(
                job.job_type
              )}`}
            >
              {job.job_type}
            </span>
            <span className="text-xs font-medium text-[#64748B] bg-[#F5F7FA] px-2.5 py-0.5 rounded-full border border-[#E2E8F0]">
              {job.job_code}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(job.id)}
            className={`p-2 rounded-lg border transition-colors ${
              isSaved
                ? 'bg-blue-50 border-blue-200 text-[#3065F5]'
                : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#3065F5] hover:border-blue-200'
            }`}
            aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
            title={isSaved ? 'Saved' : 'Save Job'}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <Link to={`/jobs/${job.job_code}`} className="block mt-3 group">
          <h3 className="text-lg font-bold text-[#17212B] group-hover:text-[#3065F5] transition-colors leading-snug">
            {job.title}
          </h3>
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <Stethoscope className="h-4 w-4 text-[#3065F5]" />
            {job.specialty} · {job.staff_type}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#64748B]" />
            {job.city}, {job.state}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-[#F5F7FA] rounded-xl p-3 border border-[#E2E8F0]/70">
          <div>
            <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              Pay
            </span>
            <p className="text-sm font-bold text-[#17212B] mt-0.5">
              {formatPay(job.pay_min, job.pay_max, job.pay_frequency)}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Shift
            </span>
            <p className="text-sm font-semibold text-[#17212B] mt-0.5">
              {job.shift} ({job.hours_per_week || 36}h/wk)
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-[11px] font-medium text-[#64748B] uppercase tracking-wider flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Duration
            </span>
            <p className="text-sm font-semibold text-[#17212B] mt-0.5">
              {job.contract_duration || 'Ongoing'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#64748B]">
          Posted {formatPostedDate(job.published_at || job.created_at)}
        </span>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Link
            to={`/jobs/${job.job_code}`}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#17212B] hover:bg-[#F5F7FA] transition-colors"
          >
            View Details
          </Link>
          <button
            type="button"
            onClick={() => onApply(job)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#3065F5] hover:bg-[#2554D9] text-sm font-semibold text-white transition-colors shadow-sm"
          >
            Apply Now
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
