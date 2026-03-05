const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const getToken = () => localStorage.getItem('epk_token');

async function req(path, opts = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opts.headers,
  };
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  if (res.status === 401) {
    localStorage.removeItem('epk_token');
    window.location.href = '/login';
    return;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || 'Something went wrong');
  return data;
}

export const authApi = {
  register: (b) => req('/auth/register', { method: 'POST', body: JSON.stringify(b) }),
  login:    (b) => req('/auth/login',    { method: 'POST', body: JSON.stringify(b) }),
  me:       ()  => req('/auth/me'),
  changePassword: (b) => req('/auth/change-password', { method: 'POST', body: JSON.stringify(b) }),
};

export const epkApi = {
  get:       ()  => req('/epk/me'),
  update:    (b) => req('/epk/me', { method: 'PUT', body: JSON.stringify(b) }),
  publish:   ()  => req('/epk/me/publish',   { method: 'POST' }),
  unpublish: ()  => req('/epk/me/unpublish', { method: 'POST' }),
  getPreview: (id) => req(`/epk/preview/${id}`),
  getPublic: (slug) => req(`/epk/public/${slug}`),
};

export const uploadsApi = {
  photo: async (file) => {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${BASE}/uploads/photo`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: form,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Upload failed');
    return data;
  },
  deletePhoto: (path) =>
    req(`/uploads/photo?path=${encodeURIComponent(path)}`, { method: 'DELETE' }),
};

export const paymentsApi = {
  plans:    ()    => req('/payments/plans'),
  checkout: (plan) => req('/payments/checkout', { method: 'POST', body: JSON.stringify({ plan }) }),
  cancel:   ()    => req('/payments/cancel', { method: 'POST' }),
};
