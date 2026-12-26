import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ className = '' }) {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const links = isAdmin
    ? [['/admin', 'Dashboard'], ['/packages', 'View site']]
    : [['/packages', 'Packages'], ['/bookings', 'My bookings']];

  const logOut = () => {
    navigate('/');
    signOut();
  };

  return (
    <nav className={className}>
      <Link className="brand" to={isAdmin ? '/admin' : '/'}>
        Gambia Tours{isAdmin && <span className="muted">&nbsp;Admin</span>}
      </Link>
      <div className="links">
        {links.map(([to, text]) => (
          <NavLink key={to} to={to}>
            {text}
          </NavLink>
        ))}
        {user ? (
          <button type="button" className="last" onClick={logOut}>
            Log out
          </button>
        ) : (
          <Link className="last" to="/login">
            Log in
          </Link>
        )}
      </div>
    </nav>
  );
}
