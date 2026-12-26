// label + input (or select / textarea via `as`) + error message
export default function Field({ label, error, as: Tag = 'input', style, ...props }) {
  return (
    <label style={style}>
      {label}
      <Tag aria-invalid={error ? true : undefined} {...props} />
      {error && <span className="err">{error}</span>}
    </label>
  );
}
