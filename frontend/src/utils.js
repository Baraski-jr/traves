export const money = (amount) => `D ${Number(amount).toLocaleString('en-GB')}`;

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const duration = (days) => (days === 0.5 ? 'Half day' : `${days} day${days === 1 ? '' : 's'}`);

export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

export const travellers = ({ adults, children }) =>
  [plural(adults, 'adult'), children > 0 && plural(children, 'child', 'children')].filter(Boolean).join(', ');
