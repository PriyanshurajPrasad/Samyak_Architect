import { Loader2, AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { SecondaryButton } from './Buttons';
import BrandLogo from './BrandLogo';

export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-charcoal/70" role="status">
      <Loader2 className="h-7 w-7 animate-spin text-warm-brown" aria-hidden="true" />
      <span className="text-xs uppercase tracking-editorial text-dark-brown/80">{label}</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-4 bg-ivory-white">
        <BrandLogo variant="symbol" size="lg" />
        {content}
      </div>
    );
  }
  return content;
};

export const SkeletonLoader = ({ count = 3, type = 'card' }) => {
  if (type === 'table') {
    return (
      <div className="space-y-3 rounded-sm border border-sand-beige/50 bg-pure-white p-6">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="h-12 w-full animate-pulse rounded-sm bg-sand-beige/25" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="overflow-hidden border border-sand-beige/50 bg-pure-white">
          <div className="aspect-[4/3] w-full animate-pulse bg-sand-beige/30" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-24 animate-pulse rounded bg-sand-beige/40" />
            <div className="h-6 w-3/4 animate-pulse rounded bg-sand-beige/35" />
            <div className="h-4 w-full animate-pulse rounded bg-sand-beige/25" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const EmptyState = ({
  title = 'Nothing to display yet',
  description = 'No records match your current criteria.',
  action = null,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-sand-beige/60 bg-pure-white px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ivory-white text-warm-brown">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-serif text-2xl text-dark-brown">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-charcoal/70">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};

export const ErrorState = ({
  title = 'Unable to load data',
  message = 'Something went wrong while communicating with the server.',
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dark-brown/20 bg-pure-white px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ivory-white text-dark-brown">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-serif text-2xl text-dark-brown">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-charcoal/75">{message}</p>
      {onRetry && (
        <SecondaryButton onClick={onRetry} className="mt-6">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try Again
        </SecondaryButton>
      )}
    </div>
  );
};
