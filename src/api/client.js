const API_BASE = '';

async function request(endpoint, options = {}) {
  const { method = 'GET', body, ...rest } = options;

  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    ...rest,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${endpoint}`, config);

  if (res.status === 401) {
    window.location.href = '/auth/login';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

// ── Auth ──
export const auth = {
  login: () => { window.location.href = '/auth/login'; },
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/api/me'),
};

// ── Dashboard ──
export const dashboard = {
  get: () => request('/api/dashboard'),
};

// ── Tabs ──
export const tabs = {
  important: () => request('/api/tabs/important'),
  pending: () => request('/api/tabs/pending'),
  failed: () => request('/api/tabs/failed'),
  followups: () => request('/api/tabs/followups'),
};

// ── Contacts ──
export const contacts = {
  list: () => request('/api/contacts'),
  get: (email) => request(`/api/contacts/${encodeURIComponent(email)}`),
  tasks: (email) => request(`/api/contacts/${encodeURIComponent(email)}/tasks`),
  threads: (email) => request(`/api/contacts/${encodeURIComponent(email)}/threads`),
  thread: (email, threadID) => request(`/api/contacts/${encodeURIComponent(email)}/threads/${threadID}`),
};

// ── AI ──
export const ai = {
  analyze: (email) => request(`/api/contacts/${encodeURIComponent(email)}/analyze`, { method: 'POST' }),
  suggestReply: (email) => request(`/api/contacts/${encodeURIComponent(email)}/suggest-reply`, { method: 'POST' }),
  sendReply: (email, data) => request(`/api/contacts/${encodeURIComponent(email)}/send-reply`, { method: 'POST', body: data }),
};

// ── Pipeline ──
export const pipeline = {
  run: () => request('/api/pipeline/run', { method: 'POST' }),
};
