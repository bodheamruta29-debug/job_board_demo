const API_BASE = import.meta.env.VITE_API_URL || '/api';

let memoryCsrfToken = '';

export function setCsrfToken(token) {
  if (token) {
    memoryCsrfToken = token;
  }
}

function getCsrfToken() {
  if (memoryCsrfToken) return memoryCsrfToken;
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const method = (options.method || 'GET').toUpperCase();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(options.headers || {}),
  };

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) {
      headers['X-CSRF-Token'] = csrf;
    }
  }

  const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  if (options.rawResponse) {
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || 'Request failed');
    }
    return response;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export const api = {
  // Public
  getJobsMeta: () => request('/jobs/meta'),
  getJobs: (params) => {
    const search = new URLSearchParams();
    Object.entries(params || {}).forEach(([key, val]) => {
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        search.set(key, String(val));
      }
    });
    return request(`/jobs?${search.toString()}`);
  },
  getJobDetail: (identifier) => request(`/jobs/${encodeURIComponent(identifier)}`),
  submitApplication: (formData) =>
    request('/applications', { method: 'POST', body: formData }),
  submitTalentPool: (formData) =>
    request('/talent-pool', { method: 'POST', body: formData }),

  // Auth
  login: async (email, password) => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setCsrfToken(res.csrfToken);
    return res;
  },
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: async () => {
    const res = await request('/auth/me');
    setCsrfToken(res.csrfToken);
    return res;
  },

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getNextJobCode: () => request('/admin/jobs/next-code'),
  getAdminJobs: (params = {}) => {
    const search = new URLSearchParams(params);
    return request(`/admin/jobs?${search.toString()}`);
  },
  createJob: (payload) =>
    request('/admin/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  updateJob: (id, payload) =>
    request(`/admin/jobs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateJobStatus: (id, status) =>
    request(`/admin/jobs/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteJob: (id) => request(`/admin/jobs/${id}`, { method: 'DELETE' }),
  getAdminApplications: (params = {}) => {
    const search = new URLSearchParams(params);
    return request(`/admin/applications?${search.toString()}`);
  },
  updateApplicationStatus: (id, status) =>
    request(`/admin/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getAdminTalentPool: (params = {}) => {
    const search = new URLSearchParams(params);
    return request(`/admin/talent-pool?${search.toString()}`);
  },
  updateTalentPoolStatus: (id, status) =>
    request(`/admin/talent-pool/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  downloadResume: async (type, id, fallbackName = 'resume.pdf') => {
    const res = await request(`/admin/resumes/${type}/${id}/download`, {
      rawResponse: true,
    });
    const blob = await res.blob();
    const disposition = res.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match ? match[1] : fallbackName;

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  },
};
