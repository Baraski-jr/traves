const tones = { available: 'ok', confirmed: 'ok', full: 'warn', pending: 'warn', cancelled: 'bad', rejected: 'bad' };

export default function Badge({ status }) {
  return <span className={`badge ${tones[status]}`}>{status}</span>;
}
