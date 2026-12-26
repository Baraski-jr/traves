import { Link } from 'react-router';

export default function Footer() {
  return (
    <footer>
      <span>Gambia Tours · Web II group project</span>
      <span className="row" style={{ gap: 24 }}>
        <Link to="/packages">Packages</Link>
        <Link to="/bookings">My bookings</Link>
        <Link to="/register">Create account</Link>
      </span>
    </footer>
  );
}
