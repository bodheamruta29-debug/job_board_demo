const SAVED_JOBS_KEY = 'hc_saved_jobs_v1';

export function formatPay(min, max, frequency = 'Weekly') {
  const minNum = Number(min);
  const maxNum = Number(max);
  if (Number.isNaN(minNum) || Number.isNaN(maxNum)) return 'Competitive Pay';

  const fmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: frequency === 'Hourly' ? 2 : 0,
  });

  const suffixMap = {
    Weekly: '/ wk',
    Hourly: '/ hr',
    Annual: '/ yr',
  };
  const suffix = suffixMap[frequency] || '';

  if (minNum === maxNum) {
    return `${fmt.format(minNum)} ${suffix}`.trim();
  }
  return `${fmt.format(minNum)} – ${fmt.format(maxNum)} ${suffix}`.trim();
}

export function formatPostedDate(dateStr) {
  if (!dateStr) return 'Recently posted';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Recently posted';

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 30) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getSavedJobIds() {
  try {
    const raw = localStorage.getItem(SAVED_JOBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleSavedJobId(jobId) {
  const current = getSavedJobIds();
  const exists = current.includes(jobId);
  const next = exists ? current.filter((id) => id !== jobId) : [...current, jobId];
  try {
    localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return { savedIds: next, isSaved: !exists };
}

export function getJobTypeBadgeClass(jobType) {
  const map = {
    Travel: 'bg-blue-50 text-[#3065F5] border-blue-200',
    Contract: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Permanent: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    Locum: 'bg-purple-50 text-purple-700 border-purple-200',
    'Per Diem': 'bg-amber-50 text-amber-700 border-amber-200',
    'Full-Time': 'bg-teal-50 text-teal-700 border-teal-200',
    'Part-Time': 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return map[jobType] || 'bg-slate-100 text-slate-700 border-slate-200';
}

export function getStatusBadgeClass(status) {
  const map = {
    published: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    draft: 'bg-amber-50 text-amber-700 border-amber-200',
    closed: 'bg-slate-100 text-slate-600 border-slate-200',
    New: 'bg-blue-50 text-[#3065F5] border-blue-200',
    'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
    Shortlisted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Hired: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
}
