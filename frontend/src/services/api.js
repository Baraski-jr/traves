const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const KEY = 'session';

export const session = {
  get: () => JSON.parse(localStorage.getItem(KEY)),
  set: (value) => localStorage.setItem(KEY, JSON.stringify(value)),
  clear: () => localStorage.removeItem(KEY),
};

// every request to the backend goes through here
export async function api(path, { method = 'GET', body, query = {} } = {}) {
  const url = new URL(path, BASE_URL);
  Object.entries(query).forEach(([key, value]) => value && url.searchParams.set(key, value));

  const token = session.get()?.token;
  const isFile = body instanceof Blob; // a photo goes as it is, everything else as JSON
  const res = await fetch(url, {
    method,
    headers: {
      ...(body && { 'Content-Type': isFile ? body.type : 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: isFile ? body : body && JSON.stringify(body),
  }).catch(() => {
    throw new Error('Could not reach the server. Try again.');
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;

  if (res.status === 401 && token) window.dispatchEvent(new Event('session-expired'));
  throw Object.assign(new Error(data.message || 'Something went wrong'), { status: res.status, errors: data.errors });
}
