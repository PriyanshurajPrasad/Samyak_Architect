import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/common/SEOHead';

export const NotFound = () => {
  return (
    <>
      <SEOHead title="Page Not Found" />
      <section className="flex min-h-[70vh] items-center justify-center bg-ivory-white px-4 py-20 text-center">
        <div className="max-w-lg border border-sand-beige bg-pure-white p-10 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-editorial text-warm-brown">404 Error</p>
          <h1 className="mt-3 font-serif text-4xl text-dark-brown">Space Not Found</h1>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
            The page you requested does not exist or may have been relocated. Return to our studio home
            or explore our portfolio.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/"
              className="rounded-sm bg-dark-brown px-6 py-3 text-xs font-medium uppercase tracking-editorial text-ivory-white hover:bg-warm-brown"
            >
              Return Home
            </Link>
            <Link
              to="/portfolio"
              className="rounded-sm border border-dark-brown/40 px-6 py-3 text-xs font-medium uppercase tracking-editorial text-dark-brown hover:bg-warm-brown hover:text-pure-white"
            >
              View Portfolio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
