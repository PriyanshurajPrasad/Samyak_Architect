import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowRight, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import { newsletterApi } from '../../api/newsletter.api';
import { PrimaryButton } from '../common/Buttons';
import { extractApiErrorMessage } from '../../utils/formatters';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';

const newsletterSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required('Please enter your email address')
    .email('Please enter a valid email address'),
});

const DISPATCH_TOPICS = [
  'Architectural Essays',
  'Material & Daylight Studies',
  '2D / 3D Planning Guides',
];

export const NewsletterSection = () => {
  const prefersReducedMotion = useReducedMotion();
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(newsletterSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);
    setStatusMessage('');
    setApiError('');
    try {
      const res = await newsletterApi.subscribe(data.email.trim(), 'journal');
      const msg = res?.message || 'Subscribed to The Journal Dispatch successfully.';
      setStatusMessage(msg);
      toast.success(msg);
      if (!res?.data?.alreadySubscribed) {
        reset();
      }
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to process newsletter subscription.');
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border-t border-sand-beige/70 bg-pure-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
        >
          {/* Left Framed Architectural Editorial Photograph */}
          <div className="lg:col-span-5">
            <div className="group relative border border-sand-beige bg-ivory-white p-3">
              <div className="relative aspect-[4/3] overflow-hidden bg-charcoal">
                <img
                  src="/images/journal-dispatch.jpg"
                  alt="Double-height architectural residence foyer with bespoke mosaic inlay and ornamental balustrade"
                  loading="lazy"
                  onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackBlog)}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3">
                  <span className="border border-sand-beige/40 bg-charcoal/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-ivory-white backdrop-blur-sm">
                    The Journal Dispatch
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Open Editorial Dispatch & Subscription Card */}
          <div className="border border-sand-beige/80 bg-ivory-white/50 p-7 sm:p-11 lg:col-span-7 lg:p-12">
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[1px] w-7 bg-warm-brown" aria-hidden="true" />
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                Editorial Dispatch
              </p>
            </div>

            <h2 className="font-serif text-3xl leading-[1.08] text-dark-brown sm:text-4xl lg:text-5xl">
              Stay Inspired.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-charcoal/80 sm:text-base">
              Receive thoughtful perspectives on architecture, interiors, and design directly in
              your inbox.
            </p>

            <div className="my-7 flex flex-wrap gap-x-7 gap-y-2.5 border-y border-sand-beige/65 py-4 text-xs text-dark-brown">
              {DISPATCH_TOPICS.map((topic) => (
                <span key={topic} className="inline-flex items-center gap-2 font-medium">
                  <span aria-hidden="true" className="h-1.5 w-1.5 bg-warm-brown" />
                  <span>{topic}</span>
                </span>
              ))}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <label
                htmlFor="journal-newsletter-email"
                className="block text-[11px] font-medium uppercase tracking-[0.2em] text-dark-brown"
              >
                Email Address
              </label>

              <div className="flex flex-col gap-2 border border-sand-beige bg-pure-white p-1.5 transition-colors focus-within:border-dark-brown sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown"
                    aria-hidden="true"
                  />
                  <input
                    id="journal-newsletter-email"
                    type="email"
                    placeholder="name@studio-client.com"
                    {...register('email')}
                    className="w-full bg-transparent py-2.5 pl-10 pr-4 text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none"
                  />
                </div>
                <PrimaryButton type="submit" loading={submitting} className="shrink-0">
                  Subscribe
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </PrimaryButton>
              </div>

              {errors.email && (
                <p role="alert" className="text-xs font-medium text-dark-brown">
                  {errors.email.message}
                </p>
              )}

              {statusMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 border border-warm-brown/60 bg-pure-white p-3.5 text-xs leading-relaxed text-dark-brown"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown"
                    aria-hidden="true"
                  />
                  <span>{statusMessage}</span>
                </div>
              )}

              {apiError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 border border-dark-brown/50 bg-pure-white p-3.5 text-xs leading-relaxed text-dark-brown"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-dark-brown"
                    aria-hidden="true"
                  />
                  <span>{apiError}</span>
                </div>
              )}

              <div className="flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                <p className="text-[11px] leading-relaxed text-charcoal/65">
                  Curated architectural essays and studio updates. No automated promotions.
                </p>

                <div className="flex flex-wrap items-center gap-5 text-[11px] font-medium uppercase tracking-[0.18em] text-dark-brown">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1 transition hover:text-warm-brown"
                  >
                    <span>Studio Enquiry</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/booking"
                    className="inline-flex items-center gap-1 transition hover:text-warm-brown"
                  >
                    <span>Book Session</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
