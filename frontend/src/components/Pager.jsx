// "Page 1 of 2" under tables; numbered buttons under the tour cards
export default function Pager({ page, pages, onChange, numbered }) {
  const step = (to, text, disabled) => (
    <button type="button" className="btn2 sm" disabled={disabled} onClick={() => onChange(to)}>
      {text}
    </button>
  );
  const previous = step(page - 1, 'Previous', page <= 1);
  const next = step(page + 1, 'Next', page >= pages);

  if (numbered)
    return (
      <div className="row justify-center" style={{ padding: 40 }}>
        {previous}
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" className={`${n === page ? 'btn' : 'btn2'} sm`} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)}>
            {n}
          </button>
        ))}
        {next}
      </div>
    );

  return (
    <div className="between">
      <span className="muted text-sm">
        Page {page} of {pages}
      </span>
      <span className="row">
        {previous}
        {next}
      </span>
    </div>
  );
}
