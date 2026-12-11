import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'sonner';
import { ArrowRight, UserCheck } from 'lucide-react';
import { useUserAuth } from '../../context/UserAuthContext';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton } from '../../components/common/Buttons';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { extractApiErrorMessage } from '../../utils/formatters';

const loginSchema = yup.object({
  email: yup.string().trim().email('Valid email required').required('Email is required'),
  password: yup.string().required('Password is required'),
});

const registerSchema = yup.object({
  name: yup.string().trim().min(2, 'At least 2 characters').max(100).required('Full name is required'),
  email: yup.string().trim().email('Valid email required').required('Email is required'),
  phone: yup.string().trim().max(25).optional(),
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .required('Password is required'),
});

export const UserAuth = ({ initialMode = 'login' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, login, register: registerAccount } = useUserAuth();

  const [mode, setMode] = useState(
    location.pathname === '/register' ? 'register' : initialMode
  );
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    setMode(location.pathname === '/register' ? 'register' : 'login');
    setApiError('');
  }, [location.pathname]);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate('/account', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const loginForm = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '' },
  });

  const onLoginSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);
    setApiError('');
    try {
      await login({ email: data.email.trim(), password: data.password });
      toast.success('Signed in to your SAMYAK client account.');
      navigate('/account', { replace: true });
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Invalid email or password.');
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const onRegisterSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);
    setApiError('');
    try {
      await registerAccount({
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone?.trim() || '',
        password: data.password,
      });
      toast.success('Account created! Welcome to SAMYAK Studio.');
      navigate('/account', { replace: true });
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to create account.');
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title={mode === 'login' ? 'Client Sign In' : 'Create Client Account'}
        description="Sign in or create a SAMYAK client account to track consultation bookings and project enquiries."
      />

      <section className="bg-ivory-white pb-20 pt-28 sm:pt-32 lg:pb-28">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Client Portal
              </p>
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-4xl">
              {mode === 'login' ? 'Sign In to Your Account' : 'Create Client Account'}
            </h1>
            <p className="mt-2 text-sm text-charcoal/70">
              Track your consultation requests, project enquiries, and studio updates.
            </p>
          </div>

          <div className="border border-sand-beige bg-pure-white p-6 shadow-subtle sm:p-9">
            <div className="mb-6 grid grid-cols-2 border border-sand-beige/80 bg-ivory-white/50 p-1">
              <Link
                to="/login"
                className={`py-2 text-center text-xs font-medium uppercase tracking-[0.16em] transition ${
                  mode === 'login'
                    ? 'bg-dark-brown text-ivory-white'
                    : 'text-charcoal/75 hover:text-dark-brown'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`py-2 text-center text-xs font-medium uppercase tracking-[0.16em] transition ${
                  mode === 'register'
                    ? 'bg-dark-brown text-ivory-white'
                    : 'text-charcoal/75 hover:text-dark-brown'
                }`}
              >
                Create Account
              </Link>
            </div>

            {apiError && (
              <div
                role="alert"
                className="mb-5 border border-dark-brown/40 bg-ivory-white px-4 py-3 text-xs text-dark-brown"
              >
                {apiError}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-5" noValidate>
                <FormField
                  label="Email Address"
                  name="email"
                  required
                  error={loginForm.formState.errors.email?.message}
                >
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...loginForm.register('email')}
                    className={inputBaseClasses}
                  />
                </FormField>

                <FormField
                  label="Password"
                  name="password"
                  required
                  error={loginForm.formState.errors.password?.message}
                >
                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    {...loginForm.register('password')}
                    className={inputBaseClasses}
                  />
                </FormField>

                <PrimaryButton type="submit" loading={submitting} className="w-full justify-center">
                  <span>Sign In</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </PrimaryButton>
              </form>
            ) : (
              <form
                onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                className="space-y-5"
                noValidate
              >
                <FormField
                  label="Full Name"
                  name="name"
                  required
                  error={registerForm.formState.errors.name?.message}
                >
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Aarav Mehta"
                    {...registerForm.register('name')}
                    className={inputBaseClasses}
                  />
                </FormField>

                <FormField
                  label="Email Address"
                  name="email"
                  required
                  error={registerForm.formState.errors.email?.message}
                >
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...registerForm.register('email')}
                    className={inputBaseClasses}
                  />
                </FormField>

                <FormField
                  label="Phone Number (Optional)"
                  name="phone"
                  error={registerForm.formState.errors.phone?.message}
                >
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    {...registerForm.register('phone')}
                    className={inputBaseClasses}
                  />
                </FormField>

                <FormField
                  label="Password (Min. 8 Characters)"
                  name="password"
                  required
                  error={registerForm.formState.errors.password?.message}
                >
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Create a secure password"
                    {...registerForm.register('password')}
                    className={inputBaseClasses}
                  />
                </FormField>

                <PrimaryButton type="submit" loading={submitting} className="w-full justify-center">
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Create Account</span>
                </PrimaryButton>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
