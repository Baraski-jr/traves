import { Link, useLocation } from 'react-router';
import Alert from '../components/Alert.jsx';
import BookingList from '../components/BookingList.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Bookings() {
  const { isAdmin } = useAuth();
  const { state } = useLocation();

  return (
    <div className="page">
      <div className="between">
        <h1>{isAdmin ? 'All bookings' : 'My bookings'}</h1>
        {!isAdmin && (
          <Link className="btn" to="/packages">
            Find more tours
          </Link>
        )}
      </div>
      <Alert type="success">{state?.message}</Alert>
      <BookingList />
    </div>
  );
}
