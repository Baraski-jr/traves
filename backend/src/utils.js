export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const pick = (source = {}, keys) =>
  Object.fromEntries(keys.filter((k) => source[k] !== undefined).map((k) => [k, source[k]]));

export function paging({ page, limit }) {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
  return { page: p, limit: l, skip: (p - 1) * l };
}

export const paged = (items, total, { page, limit }) => ({
  items, total, page, pages: Math.ceil(total / limit) || 1,
});
