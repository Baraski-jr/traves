import { useSearchParams } from 'react-router';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import { LoadingCards } from '../components/Loading.jsx';
import PackageCard from '../components/PackageCard.jsx';
import Pager from '../components/Pager.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { listPackages } from '../services/packages.js';
import { plural } from '../utils.js';

export default function Packages() {
  // filters live in the address, so a search can be shared and "back" works
  const [params, setParams] = useSearchParams();
  const query = Object.fromEntries(params);
  const { data, error, loading } = useFetch(() => listPackages(query), [params.toString()]);
  const clear = () => setParams({});

  const apply = (e) => {
    e.preventDefault();
    setParams([...new FormData(e.currentTarget)].filter(([, value]) => value));
  };

  return (
    <>
      <div className="page pb-8!">
        <h1>All packages</h1>
        {/* key: reset the inputs when the address changes */}
        <form key={params.toString()} onSubmit={apply} className="panel row" style={{ padding: 20 }}>
          <Field label="Destination" name="q" defaultValue={query.q} placeholder="e.g. Banjul" style={{ flex: '1 1 220px' }} />
          <Field label="From date" name="from" type="date" defaultValue={query.from} style={{ flex: '0 1 170px' }} />
          <Field label="Max price (D)" name="maxPrice" type="number" min="0" defaultValue={query.maxPrice} placeholder="Any" style={{ flex: '0 1 140px' }} />
          <Field label="Status" name="status" as="select" defaultValue={query.status} style={{ flex: '0 1 150px' }}>
            <option value="">All</option>
            <option value="available">Available</option>
            <option value="full">Full</option>
            <option value="cancelled">Cancelled</option>
          </Field>
          <Field label="Sort by" name="sort" as="select" defaultValue={query.sort} style={{ flex: '0 1 200px' }}>
            <option value="">Date: soonest</option>
            <option value="priceAsc">Price: low to high</option>
            <option value="priceDesc">Price: high to low</option>
          </Field>
          <button className="btn">Apply</button>
        </form>
        <div className="between">
          <span className="muted">{data && plural(data.total, 'tour')}</span>
          {params.size > 0 && (
            <button type="button" className="btn2 sm" onClick={clear}>
              Clear filters
            </button>
          )}
        </div>
        <Alert>{error?.message}</Alert>
      </div>

      {loading ? (
        <LoadingCards />
      ) : data?.items.length === 0 ? (
        <div className="panel col mx-auto my-12 w-[min(360px,calc(100%-40px))]">
          <p className="muted">No packages match your search.</p>
          <button type="button" className="btn2 self-start" onClick={clear}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="tiles">
          {data?.items.map((tour) => (
            <PackageCard key={tour._id} tour={tour} />
          ))}
        </div>
      )}
      {data?.pages > 1 && <Pager numbered page={data.page} pages={data.pages} onChange={(page) => setParams({ ...query, page })} />}
    </>
  );
}
