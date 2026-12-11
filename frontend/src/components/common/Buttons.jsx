import { Loader2 } from 'lucide-react';

export const PrimaryButton = ({
  children,
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-sm bg-dark-brown px-6 py-3 text-xs font-medium uppercase tracking-editorial text-ivory-white transition-colors duration-300 hover:bg-warm-brown focus:outline-none focus:ring-2 focus:ring-warm-brown/60 focus:ring-offset-2 focus:ring-offset-ivory-white disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
};

export const SecondaryButton = ({
  children,
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-sm border border-dark-brown/40 bg-transparent px-6 py-3 text-xs font-medium uppercase tracking-editorial text-dark-brown transition-colors duration-300 hover:border-warm-brown hover:bg-warm-brown hover:text-pure-white focus:outline-none focus:ring-2 focus:ring-warm-brown/50 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
};
