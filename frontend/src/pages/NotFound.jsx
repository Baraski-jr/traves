import Notice from '../components/Notice.jsx';

export default function NotFound() {
  return <Notice title="404. We could not find that page." to="/packages" action="See all packages" />;
}
