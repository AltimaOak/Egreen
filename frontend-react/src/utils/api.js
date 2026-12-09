const TOKEN_KEY = 'egreen_token';
const ADMIN_SESSION_KEY = 'egreen_auth_session';

// Prefer the admin session token when an admin is logged in (the admin API
// routes require it); fall back to the customer token.
function getAuthToken() {
  try {
    const admin = JSON.parse(localStorage.getItem('auth_session') || localStorage.getItem(ADMIN_SESSION_KEY) || 'null');
    if (admin && admin.token) return admin.token;
  } catch {
    /* ignore malformed session */
  }
  return localStorage.getItem(TOKEN_KEY) || localStorage.getItem('token');
}

class ApiError extends Error {
  constructor({ error, details, status }) {
    const message = typeof error === 'string' ? error : error?.message;
    super(message || 'Request failed');
    this.name = 'ApiError';
    this.error = message || 'Request failed';
    this.code = error && typeof error === 'object' ? error.code : undefined;
    this.details = details || [];
    this.status = status;
  }
}

async function request(endpoint, options = {}) {
  const token = getAuthToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(endpoint, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Handle token expiry specifically. Note: the backend returns
    // { error: { message, code } }, so we must compare error.code, not error.
    if (response.status === 401 && data.error?.code === 'TOKEN_EXPIRED') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_SESSION_KEY);
      window.dispatchEvent(new CustomEvent('auth:tokenExpired'));
    }

    // Handle single-device enforcement: another device logged in with this account.
    if (response.status === 401 && data.error?.code === 'SESSION_REPLACED') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_SESSION_KEY);
      window.dispatchEvent(new CustomEvent('auth:sessionReplaced'));
    }

    throw new ApiError({
      error: data.error || 'Request failed',
      details: data.details || [],
      status: response.status,
    });
  }

  return data;
}

const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) => request(endpoint, { method: 'POST', body }),
  put: (endpoint, body) => request(endpoint, { method: 'PUT', body }),
  patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body }),
  del: (endpoint) => request(endpoint, { method: 'DELETE' }),
};

export { api, ApiError, TOKEN_KEY, getAuthToken };
