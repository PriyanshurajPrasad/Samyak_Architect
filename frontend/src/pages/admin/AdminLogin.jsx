import { useState } from 'react';
import { Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Eye,
  EyeOff,
  Lock,
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { SEOHead } from '../../components/common/SEOHead';
import BrandLogo from '../../components/common/BrandLogo';
import { PrimaryButton } from '../../components/common/Buttons';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { extractApiErrorMessage } from '../../utils/formatters';

const loginSchema = yup.object({
  email: yup.string().trim().email('Enter a valid email address').required('Email is required'),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters'),
});

const STUDIO_MODULES = [
  { code: '01', label: 'Portfolio & Media' },
  { code: '02', label: 'Consultations' },
  { code: '03', label: 'Editorial Journal' },
];

export const AdminLogin = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const requestedFrom = location.state?.from?.pathname || '';
  const fromPath = requestedFrom.startsWith('/admin') && requestedFrom !== '/admin/login'
    ? requestedFrom
    : '/admin/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(loginSchema),
  });

  if (isAuthenticated) {
    return <Navigate to={fromPath} replace />;
  }

  const onSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);
    setApiError('');

    try {
      await login(data);
      toast.success('Signed in to Studio Admin.');
      navigate(fromPath, { replace: true });
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Invalid administrator credentials.');
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead title="Admin Sign In" />
      <div className="relative flex min-h-screen flex-col justify-center bg-ivory-white px-4 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[1120px]">
          {/* Top navigation bar above auth frame */}
          <div className="mb-5 flex items-center justify-between">
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-dark-brown transition-colors hover:text-warm-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Return to Website
            </Link>
            <span className="hidden text-[11px] uppercase tracking-[0.2em] text-charcoal/55 sm:inline-block">
              SAMYAK Architectural Practice
            </span>
          </div>

          {/* Architectural split authentication container */}
          <div className="grid overflow-hidden border border-sand-beige bg-pure-white shadow-subtle lg:grid-cols-12">
            {/* LEFT: Architectural Atmosphere & Identity Panel */}
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-charcoal p-10 text-ivory-white lg:col-span-6 lg:flex xl:p-12">
              <img
                src="/images/admin-login-showcase.jpg"
                alt="Architectural residence exterior showcase"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-charcoal/75 via-charcoal/55 to-charcoal/90"
              />

              {/* Top Brand Lockup */}
              <div className="relative z-10 flex items-center justify-between border-b border-ivory-white/15 pb-6">
                <BrandLogo variant="white" size="md" showTagline />
                <span className="border border-sand-beige/40 bg-charcoal/60 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-sand-beige">
                  Admin Suite
                </span>
              </div>

              {/* Bottom Editorial Statement */}
              <div className="relative z-10 space-y-6 pt-20">
                <div className="space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.24em] text-sand-beige">
                    Studio Management Workspace
                  </p>
                  <h2 className="font-serif text-3xl leading-[1.15] text-ivory-white xl:text-[2.35rem]">
                    Precision Oversight for Spatial Design &amp; Client Commissions.
                  </h2>
                </div>

                <div className="h-px w-12 bg-warm-brown" />

                <div className="grid grid-cols-3 gap-4 border-t border-ivory-white/15 pt-5">
                  {STUDIO_MODULES.map((mod) => (
                    <div key={mod.code}>
                      <span className="block font-serif text-sm text-warm-brown">{mod.code}</span>
                      <span className="mt-0.5 block text-[11px] tracking-[0.04em] text-ivory-white/85">
                        {mod.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            {/* RIGHT: Clean Sign-In Form */}
            <main className="flex flex-col justify-between bg-pure-white p-7 sm:p-10 lg:col-span-6 xl:p-12">
              <div>
                {/* Compact mobile brand lockup */}
                <div className="mb-7 flex items-center justify-between border-b border-sand-beige/60 pb-5 lg:hidden">
                  <BrandLogo variant="primary" size="md" />
                  <span className="inline-flex items-center gap-1.5 border border-sand-beige bg-ivory-white px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-dark-brown">
                    <Lock className="h-3 w-3 text-warm-brown" aria-hidden="true" />
                    Restricted
                  </span>
                </div>

                {/* Form Heading */}
                <div className="mb-8">
                  <div className="mb-3 hidden items-center gap-2 lg:inline-flex">
                    <span className="flex h-7 w-7 items-center justify-center border border-sand-beige bg-ivory-white text-dark-brown">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                      Restricted Access
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl text-dark-brown sm:text-[2.2rem]">
                    Studio Admin Portal
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                    Sign in with your authorized studio credentials to manage portfolio works,
                    service offerings, consultations, and editorial articles.
                  </p>
                </div>

                {apiError && (
                  <div
                    role="alert"
                    className="mb-6 border border-dark-brown/40 bg-ivory-white px-4 py-3 text-sm text-dark-brown"
                  >
                    {apiError}
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                  <FormField label="Admin Email" name="email" required error={errors.email?.message}>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown"
                        aria-hidden="true"
                      />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="admin@studio.com"
                        {...register('email')}
                        className={`${inputBaseClasses} pl-10 focus:ring-1 focus:ring-dark-brown/20`}
                      />
                    </div>
                  </FormField>

                  <FormField label="Password" name="password" required error={errors.password?.message}>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown"
                        aria-hidden="true"
                      />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter password"
                        {...register('password')}
                        className={`${inputBaseClasses} pl-10 pr-11 focus:ring-1 focus:ring-dark-brown/20`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm text-charcoal/60 transition-colors hover:bg-ivory-white hover:text-dark-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </FormField>

                  <div className="pt-2">
                    <PrimaryButton type="submit" loading={submitting} className="w-full py-3.5">
                      <span>Sign In to Dashboard</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </PrimaryButton>
                  </div>
                </form>
              </div>

              {/* Security Footer Note */}
              <div className="mt-8 flex items-center gap-2.5 border-t border-sand-beige/60 pt-5 text-xs text-charcoal/60">
                <ShieldCheck className="h-4 w-4 shrink-0 text-warm-brown" aria-hidden="true" />
                <span>
                  Authenticated session protected by encrypted JWT tokens &amp; rate-limited access.
                </span>
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
};
