import { Link } from 'react-router';

// a message with one way out: empty lists, route guards and "not found"
export default function Notice({ title, to, action, state, primary }) {
  return (
    <div className="panel col mx-auto my-12 w-[min(360px,calc(100%-40px))]">
      <p className="muted">{title}</p>
      {to && (
        <Link className={`${primary ? 'btn' : 'btn2'} self-start`} to={to} state={state}>
          {action}
        </Link>
      )}
    </div>
  );
}
