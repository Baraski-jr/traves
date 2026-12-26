const tones = { error: 'bad', success: 'ok', warning: 'warn' };

export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  return (
    <div role="status" className={`alert ${tones[type]}`}>
      {children}
    </div>
  );
}
