import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Alert from '../components/Alert.jsx';
import Badge from '../components/Badge.jsx';
import Loading from '../components/Loading.jsx';
import Notice from '../components/Notice.jsx';
import PriceLines from '../components/PriceLines.jsx';
import TourImage from '../components/TourImage.jsx';
import TravellerFields from '../components/TravellerFields.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAction } from '../hooks/useAction.js';
import { useFetch } from '../hooks/useFetch.js';
import { createBooking } from '../services/bookings.js';
import { getPackage } from '../services/packages.js';
import { duration, formatDate, money } from '../utils.js';

function BookingForm({ tour }) {
  const [value, setValue] = useState({ adults: 1, children: 0, phone: '' });
  const { busy, error, run } = useAction();
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      await createBooking({ packageId: tour._id, ...value });
      navigate('/bookings', { state: { message: 'Booking request sent.' } });
    });
  };

  return (
    <form onSubmit={submit} className="col">
      <Alert>{error?.message}</Alert>
      <TravellerFields value={value} onChange={setValue} errors={error?.errors} />
      <PriceLines adults={value.adults} children={value.children} adultPrice={tour.price} childPrice={tour.childPrice} />
      <button className="btn sq" disabled={busy}>
        {busy ? 'Sending...' : 'Request booking'}
      </button>
      <p className="muted text-center text-[13px]">You pay nothing online. An admin confirms your request.</p>
    </form>
  );
}

function BookingPanel({ tour }) {
  const { user, isAdmin } = useAuth();

  if (isAdmin)
    return (
      <Link className="btn" to={`/admin/packages/${tour._id}/edit`}>
        Edit package
      </Link>
    );
  if (tour.status === 'cancelled') return <Alert>This tour has been cancelled.</Alert>;
  if (tour.status === 'full') return <Alert type="warning">No seats left on this tour.</Alert>;
  if (new Date(tour.startDate) < new Date()) return <Alert type="warning">This tour has already started.</Alert>;
  if (!user)
    return (
      <Link className="btn" to="/login" state={{ from: `/packages/${tour._id}` }}>
        Log in to book
      </Link>
    );
  return <BookingForm tour={tour} />;
}

export default function PackageDetails() {
  const { id } = useParams();
  const { data: tour, error } = useFetch(() => getPackage(id), [id]);

  if (error) return <Notice title={error.message} to="/packages" action="See all packages" />;
  if (tour?._id !== id) return <Loading text="Loading tour..." />;

  const facts = [
    ['Departs', formatDate(tour.startDate)],
    ['Duration', duration(tour.durationDays)],
    ['Seats left', tour.seats],
    ['Destination', tour.destination],
  ];

  return (
    <div className="flex flex-wrap items-start gap-8 p-5 md:p-10">
      <section className="col min-w-0" style={{ flex: '999 1 560px', gap: 24 }}>
        <Link to="/packages" className="muted">
          ← All packages
        </Link>
        <h1>{tour.title}</h1>
        <TourImage tour={tour} className="block aspect-video w-full object-cover" style={{ borderRadius: 20 }} />
        <dl className="panel grid" style={{ padding: '6px 0', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
          {facts.map(([term, value]) => (
            <div key={term} className="col" style={{ padding: '18px 24px' }}>
              <dt className="muted text-[13px]">{term}</dt>
              <dd className="text-lg font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-2" style={{ fontSize: 28 }}>
          About this tour
        </h2>
        <p className="muted text-lg whitespace-pre-line" style={{ maxWidth: 640 }}>
          {tour.description}
        </p>
      </section>

      <aside className="panel col md:sticky md:top-6" style={{ flex: '1 1 340px' }} aria-label="Book this tour">
        <Badge status={tour.status} />
        <span>
          <strong style={{ fontSize: 36, letterSpacing: '-.03em' }}>{money(tour.price)}</strong> <span className="muted">per adult</span>
        </span>
        <span className="muted">{money(tour.childPrice)} per child</span>
        <BookingPanel tour={tour} />
      </aside>
    </div>
  );
}
