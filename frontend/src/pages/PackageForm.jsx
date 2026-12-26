import { Link, useNavigate, useParams } from 'react-router';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import Loading from '../components/Loading.jsx';
import Notice from '../components/Notice.jsx';
import { useAction } from '../hooks/useAction.js';
import { useFetch } from '../hooks/useFetch.js';
import { uploadImage } from '../services/images.js';
import { createPackage, getPackage, updatePackage } from '../services/packages.js';

const toValues = (tour) => ({
  title: tour?.title ?? '',
  destination: tour?.destination ?? '',
  description: tour?.description ?? '',
  imageUrl: tour?.imageUrl ?? '',
  price: String(tour?.price ?? ''),
  childPrice: String(tour?.childPrice ?? ''),
  seats: String(tour?.seats ?? ''),
  startDate: tour?.startDate?.slice(0, 10) ?? '',
  durationDays: String(tour?.durationDays ?? ''),
  cancelled: String(tour?.cancelled ?? false),
});

function Section({ title, children }) {
  return (
    <fieldset className="panel col m-0">
      <legend className="float-left w-full p-0 text-xl font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}

function Form({ id, tour }) {
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const initial = toValues(tour);
  const field = (name) => ({ name, defaultValue: initial[name], error: error?.errors?.[name] });

  const submit = (e) => {
    e.preventDefault();
    const { photo, ...values } = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => {
      // a chosen photo wins over the URL box
      if (photo.size) values.imageUrl = await uploadImage(photo);
      // when editing, send only what changed so seats booked meanwhile are not overwritten
      if (id) await updatePackage(id, Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== initial[k])));
      else await createPackage(values);
      navigate('/admin');
    });
  };

  return (
    <form onSubmit={submit} className="col" style={{ gap: 20 }}>
      <Alert>{error?.message}</Alert>
      <Section title="Tour">
        <div className="two">
          <Field label="Title" maxLength="120" required {...field('title')} />
          <Field label="Destination" maxLength="120" required {...field('destination')} />
        </div>
        <Field label="Description" as="textarea" rows="4" maxLength="2000" required {...field('description')} />
        <Field label="Photo from your computer (optional)" name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
        <Field label="Or an image URL" type="url" placeholder="https://" {...field('imageUrl')} />
      </Section>
      <Section title="Price and seats">
        <div className="two">
          <Field label="Adult price (D)" type="number" min="1" step="any" required {...field('price')} />
          <Field label="Child price (D)" type="number" min="0" step="any" required {...field('childPrice')} />
          <Field label="Seats available" type="number" min="0" required {...field('seats')} />
        </div>
      </Section>
      <Section title="Dates and status">
        <div className="two">
          <Field label="Start date" type="date" required {...field('startDate')} />
          <Field label="Duration (days)" type="number" min="0.5" step="0.5" required {...field('durationDays')} />
          <Field label="Status" as="select" {...field('cancelled')}>
            <option value="false">Open for booking</option>
            <option value="true">Cancelled</option>
          </Field>
        </div>
      </Section>
      <div className="row justify-end">
        <Link to="/admin" className="btn2">
          Cancel
        </Link>
        <button className="btn sq" disabled={busy}>
          {busy ? 'Saving...' : 'Save package'}
        </button>
      </div>
    </form>
  );
}

// adds a package, or edits one when the address has an id
export default function PackageForm() {
  const { id } = useParams();
  const { data: tour, error } = useFetch(() => (id ? getPackage(id) : Promise.resolve(null)), [id]);

  if (error) return <Notice title={error.message} to="/admin" action="Back to dashboard" />;
  if (id && tour?._id !== id) return <Loading text="Loading package..." />;

  return (
    <div className="page mx-auto" style={{ maxWidth: 760, gap: 20, padding: '48px 24px' }}>
      <Link to="/admin" className="muted">
        ← Dashboard
      </Link>
      <h1>{id ? 'Edit package' : 'Add package'}</h1>
      <Form key={id ?? 'new'} id={id} tour={tour} />
    </div>
  );
}
