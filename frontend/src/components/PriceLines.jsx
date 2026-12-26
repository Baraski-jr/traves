import { money, plural } from '../utils.js';

export default function PriceLines({ adults, children, adultPrice, childPrice }) {
  const a = Number(adults) || 0;
  const c = Number(children) || 0;
  const lines = [
    [`${plural(a, 'adult')} × ${money(adultPrice)}`, a * adultPrice],
    c > 0 && [`${plural(c, 'child', 'children')} × ${money(childPrice)}`, c * childPrice],
  ].filter(Boolean);

  return (
    <>
      {lines.map(([text, amount]) => (
        <div key={text} className="line">
          <span className="muted">{text}</span>
          <span>{money(amount)}</span>
        </div>
      ))}
      <div className="line total">
        <span>Total</span>
        <span>{money(a * adultPrice + c * childPrice)}</span>
      </div>
    </>
  );
}
