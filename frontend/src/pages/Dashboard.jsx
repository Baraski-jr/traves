import { Link } from 'react-router';
import BookingList from '../components/BookingList.jsx';
import PackageTable from '../components/PackageTable.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { listBookings } from '../services/bookings.js';
import { listPackages } from '../services/packages.js';

// the list endpoints already return a total, so ask for one item and read it
const count = async (list, query) => (await list({ ...query, limit: 1 })).total;

const loadStats = () =>
  Promise.all([
    count(listPackages),
    count(listPackages, { status: 'available' }),
    count(listBookings),
    count(listBookings, { status: 'pending' }),
  ]);

function Stat({ label, value, note, highlight }) {
  return (
    <div className="panel col" style={{ gap: 4, borderColor: highlight ? '#ffd88666' : undefined }}>
      <span className="muted">{label}</span>
      <strong style={{ fontSize: 56, letterSpacing: '-.04em', lineHeight: 1.1, color: highlight ? '#ffd886' : undefined }}>{value ?? '–'}</strong>
      <span className="muted text-[13px]">{note}</span>
    </div>
  );
}

export default function Dashboard() {
  const stats = useFetch(loadStats, []);
  const [packages, open, bookings, pending] = stats.data ?? [];

  return (
    <div className="page" style={{ paddingTop: 48 }}>
      <h1>Dashboard</h1>
      <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
        <Stat label="Packages" value={packages} note={`${open ?? '–'} open for booking`} />
        <Stat label="Bookings" value={bookings} note="All time" />
        <Stat label="Waiting for you" value={pending} note="Pending requests" highlight={pending > 0} />
      </div>

      <h2 className="mt-6" style={{ fontSize: 28 }}>
        Bookings
      </h2>
      <BookingList onChange={stats.reload} />

      <div className="between mt-6">
        <h2 style={{ fontSize: 28 }}>Packages</h2>
        <Link className="btn" to="/admin/packages/new">
          Add package
        </Link>
      </div>
      <PackageTable onChange={stats.reload} />
    </div>
  );
}
