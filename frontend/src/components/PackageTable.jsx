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
import { useAction } from '../hooks/useAction.js';
import { useFetch } from '../hooks/useFetch.js';
import { deletePackage, listPackages } from '../services/packages.js';
import { formatDate, money } from '../utils.js';

export default function PackageTable({ onChange }) {
  const [page, setPage] = useState(1);
  const { data, error, reload } = useFetch(() => listPackages({ page, limit: 5 }), [page]);
  const action = useAction();
  const [question, setQuestion] = useState(null);

  const remove = (tour) =>
    action.run(async () => {
      await deletePackage(tour._id);
      if (data.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
      onChange?.();
    });

  if (!data) return error ? <Alert>{error.message}</Alert> : <Loading text="Loading packages..." />;

  return (
    <>
      <Alert>{error?.message || action.error?.message}</Alert>
      {data.items.length === 0 ? (
        <Notice title="No packages yet." />
      ) : (
        <>
          <Table columns={['Title', 'Departs', 'Adult / child', 'Seats', 'Status', 'Actions']}>
            {data.items.map((tour) => (
              <tr key={tour._id}>
                <td>
                  <Link className="name" to={`/packages/${tour._id}`}>
                    <TourImage tour={tour} className="thumb" />
                    {tour.title}
                  </Link>
                </td>
                <td className="whitespace-nowrap">{formatDate(tour.startDate)}</td>
                <td className="whitespace-nowrap">
                  {money(tour.price)} / {money(tour.childPrice)}
                </td>
                <td>{tour.seats}</td>
                <td>
                  <Badge status={tour.status} />
                </td>
                <td>
                  <div className="flex gap-1">
                    <Link className="btn2 sm" to={`/admin/packages/${tour._id}/edit`}>
                      Edit
                    </Link>
                    <button
                      className="del sm"
                      disabled={action.busy}
                      onClick={() =>
                        setQuestion({ question: `Delete "${tour.title}"? This cannot be undone.`, label: 'Delete', onConfirm: () => remove(tour) })
                      }
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
          <Pager page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      <ConfirmDialog request={question} onClose={() => setQuestion(null)} />
    </>
  );
}
