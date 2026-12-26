import { Link } from 'react-router';
import Badge from './Badge.jsx';
import TourImage from './TourImage.jsx';
import { duration, formatDate, money, plural } from '../utils.js';

const notes = { full: 'No seats left', cancelled: 'Not running' };

export default function PackageCard({ tour }) {
  return (
    <article className="card">
      <div className="ph">
        <TourImage tour={tour} />
        <Badge status={tour.status} />
      </div>
      <div className="between flex-nowrap!">
        <h3 style={{ fontSize: 21 }}>{tour.title}</h3>
        <span className="muted whitespace-nowrap">/ {duration(tour.durationDays)}</span>
      </div>
      <p className="muted text-sm">
        Departs {formatDate(tour.startDate)} · {notes[tour.status] ?? `${plural(tour.seats, 'seat')} left`}
      </p>
      <div className="between mt-auto">
        <span className="muted">
          from <strong style={{ fontSize: 24, color: '#fff' }}>{money(tour.price)}</strong>
        </span>
        <Link className={`${tour.status === 'available' ? 'btn' : 'btn2'} sm`} to={`/packages/${tour._id}`}>
          View tour
        </Link>
      </div>
    </article>
  );
}
