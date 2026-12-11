import { Toaster } from 'sonner';

export const FormField = ({
  label,
  name,
  error,
  required = false,
  helperText,
  children,
  className = '',
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="block text-xs font-medium uppercase tracking-refined text-dark-brown"
        >
          {label}
          {required && <span className="ml-1 text-warm-brown">*</span>}
        </label>
      )}
      {children}
      {helperText && !error && <p className="text-xs text-charcoal/60">{helperText}</p>}
      {error && (
        <p className="text-xs font-medium text-dark-brown" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export const inputBaseClasses =
  'w-full rounded-sm border border-sand-beige bg-pure-white px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/45 transition-colors focus:border-dark-brown focus:outline-none disabled:bg-ivory-white/60';

export const ToastNotification = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#FFFFFF',
          color: '#29231F',
          border: '1px solid #D8C5AF',
          borderRadius: '2px',
          fontFamily: '"Plus Jakarta Sans", sans-serif',
        },
      }}
    />
  );
};
