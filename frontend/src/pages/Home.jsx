import { Link, useNavigate } from 'react-router';
import c2 from '../assets/c2.webp';
import hero1 from '../assets/hero1.webp';
import hero2 from '../assets/hero2.webp';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import { LoadingCards } from '../components/Loading.jsx';
import Notice from '../components/Notice.jsx';
import PackageCard from '../components/PackageCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { listPackages } from '../services/packages.js';

const steps = [
  ['01', 'Pick a tour', 'Search by destination, date or price and see how many seats are left.'],
  ['02', 'Send a request', 'Add your adults, children and phone number. You pay nothing online.'],
  ['03', 'Get confirmed', 'An admin confirms your request. Follow its status under My bookings.'],
];
const fade = 'linear-gradient(transparent 470px, #000 540px)';

function Heading({ title, children }) {
  return (
    <div className="between items-end! px-5 pt-24 pb-10 md:px-10">
      <h2 style={{ fontSize: 'clamp(40px,5vw,64px)' }}>{title}</h2>
      {children}
    </div>
  );
}

function Hero() {
  const navigate = useNavigate();
  const search = (e) => {
    e.preventDefault();
    const filled = [...new FormData(e.currentTarget)].filter(([, value]) => value);
    navigate(`/packages?${new URLSearchParams(filled)}`);
  };

  return (
    <header className="relative flex flex-col" style={{ minHeight: 880 }}>
      {/* two layers of the same scene, blended where the photos meet */}
      <div
        role="img"
        aria-label="Mountains above a grassland camp"
        className="absolute inset-0"
        style={{ background: `url(${hero1}) center -8px / max(148%, 1000px) auto no-repeat, linear-gradient(#2f6686, #9bb4bd 240px, #4a2a10 420px)` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: `linear-gradient(#0000001f, #00000033), url(${hero2}) center 130px / cover no-repeat`, maskImage: fade, WebkitMaskImage: fade }}
      />
      <div className="relative flex flex-1 flex-col items-center gap-6 px-6 pb-10 text-center" style={{ paddingTop: 172, textShadow: '0 2px 16px #0000004d' }}>
        <h1 style={{ fontSize: 'clamp(72px,15vw,192px)', lineHeight: 1, letterSpacing: '-.05em' }}>Gambia</h1>
        <p style={{ fontSize: 24, lineHeight: 1.3, maxWidth: 440 }}>River islands, nature reserves and city tours, booked in one place.</p>
        <Link to="/packages" className="btn" style={{ textShadow: 'none' }}>
          Explore tours
        </Link>
      </div>
      <form onSubmit={search} className="row relative mx-5 mb-10 md:mx-10" aria-label="Find a tour" style={{ padding: 24, borderRadius: 20, background: '#0f1b1ee6', border: '1px solid #ffffff1a' }}>
        <Field label="Destination" name="q" placeholder="Where to?" style={{ flex: '1 1 260px' }} />
        <Field label="From date" name="from" type="date" style={{ flex: '1 1 180px' }} />
        <Field label="Max price (D)" name="maxPrice" type="number" min="0" placeholder="Any" style={{ flex: '1 1 160px' }} />
        <button className="btn sq">Search</button>
      </form>
    </header>
  );
}

export default function Home() {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error, loading } = useFetch(() => listPackages({ status: 'available', from: today, limit: 3 }), []);

  return (
    <>
      <Hero />
      <Heading title="Next departures">
        <Link className="btn2" to="/packages">
          All packages
        </Link>
      </Heading>
      <div className="px-5 md:px-10">
        <Alert>{error?.message}</Alert>
      </div>
      {loading ? (
        <LoadingCards />
      ) : data?.items.length === 0 ? (
        <Notice title="No tours are open for booking yet." />
      ) : (
        <div className="tiles">
          {data?.items.map((tour) => (
            <PackageCard key={tour._id} tour={tour} />
          ))}
        </div>
      )}

      <Heading title="How booking works">
        <p className="muted" style={{ maxWidth: 380 }}>
          Three steps from choosing a tour to a confirmed seat.
        </p>
      </Heading>
      <ol className="tiles">
        {steps.map(([number, title, text]) => (
          <li key={number} className="col" style={{ padding: '36px 40px', borderRight: '1px solid #ffffff1f', borderBottom: '1px solid #ffffff1f' }}>
            <span className="muted" style={{ fontSize: 56, fontWeight: 600, letterSpacing: '-.05em' }}>
              {number}
            </span>
            <h3 style={{ fontSize: 22 }}>{title}</h3>
            <p className="muted">{text}</p>
          </li>
        ))}
      </ol>

      <section
        className="mx-5 my-24 flex flex-col items-center gap-5 px-8 py-20 text-center md:mx-10"
        style={{ borderRadius: 28, background: `linear-gradient(#0f1b1e99, #0f1b1ecc), url(${c2}) center / cover` }}
      >
        <h2 style={{ fontSize: 'clamp(36px,5vw,56px)' }}>Ready to see The Gambia?</h2>
        <p style={{ maxWidth: 420 }}>Create an account and request your first tour.</p>
        <Link className="btn" to="/register">
          Create account
        </Link>
      </section>
    </>
  );
}
