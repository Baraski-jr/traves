import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Alert from '../components/Alert.jsx';
import Badge from '../components/Badge.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Loading from '../components/Loading.jsx';
import Notice from '../components/Notice.jsx';
import PriceLines from '../components/PriceLines.jsx';
import TourImage from '../components/TourImage.jsx';
import TravellerFields from '../components/TravellerFields.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAction } from '../hooks/useAction.js';
import { useFetch } from '../hooks/useFetch.js';
import { deleteBooking, getBooking, updateBooking } from '../services/bookings.js';
import { formatDate, travellers } from '../utils.js';

function EditForm({ booking, onSaved, children }) {
  const [value, setValue] = useState({ adults: booking.adults, children: booking.children, phone: booking.phone });
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();

  const submit = (e) => {
    e.preventDefault();
    setSaved(false);
    run(async () => {
      await updateBooking(booking._id, value);
      setSaved(true);
      onSaved();
    });
  };

  return (
    <form onSubmit={submit} className="panel col" aria-label="Edit booking">
      <h2 style={{ fontSize: 24 }}>Edit booking</h2>
      <p className="muted text-sm">You can make changes while it is pending.</p>
      <Alert>{error?.message}</Alert>
      {saved && <Alert type="success">Changes saved.</Alert>}
      <TravellerFields value={value} onChange={setValue} errors={error?.errors} />
      <button className="btn" disabled={busy}>
        Save changes
      </button>
      {children}
    </form>
  );
}

export default function BookingDetails() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const { data: booking, error, reload } = useFetch(() => getBooking(id), [id]);
  const removal = useAction();
  const [question, setQuestion] = useState(null);
  const back = isAdmin ? '/admin' : '/bookings';
  const backText = isAdmin ? 'Dashboard' : 'My bookings';

  if (error) return <Notice title={error.message} to={back} action={backText} />;
  if (booking?._id !== id) return <Loading text="Loading booking..." />;

  const label = isAdmin ? 'Delete' : 'Cancel';
  const remove = () =>
    removal.run(async () => {
      await deleteBooking(booking._id);
      navigate(back);
    });
  const removeButton = (
    <button
      type="button"
      className="del"
      disabled={removal.busy}
      onClick={() => setQuestion({ question: `${label} this booking? This cannot be undone.`, label: `${label} booking`, onConfirm: remove })}
    >
      {label} booking
    </button>
  );
  const editable = !isAdmin && booking.status === 'pending';

  const rows = [
    ['Departs', booking.package && formatDate(booking.package.startDate)],
    ['Booked on', formatDate(booking.createdAt)],
    ...(isAdmin ? [['Customer', booking.customer?.name], ['Phone', booking.phone]] : []),
    ['Travellers', travellers(booking)],
  ];

  return (
    <div className="page mx-auto" style={{ maxWidth: 1080 }}>
      <Link to={back} className="muted">
        ← {backText}
      </Link>
      <div className="between">
        <h1>{booking.package?.title ?? 'Removed package'}</h1>
        <Badge status={booking.status} />
      </div>
      <Alert>{removal.error?.message}</Alert>
      <div className="grid items-start gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(400px,100%),1fr))' }}>
        <section className="panel col" aria-label="Summary">
          <TourImage tour={booking.package} className="block aspect-video w-full object-cover" style={{ borderRadius: 14 }} />
          {rows.map(([term, value]) => (
            <div key={term} className="line">
              <span className="muted">{term}</span>
              <span>{value}</span>
            </div>
          ))}
          <PriceLines adults={booking.adults} children={booking.children} adultPrice={booking.adultPrice} childPrice={booking.childPrice} />
          {!editable && removeButton}
        </section>
        {editable && (
          <EditForm booking={booking} onSaved={reload}>
            {removeButton}
          </EditForm>
        )}
      </div>
      <ConfirmDialog request={question} onClose={() => setQuestion(null)} />
    </div>
  );
}
