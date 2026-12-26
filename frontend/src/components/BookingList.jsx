import { useState } from 'react';
import { Link } from 'react-router';
import Alert from './Alert.jsx';
import Badge from './Badge.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Loading from './Loading.jsx';
import Notice from './Notice.jsx';
import Pager from './Pager.jsx';
import Table from './Table.jsx';
import TourImage from './TourImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAction } from '../hooks/useAction.js';
import { useFetch } from '../hooks/useFetch.js';
import { deleteBooking, listBookings, setBookingStatus } from '../services/bookings.js';
import { formatDate, money, travellers } from '../utils.js';

const columns = {
  admin: ['Customer', 'Package', 'Travellers', 'Total', 'Status', 'Actions'],
  customer: ['Package', 'Departs', 'Travellers', 'Total', 'Status', 'Actions'],
};

// customers see their own bookings, admins see everyone's (the API decides)
export default function BookingList({ onChange }) {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState({ q: '', status: '', page: 1 });
  const { data, error, reload } = useFetch(
    () => listBookings({ ...filters, limit: 5 }),
    [filters.q, filters.status, filters.page],
  );
  const action = useAction();
  const [question, setQuestion] = useState(null);

  const act = (request) =>
    action.run(async () => {
      await request();
      // the last row of a page may have just gone
      if (data.items.length === 1 && filters.page > 1) setFilters({ ...filters, page: filters.page - 1 });
      else reload();
      onChange?.();
    });

  const ask = (text, label, request) => setQuestion({ question: text, label, onConfirm: () => act(request) });
  const remove = (b, label) =>
    ask(`${label} the booking for "${b.package?.title ?? 'this tour'}"? This cannot be undone.`, label, () => deleteBooking(b._id));

  const filter = (key) => (e) => setFilters({ ...filters, [key]: e.target.value, page: 1 });
  const searchLabel = isAdmin ? 'Search customer or package' : 'Search by package';

  const packageLink = (b) => (
    <Link className="u" to={`/bookings/${b._id}`}>
      {isAdmin ? (
        b.package?.title ?? 'Removed package'
      ) : (
        <span className="name">
          <TourImage tour={b.package} className="thumb" />
          {b.package?.title ?? 'Removed package'}
        </span>
      )}
    </Link>
  );

  const actions = (b) => {
    if (!isAdmin)
      return (
        <>
          {b.status === 'pending' && (
            <Link className="btn2 sm" to={`/bookings/${b._id}`}>
              Edit
            </Link>
          )}
          <button className="del sm" disabled={action.busy} onClick={() => remove(b, b.status === 'rejected' ? 'Remove' : 'Cancel')}>
            {b.status === 'rejected' ? 'Remove' : 'Cancel'}
          </button>
        </>
      );
    if (b.status !== 'pending')
      return (
        <button className="del sm" disabled={action.busy} onClick={() => remove(b, 'Delete')}>
          Delete
        </button>
      );
    return (
      <>
        <button className="btn sm" disabled={action.busy} onClick={() => act(() => setBookingStatus(b._id, 'confirmed'))}>
          Confirm
        </button>
        <button className="del sm" disabled={action.busy} onClick={() => ask('Reject this booking? The seats become free again.', 'Reject', () => setBookingStatus(b._id, 'rejected'))}>
          Reject
        </button>
      </>
    );
  };

  return (
    <>
      <div className="row">
        <input className="w-auto!" style={{ flex: '1 1 260px' }} aria-label={searchLabel} placeholder={searchLabel} value={filters.q} onChange={filter('q')} />
        <select className="w-auto!" style={{ flex: '0 1 200px' }} aria-label="Filter by status" value={filters.status} onChange={filter('status')}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <Alert>{error?.message || action.error?.message}</Alert>

      {!data ? (
        !error && <Loading text="Loading bookings..." />
      ) : data.items.length === 0 ? (
        <Notice title="No bookings to show." />
      ) : (
        <>
          <Table columns={isAdmin ? columns.admin : columns.customer}>
            {data.items.map((b) => (
              <tr key={b._id}>
                {isAdmin && (
                  <td>
                    {b.customer?.name ?? 'Deleted user'}
                    <br />
                    <span className="muted text-[13px]">{b.phone}</span>
                  </td>
                )}
                <td>{packageLink(b)}</td>
                {!isAdmin && <td>{b.package && formatDate(b.package.startDate)}</td>}
                <td>{isAdmin ? b.travellers : travellers(b)}</td>
                <td className="whitespace-nowrap">{money(b.total)}</td>
                <td>
                  <Badge status={b.status} />
                </td>
                <td>
                  <div className="flex gap-1">{actions(b)}</div>
                </td>
              </tr>
            ))}
          </Table>
          <Pager page={data.page} pages={data.pages} onChange={(page) => setFilters({ ...filters, page })} />
        </>
      )}
      <ConfirmDialog request={question} onClose={() => setQuestion(null)} />
    </>
  );
}
