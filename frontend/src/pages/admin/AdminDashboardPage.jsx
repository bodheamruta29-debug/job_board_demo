import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  Users,
  FolderHeart,
  LogOut,
  Search,
  Download,
  Eye,
  Edit3,
  Trash2,
  CheckCircle,
  XCircle,
  ExternalLink,
  HeartPulse,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { BRAND_CONFIG, FILTER_OPTIONS } from '../../config/brand';
import {
  formatDate,
  formatPay,
  getStatusBadgeClass,
} from '../../utils/formatters';
import Modal from '../../components/Modal';
import JobFormView from './JobFormView';

export default function AdminDashboardPage() {
  const { admin, loading: authLoading, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);

  const [jobs, setJobs] = useState([]);
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('');
  const [editingJob, setEditingJob] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [applications, setApplications] = useState([]);
  const [appSearch, setAppSearch] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [talentPool, setTalentPool] = useState([]);
  const [talentSearch, setTalentSearch] = useState('');

  const loadOverview = useCallback(async () => {
    try {
      const res = await api.getAdminStats();
      setStats(res.stats);
      setRecentApps(res.recentApplications || []);
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard stats.', 'error');
    }
  }, [showToast]);

  const loadJobs = useCallback(async () => {
    try {
      const res = await api.getAdminJobs({
        q: jobSearch,
        status: jobStatusFilter,
      });
      setJobs(res.jobs || []);
    } catch (err) {
      showToast(err.message || 'Failed to load jobs.', 'error');
    }
  }, [jobSearch, jobStatusFilter, showToast]);

  const loadApplications = useCallback(async () => {
    try {
      const res = await api.getAdminApplications({ q: appSearch });
      setApplications(res.applications || []);
    } catch (err) {
      showToast(err.message || 'Failed to load applications.', 'error');
    }
  }, [appSearch, showToast]);

  const loadTalentPool = useCallback(async () => {
    try {
      const res = await api.getAdminTalentPool({ q: talentSearch });
      setTalentPool(res.submissions || []);
    } catch (err) {
      showToast(err.message || 'Failed to load talent pool.', 'error');
    }
  }, [talentSearch, showToast]);

  useEffect(() => {
    if (!admin) return;
    if (activeTab === 'overview') loadOverview();
    if (activeTab === 'jobs') loadJobs();
    if (activeTab === 'applications') loadApplications();
    if (activeTab === 'talent-pool') loadTalentPool();
  }, [admin, activeTab, loadOverview, loadJobs, loadApplications, loadTalentPool]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-sm text-[#64748B]">
        Verifying admin session...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    showToast('Signed out successfully.', 'info');
    navigate('/admin/login');
  };

  const handleJobStatusChange = async (job, nextStatus) => {
    try {
      await api.updateJobStatus(job.id, nextStatus);
      showToast(`Job ${job.job_code} marked as ${nextStatus}.`, 'success');
      loadJobs();
      loadOverview();
    } catch (err) {
      showToast(err.message || 'Status update failed.', 'error');
    }
  };

  const handleDeleteJob = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteJob(deleteTarget.id);
      showToast(`Job ${deleteTarget.job_code} deleted.`, 'success');
      setDeleteTarget(null);
      loadJobs();
      loadOverview();
    } catch (err) {
      showToast(err.message || 'Failed to delete job.', 'error');
    }
  };

  const handleAppStatusChange = async (id, status) => {
    try {
      await api.updateApplicationStatus(id, status);
      showToast('Application status updated.', 'success');
      loadApplications();
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleTalentStatusChange = async (id, status) => {
    try {
      await api.updateTalentPoolStatus(id, status);
      showToast('Candidate status updated.', 'success');
      loadTalentPool();
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleDownloadResume = async (type, id, filename) => {
    try {
      await api.downloadResume(type, id, filename);
    } catch (err) {
      showToast(err.message || 'Failed to download resume.', 'error');
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'jobs', label: 'All Jobs', icon: Briefcase },
    { id: 'add-job', label: 'Add New Job', icon: PlusCircle },
    { id: 'applications', label: 'Applications', icon: Users },
    { id: 'talent-pool', label: 'Talent Pool', icon: FolderHeart },
  ];

  const selectTab = (tabId) => {
    setEditingJob(null);
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#17212B]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#17212B] text-white flex flex-col transform transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#3065F5] flex items-center justify-center">
              <HeartPulse className="h-4 w-4 text-white" />
            </div>
            <div>
              <span className="text-sm font-bold block leading-none">
                {BRAND_CONFIG.shortName} Admin
              </span>
              <span className="text-[11px] text-slate-400">Recruitment Portal</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeTab === item.id || (item.id === 'jobs' && activeTab === 'edit-job');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#3065F5] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-700 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Public Job Board
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#17212B]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold text-[#17212B] capitalize">
              {activeTab === 'add-job'
                ? 'Add New Job'
                : activeTab === 'edit-job'
                ? 'Edit Job'
                : activeTab.replace('-', ' ')}
            </h1>
          </div>
          <div className="text-sm text-[#64748B]">
            Signed in as <span className="font-semibold text-[#17212B]">{admin.name}</span>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Jobs', value: stats?.totalJobs ?? 0, color: 'text-[#17212B]' },
                  { label: 'Active Jobs', value: stats?.activeJobs ?? 0, color: 'text-[#16A34A]' },
                  { label: 'Closed Jobs', value: stats?.closedJobs ?? 0, color: 'text-[#64748B]' },
                  {
                    label: 'Total Applications',
                    value: stats?.totalApplications ?? 0,
                    color: 'text-[#3065F5]',
                  },
                  {
                    label: 'Talent Pool',
                    value: stats?.talentPoolCount ?? 0,
                    color: 'text-indigo-600',
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      {card.label}
                    </span>
                    <p className={`mt-2 text-3xl font-bold ${card.color}`}>{card.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#17212B]">Recent Applications</h2>
                  <button
                    type="button"
                    onClick={() => selectTab('applications')}
                    className="text-xs font-semibold text-[#3065F5] hover:underline"
                  >
                    View All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#F5F7FA] text-[#64748B] text-xs uppercase">
                      <tr>
                        <th className="px-6 py-3 font-semibold">Candidate</th>
                        <th className="px-6 py-3 font-semibold">Designation</th>
                        <th className="px-6 py-3 font-semibold">Applied Job</th>
                        <th className="px-6 py-3 font-semibold">Date</th>
                        <th className="px-6 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {recentApps.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-[#64748B]">
                            No applications received yet.
                          </td>
                        </tr>
                      ) : (
                        recentApps.map((app) => (
                          <tr key={app.id} className="hover:bg-[#F5F7FA]/60">
                            <td className="px-6 py-3.5 font-semibold text-[#17212B]">
                              {app.first_name} {app.last_name}
                            </td>
                            <td className="px-6 py-3.5 text-[#64748B]">{app.designation}</td>
                            <td className="px-6 py-3.5 text-[#17212B]">
                              {app.job_title} ({app.job_code})
                            </td>
                            <td className="px-6 py-3.5 text-[#64748B]">
                              {formatDate(app.created_at)}
                            </td>
                            <td className="px-6 py-3.5">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                                  app.status
                                )}`}
                              >
                                {app.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ALL JOBS */}
          {activeTab === 'jobs' && (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
              <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="relative flex-1 min-w-[220px] max-w-md">
                    <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={jobSearch}
                      onChange={(e) => setJobSearch(e.target.value)}
                      placeholder="Search by title, ID, specialty, or city..."
                      className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#3065F5] focus:outline-none"
                    />
                  </div>
                  <select
                    value={jobStatusFilter}
                    onChange={(e) => setJobStatusFilter(e.target.value)}
                    className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#17212B]"
                  >
                    <option value="">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => selectTab('add-job')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3065F5] hover:bg-[#2554D9] text-sm font-semibold text-white"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add New Job
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-[#F5F7FA] text-[#64748B] text-xs uppercase">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Job ID &amp; Title</th>
                      <th className="px-5 py-3 font-semibold">Type &amp; Specialty</th>
                      <th className="px-5 py-3 font-semibold">Location &amp; Pay</th>
                      <th className="px-5 py-3 font-semibold">Apps</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {jobs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-[#64748B]">
                          No jobs match your filter.
                        </td>
                      </tr>
                    ) : (
                      jobs.map((job) => (
                        <tr key={job.id} className="hover:bg-[#F5F7FA]/60">
                          <td className="px-5 py-4">
                            <span className="text-xs font-semibold text-[#3065F5] block">
                              {job.job_code}
                            </span>
                            <span className="font-semibold text-[#17212B]">{job.title}</span>
                          </td>
                          <td className="px-5 py-4 text-[#64748B]">
                            <div>{job.job_type} · {job.staff_type}</div>
                            <div className="text-xs">{job.specialty}</div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="text-[#17212B]">
                              {job.city}, {job.state}
                            </div>
                            <div className="text-xs text-[#64748B]">
                              {formatPay(job.pay_min, job.pay_max, job.pay_frequency)}
                            </div>
                          </td>
                          <td className="px-5 py-4 font-semibold text-[#17212B]">
                            {job.application_count || 0}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${getStatusBadgeClass(
                                job.status
                              )}`}
                            >
                              {job.status}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingJob(job);
                                  setActiveTab('edit-job');
                                }}
                                className="p-2 rounded-lg border border-[#E2E8F0] text-[#17212B] hover:bg-[#F5F7FA]"
                                title="Edit Job"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>

                              {job.status !== 'published' ? (
                                <button
                                  type="button"
                                  onClick={() => handleJobStatusChange(job, 'published')}
                                  className="p-2 rounded-lg border border-emerald-200 text-[#16A34A] hover:bg-emerald-50"
                                  title={job.status === 'closed' ? 'Reopen Job' : 'Publish Job'}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleJobStatusChange(job, 'closed')}
                                  className="p-2 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50"
                                  title="Close Job"
                                >
                                  <XCircle className="h-4 w-4" />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => setDeleteTarget(job)}
                                className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                                title="Delete Job"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ADD / EDIT JOB */}
          {activeTab === 'add-job' && (
            <JobFormView
              onSaved={() => selectTab('jobs')}
              onCancel={() => selectTab('jobs')}
            />
          )}

          {activeTab === 'edit-job' && editingJob && (
            <JobFormView
              initialJob={editingJob}
              onSaved={() => selectTab('jobs')}
              onCancel={() => selectTab('jobs')}
            />
          )}

          {/* APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
              <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[240px] max-w-md">
                  <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                    placeholder="Search candidate, email, phone, or job..."
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#3065F5] focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-[#F5F7FA] text-[#64748B] text-xs uppercase">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Candidate</th>
                      <th className="px-5 py-3 font-semibold">Contact</th>
                      <th className="px-5 py-3 font-semibold">Applied Job</th>
                      <th className="px-5 py-3 font-semibold">Exp.</th>
                      <th className="px-5 py-3 font-semibold">Date</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {applications.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-5 py-10 text-center text-[#64748B]">
                          No applications found.
                        </td>
                      </tr>
                    ) : (
                      applications.map((app) => (
                        <tr key={app.id} className="hover:bg-[#F5F7FA]/60">
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#17212B]">
                              {app.first_name} {app.last_name}
                            </div>
                            <div className="text-xs text-[#64748B]">{app.designation}</div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="text-[#17212B]">{app.email}</div>
                            <div className="text-xs text-[#64748B]">{app.phone}</div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-medium text-[#17212B]">{app.job_title}</div>
                            <div className="text-xs text-[#3065F5]">{app.job_code}</div>
                          </td>
                          <td className="px-5 py-4 text-[#17212B]">
                            {app.years_experience} yrs
                          </td>
                          <td className="px-5 py-4 text-[#64748B]">
                            {formatDate(app.created_at)}
                          </td>
                          <td className="px-5 py-4">
                            <select
                              value={app.status}
                              onChange={(e) => handleAppStatusChange(app.id, e.target.value)}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClass(
                                app.status
                              )}`}
                            >
                              {FILTER_OPTIONS.applicationStatuses.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCandidate({ ...app, recordType: 'application' })
                                }
                                className="p-2 rounded-lg border border-[#E2E8F0] text-[#17212B] hover:bg-[#F5F7FA]"
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadResume(
                                    'application',
                                    app.id,
                                    app.resume_original_name
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#3065F5] text-white text-xs font-semibold hover:bg-[#2554D9]"
                                title="Download Resume"
                              >
                                <Download className="h-3.5 w-3.5" />
                                Resume
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TALENT POOL */}
          {activeTab === 'talent-pool' && (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
              <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[240px] max-w-md">
                  <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={talentSearch}
                    onChange={(e) => setTalentSearch(e.target.value)}
                    placeholder="Search candidate, designation, or specialty..."
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#3065F5] focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-[#F5F7FA] text-[#64748B] text-xs uppercase">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Candidate</th>
                      <th className="px-5 py-3 font-semibold">Contact</th>
                      <th className="px-5 py-3 font-semibold">Preferences</th>
                      <th className="px-5 py-3 font-semibold">Exp.</th>
                      <th className="px-5 py-3 font-semibold">Date</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {talentPool.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-5 py-10 text-center text-[#64748B]">
                          No general resume submissions found.
                        </td>
                      </tr>
                    ) : (
                      talentPool.map((sub) => (
                        <tr key={sub.id} className="hover:bg-[#F5F7FA]/60">
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#17212B]">
                              {sub.first_name} {sub.last_name}
                            </div>
                            <div className="text-xs text-[#64748B]">{sub.designation}</div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="text-[#17212B]">{sub.email}</div>
                            <div className="text-xs text-[#64748B]">{sub.phone}</div>
                          </td>
                          <td className="px-5 py-4 text-[#64748B]">
                            <div>{sub.preferred_specialty || 'Any Specialty'}</div>
                            <div className="text-xs">
                              {sub.preferred_location || 'Open to relocation'}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-[#17212B]">
                            {sub.years_experience} yrs
                          </td>
                          <td className="px-5 py-4 text-[#64748B]">
                            {formatDate(sub.created_at)}
                          </td>
                          <td className="px-5 py-4">
                            <select
                              value={sub.status}
                              onChange={(e) => handleTalentStatusChange(sub.id, e.target.value)}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClass(
                                sub.status
                              )}`}
                            >
                              {FILTER_OPTIONS.applicationStatuses.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCandidate({ ...sub, recordType: 'talent-pool' })
                                }
                                className="p-2 rounded-lg border border-[#E2E8F0] text-[#17212B] hover:bg-[#F5F7FA]"
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadResume(
                                    'talent-pool',
                                    sub.id,
                                    sub.resume_original_name
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#3065F5] text-white text-xs font-semibold hover:bg-[#2554D9]"
                                title="Download Resume"
                              >
                                <Download className="h-3.5 w-3.5" />
                                Resume
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Job Posting"
        subtitle="This action cannot be undone and will remove associated applications."
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-[#17212B]">
              Are you sure you want to permanently delete{' '}
              <span className="font-bold">
                {deleteTarget.title} ({deleteTarget.job_code})
              </span>
              ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#17212B]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteJob}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-sm font-semibold text-white"
              >
                Delete Job
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Candidate Details Modal */}
      <Modal
        isOpen={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
        title={
          selectedCandidate
            ? `${selectedCandidate.first_name} ${selectedCandidate.last_name}`
            : ''
        }
        subtitle={selectedCandidate ? selectedCandidate.designation : ''}
      >
        {selectedCandidate && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4 bg-[#F5F7FA] p-4 rounded-xl border border-[#E2E8F0]">
              <div>
                <span className="text-xs text-[#64748B] block">Email</span>
                <span className="font-medium text-[#17212B]">{selectedCandidate.email}</span>
              </div>
              <div>
                <span className="text-xs text-[#64748B] block">Phone</span>
                <span className="font-medium text-[#17212B]">{selectedCandidate.phone}</span>
              </div>
              <div>
                <span className="text-xs text-[#64748B] block">Experience</span>
                <span className="font-medium text-[#17212B]">
                  {selectedCandidate.years_experience} years
                </span>
              </div>
              <div>
                <span className="text-xs text-[#64748B] block">Submitted On</span>
                <span className="font-medium text-[#17212B]">
                  {formatDate(selectedCandidate.created_at)}
                </span>
              </div>
              {selectedCandidate.job_title && (
                <div className="col-span-2">
                  <span className="text-xs text-[#64748B] block">Applied Position</span>
                  <span className="font-semibold text-[#3065F5]">
                    {selectedCandidate.job_title} ({selectedCandidate.job_code})
                  </span>
                </div>
              )}
              {selectedCandidate.preferred_specialty && (
                <div>
                  <span className="text-xs text-[#64748B] block">Preferred Specialty</span>
                  <span className="font-medium text-[#17212B]">
                    {selectedCandidate.preferred_specialty}
                  </span>
                </div>
              )}
              {selectedCandidate.preferred_location && (
                <div>
                  <span className="text-xs text-[#64748B] block">Preferred Location</span>
                  <span className="font-medium text-[#17212B]">
                    {selectedCandidate.preferred_location}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-[#64748B]">
                File: <span className="font-medium text-[#17212B]">{selectedCandidate.resume_original_name}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleDownloadResume(
                    selectedCandidate.recordType,
                    selectedCandidate.id,
                    selectedCandidate.resume_original_name
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3065F5] hover:bg-[#2554D9] text-white text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
