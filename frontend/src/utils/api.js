const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data.errors;
    throw err;
  }
  return data;
}

export const api = {
  getConfig: () => request('/api/config'),
  getStats: () => request('/api/stats'),
  getMockups: ({ q = '', cat = 'All', price = 'All', sort = 'Latest' } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (cat && cat !== 'All') params.set('cat', cat);
    if (price && price !== 'All') params.set('price', price);
    if (sort) params.set('sort', sort);
    const qs = params.toString();
    return request(`/api/mockups${qs ? `?${qs}` : ''}`);
  },
  getMockup: (id) => request(`/api/mockups/${id}`),
  recordDownload: (id, format = 'PNG') =>
    request(`/api/mockups/${id}/download`, {
      method: 'POST',
      body: JSON.stringify({ format }),
    }),
  submitContact: (payload) =>
    request('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
