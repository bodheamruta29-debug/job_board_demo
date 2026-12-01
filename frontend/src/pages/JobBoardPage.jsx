import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Bookmark,
  ArrowUpDown,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { api } from '../services/api';
import { getSavedJobIds, toggleSavedJobId } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import FilterSidebar from '../components/FilterSidebar';
import JobCard from '../components/JobCard';
import Modal from '../components/Modal';
import ApplicationForm from '../components/ApplicationForm';

const INITIAL_FILTERS = {
  q: '',
  location: '',
  job_type: [],
  staff_type: [],
  specialty: [],
  shift: [],
  city: '',
  state: '',
};

export default function JobBoardPage({ onOpenTalentPool }) {
  const { showToast } = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [meta, setMeta] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [savedIds, setSavedIds] = useState(() => getSavedJobIds());
  const [applyModalJob, setApplyModalJob] = useState(null);

  useEffect(() => {
    api
      .getJobsMeta()
      .then((data) => setMeta(data))
      .catch(() => {});
  }, []);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.getJobs({
        q: filters.q,
        location: filters.location,
        job_type: filters.job_type.join(','),
        staff_type: filters.staff_type.join(','),
        specialty: filters.specialty.join(','),
        shift: filters.shift.join(','),
        city: filters.city,
        state: filters.state,
        sort,
        page,
        limit: 8,
      });
      setJobs(res.jobs || []);
      setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load job listings.');
    } finally {
      setLoading(false);
    }
  }, [filters, sort, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      q: searchInput,
      location: locationInput,
    }));
  };

  const handleToggleMultiFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((item) => item !== value) : [...prev[key], value],
      };
    });
  };

  const handleChangeFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearAll = () => {
    setSearchInput('');
    setLocationInput('');
    setFilters(INITIAL_FILTERS);
    setShowSavedOnly(false);
    setPage(1);
  };

  const handleToggleSave = (jobId) => {
    const { savedIds: nextIds, isSaved } = toggleSavedJobId(jobId);
    setSavedIds(nextIds);
    showToast(isSaved ? 'Job saved to your bookmarks.' : 'Removed from saved jobs.', 'info');
  };

  const activeFilterCount = useMemo(() => {
    return (
      filters.job_type.length +
      filters.staff_type.length +
      filters.specialty.length +
      filters.shift.length +
      (filters.city.trim() ? 1 : 0) +
      (filters.state.trim() ? 1 : 0) +
      (filters.q.trim() ? 1 : 0) +
      (filters.location.trim() ? 1 : 0)
    );
  }, [filters]);

  const displayedJobs = useMemo(() => {
    if (!showSavedOnly) return jobs;
    return jobs.filter((job) => savedIds.includes(job.id));
  }, [jobs, showSavedOnly, savedIds]);

  return (
    <div>
      {/* Search Hero Section */}
      <section className="bg-gradient-to-b from-[#17212B] to-[#1E2B38] text-white py-12 sm:py-16 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3065F5]/20 border border-[#3065F5]/40 text-blue-200 text-xs font-semibold tracking-wide">
              <Briefcase className="h-3.5 w-3.5" />
              {loading ? 'Loading openings...' : `${pagination.total} Active Opportunities Available`}
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-tight">
              Find Your Next Opportunity
            </h1>
            <p className="mt-3 text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              Explore travel, contract, per diem, and permanent clinical positions with transparent
              compensation and dedicated recruiter support.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 bg-white rounded-2xl p-2.5 shadow-xl border border-[#E2E8F0] grid grid-cols-1 md:grid-cols-12 gap-2.5"
          >
            <div className="md:col-span-5 relative flex items-center">
              <Search className="h-5 w-5 text-[#64748B] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Job title, specialty, or job ID..."
                className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-[#17212B] placeholder:text-[#64748B] focus:outline-none focus:bg-[#F5F7FA]"
              />
            </div>

            <div className="md:col-span-4 relative flex items-center md:border-l border-[#E2E8F0]">
              <MapPin className="h-5 w-5 text-[#64748B] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="City or state (e.g. Austin, TX)"
                className="w-full pl-11 pr-4 py-3 rounded-xl text-sm text-[#17212B] placeholder:text-[#64748B] focus:outline-none focus:bg-[#F5F7FA]"
              />
            </div>

            <div className="md:col-span-3 flex">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#3065F5] hover:bg-[#2554D9] px-5 py-3 text-sm font-semibold text-white transition-colors shadow-sm"
              >
                Search Jobs
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Main Content: Filter Sidebar + Job Cards */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <FilterSidebar
            filters={filters}
            meta={meta}
            onToggleMultiFilter={handleToggleMultiFilter}
            onChangeFilter={handleChangeFilter}
            onClearAll={handleClearAll}
            onOpenTalentPool={onOpenTalentPool}
            activeFilterCount={activeFilterCount}
          />

          <div className="flex-1 w-full min-w-0">
            {/* Toolbar: Count, Saved toggle, Sort */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white rounded-2xl border border-[#E2E8F0] px-4 py-3.5 shadow-sm">
              <div className="text-sm text-[#64748B]">
                Showing{' '}
                <span className="font-bold text-[#17212B]">{displayedJobs.length}</span> of{' '}
                <span className="font-bold text-[#17212B]">{pagination.total}</span> jobs
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSavedOnly((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    showSavedOnly
                      ? 'bg-blue-50 border-blue-200 text-[#3065F5]'
                      : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#17212B]'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${showSavedOnly ? 'fill-current' : ''}`} />
                  Saved Jobs ({savedIds.length})
                </button>

                <div className="inline-flex items-center gap-1.5 border border-[#E2E8F0] rounded-xl px-3 py-1.5 bg-white">
                  <ArrowUpDown className="h-3.5 w-3.5 text-[#64748B]" />
                  <select
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Sort jobs"
                    className="text-xs font-semibold text-[#17212B] bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="newest">Newest</option>
                    <option value="highest_paying">Highest Paying</option>
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-center text-sm text-rose-700 mb-6">
                {error}
              </div>
            )}

            {/* Loading Skeletons */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="bg-white rounded-2xl border border-[#E2E8F0] p-6 animate-pulse space-y-4"
                  >
                    <div className="flex justify-between">
                      <div className="h-5 w-24 bg-slate-200 rounded-full" />
                      <div className="h-8 w-8 bg-slate-200 rounded-lg" />
                    </div>
                    <div className="h-6 w-3/4 bg-slate-200 rounded" />
                    <div className="h-4 w-1/2 bg-slate-200 rounded" />
                    <div className="h-16 w-full bg-slate-100 rounded-xl" />
                    <div className="flex justify-between pt-2">
                      <div className="h-4 w-20 bg-slate-200 rounded" />
                      <div className="h-9 w-36 bg-slate-200 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            ) : displayedJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center shadow-sm">
                <Briefcase className="h-12 w-12 text-[#64748B]/50 mx-auto" />
                <h3 className="mt-4 text-lg font-bold text-[#17212B]">No matching jobs found</h3>
                <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto">
                  {showSavedOnly
                    ? 'You have no saved jobs on this page. Toggle off Saved Jobs or bookmark roles you are interested in.'
                    : 'Try adjusting your search keywords or clearing active filters to see more clinical openings.'}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#17212B] hover:bg-[#F5F7FA] transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Clear All Filters
                  </button>
                  <button
                    type="button"
                    onClick={onOpenTalentPool}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3065F5] hover:bg-[#2554D9] text-sm font-semibold text-white transition-colors"
                  >
                    Submit Resume Instead
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {displayedJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      isSaved={savedIds.includes(job.id)}
                      onToggleSave={handleToggleSave}
                      onApply={(selected) => setApplyModalJob(selected)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && !showSavedOnly && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white text-sm font-medium text-[#17212B] hover:bg-[#F5F7FA] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </button>

                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p)}
                        className={`h-9 w-9 rounded-xl text-sm font-semibold transition-colors ${
                          p === page
                            ? 'bg-[#3065F5] text-white shadow-sm'
                            : 'bg-white border border-[#E2E8F0] text-[#17212B] hover:bg-[#F5F7FA]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={page >= pagination.totalPages}
                      onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white text-sm font-medium text-[#17212B] hover:bg-[#F5F7FA] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Quick Apply Modal */}
      <Modal
        isOpen={Boolean(applyModalJob)}
        onClose={() => setApplyModalJob(null)}
        title={applyModalJob ? `Apply for ${applyModalJob.title}` : ''}
        subtitle={
          applyModalJob
            ? `${applyModalJob.job_code} · ${applyModalJob.city}, ${applyModalJob.state}`
            : ''
        }
      >
        {applyModalJob && <ApplicationForm job={applyModalJob} />}
      </Modal>
    </div>
  );
}
