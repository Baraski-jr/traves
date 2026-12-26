import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import Footer from './Footer.jsx';
import Navbar from './Navbar.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* on the home page the menu sits on top of the photo */}
      <Navbar className={pathname === '/' ? 'absolute inset-x-0 z-10' : ''} />
      <main className="flex-1">
        <Outlet />
      </main>
      {!pathname.startsWith('/admin') && <Footer />}
    </div>
  );
}
