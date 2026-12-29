export default function Loading({ text = 'Loading...' }) {
  return (
    <div role="status" className="name" style={{ padding: 40 }}>
      <span aria-hidden="true" className="size-7 animate-spin rounded-full" style={{ border: '4px solid #ffffff2e', borderTopColor: '#fff' }} />
      {text}
    </div>
  );
}

// grey placeholders while the tour cards load
export function LoadingCards() {
  return (
    <div className="home-tiles" role="status" aria-label="Loading packages">
      {[1, 2, 3].map((n) => (
        <div key={n} className="card animate-pulse">
          {['aspect-[4/3] w-full', 'h-3.5 w-2/3', 'h-3.5 w-2/5'].map((size) => (
            <div key={size} className={`rounded-lg ${size}`} style={{ background: '#ffffff17' }} />
          ))}
        </div>
      ))}
    </div>
  );
}
