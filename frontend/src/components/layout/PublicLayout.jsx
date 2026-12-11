import { useEffect, Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../navbar/Navbar';
import { Footer } from '../footer/Footer';
import { LoadingSpinner } from '../common/FeedbackStates';

export const PublicLayout = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-screen flex-col bg-ivory-white text-charcoal">
      <Navbar hasHero={isHome} />
      <main className={`flex-1 ${isHome ? '' : 'pt-20'}`}>
        <Suspense fallback={<LoadingSpinner fullScreen label="Loading page..." />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};
