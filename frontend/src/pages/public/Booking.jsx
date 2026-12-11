import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  CheckCircle2,
  Check,
  Calendar,
  Clock,
  Paperclip,
  ArrowRight,
  ArrowLeft,
  Video,
  MapPin,
  X,
} from 'lucide-react';
import { servicesApi } from '../../api/services.api';
import { bookingsApi } from '../../api/bookings.api';
import { useUserAuth } from '../../context/UserAuthContext';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { extractApiErrorMessage, getTodayISODate } from '../../utils/formatters';

const DEFAULT_DISCIPLINES = [
  'Architectural Planning',
  'Interior Designing',
  '2D Floor Plans',
  '3D Elevation Design',
  'Landscape Architecture',
  'Renovation & Remodeling',
  'Construction Consultation',
];

const PROJECT_TYPES = [
  'Residential Villa',
  'Apartment / Penthouse',
  'Commercial / Office',
  'Retail / Hospitality',
  'Renovation & Remodeling',
  'Landscape & Exterior',
];

const BUDGET_PRESETS = [
  'Under ₹5 Lakhs',
  '₹5–25 Lakhs',
  '₹25–50 Lakhs',
  '₹50 Lakhs–₹1 Cr',
  'Above ₹1 Cr',
];

const TIME_SLOTS = ['09:30', '11:00', '12:30', '14:30', '16:00', '17:30'];

const bookingSchema = yup.object({
  fullName: yup.string().trim().required('Full name is required').min(2).max(120),
  email: yup.string().trim().email('Please enter a valid email address').required('Email is required'),
  phone: yup
    .string()
    .trim()
    .required('Phone number is required')
    .min(7, 'Phone number must be at least 7 characters')
    .max(20),
  selectedService: yup.string().trim().required('Please select a service'),
  projectType: yup.string().trim().required('Project type is required'),
  projectDescription: yup
    .string()
    .trim()
    .required('Project description is required')
    .min(10, 'Please provide at least 10 characters describing your project')
    .max(3000),
  budgetRange: yup.string().trim().optional(),
  preferredDate: yup
    .string()
    .required('Preferred date is required')
    .test('future-date', 'Preferred date must be today or in the future', (val) => {
      if (!val) return false;
      return val >= getTodayISODate();
    }),
  preferredTime: yup
    .string()
    .required('Preferred time is required')
    .matches(/^([01]?\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format')
    .test('future-slot', 'Selected date and time must be in the future', function (val) {
      const { preferredDate } = this.parent;
      if (!preferredDate || !val) return true;
      const dt = new Date(`${preferredDate}T${val}:00.000Z`);
      return dt.getTime() > Date.now();
    }),
  meetingType: yup.string().oneOf(['Online', 'Offline']).required('Meeting type is required'),
});

const STEPS = [
  { id: 1, num: '01', title: 'Personal Details', caption: 'Your contact coordinates' },
  { id: 2, num: '02', title: 'Project Scope', caption: 'Service, typology & vision' },
  { id: 3, num: '03', title: 'Schedule & Files', caption: 'Date, time & drawings' },
  { id: 4, num: '04', title: 'Review & Submit', caption: 'Confirm consultation brief' },
];

export const Booking = () => {
  const prefersReducedMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get('service') || '';
  const { user } = useUserAuth();

  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(bookingSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      selectedService: preselectedServiceId,
      projectType: 'Residential Villa',
      projectDescription: '',
      budgetRange: '',
      preferredDate: '',
      preferredTime: '11:00',
      meetingType: 'Online',
    },
  });

  useEffect(() => {
    if (!user) return;
    if (!watch('fullName') && user.name) setValue('fullName', user.name);
    if (!watch('email') && user.email) setValue('email', user.email);
    if (!watch('phone') && user.phone) setValue('phone', user.phone);
  }, [user, setValue, watch]);

  useEffect(() => {
    servicesApi
      .getAll({ limit: 50 })
      .then((res) => {
        const list = res.data || [];
        setServices(list);
        if (preselectedServiceId) {
          const matched = list.find(
            (s) =>
              s._id === preselectedServiceId ||
              s.slug === preselectedServiceId.toLowerCase() ||
              s.name.toLowerCase() === preselectedServiceId.toLowerCase()
          );
          if (matched) {
            setValue('selectedService', matched._id);
          } else if (list.length > 0) {
            setValue('selectedService', list[0]._id);
          }
        } else if (list.length > 0 && !watch('selectedService')) {
          setValue('selectedService', list[0]._id);
        }
      })
      .catch(() => {
        setServices([]);
      });
  }, [preselectedServiceId, setValue]);

  const values = watch();

  const resolveServiceLabel = (selectedVal) => {
    const found = services.find((s) => s._id === selectedVal || s.slug === selectedVal);
    return found ? found.name : selectedVal || 'Not selected';
  };

  const handleNextStep = async () => {
    setApiError('');
    let fieldsToValidate = [];
    if (step === 1) fieldsToValidate = ['fullName', 'email', 'phone'];
    if (step === 2) fieldsToValidate = ['selectedService', 'projectType', 'projectDescription'];
    if (step === 3) fieldsToValidate = ['preferredDate', 'preferredTime', 'meetingType'];

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setStep((prev) => Math.min(4, prev + 1));
    }
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const combined = [...attachments, ...selected].slice(0, 5);
    setAttachments(combined);
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== index));
  };

  const onSubmit = async (formData) => {
    if (submitting) return;
    setSubmitting(true);
    setApiError('');

    try {
      const matchedService = services.find((s) => s._id === formData.selectedService);
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        projectType: formData.projectType,
        projectDescription: formData.projectDescription,
        budgetRange: formData.budgetRange,
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        meetingType: formData.meetingType,
      };

      if (matchedService) {
        payload.selectedService = matchedService._id;
      } else {
        payload.serviceName = formData.selectedService;
      }

      const res = await bookingsApi.submit(payload, attachments);
      setSubmittedResult(res.data);
      toast.success('Consultation request submitted! Status is pending studio review.');
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to submit booking request.');
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult?.booking) {
    const { booking } = submittedResult;
    return (
      <>
        <SEOHead title="Booking Request Received" />
        <section className="bg-ivory-white py-20 lg:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="border border-sand-beige bg-pure-white p-8 shadow-subtle sm:p-12"
            >
              <div className="flex flex-col items-center text-center">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-sand-beige bg-ivory-white text-dark-brown">
                  <CheckCircle2 className="h-7 w-7 text-warm-brown" />
                </div>
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                  Request Logged &bull; Status: {booking.status}
                </p>
                <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-4xl">
                  Consultation Request Submitted
                </h1>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-charcoal/80">
                  Thank you, <strong>{booking.fullName}</strong>. Your consultation request has
                  been received and is currently <strong>pending approval</strong> by our
                  architectural team. You will receive an email confirmation once verified.
                </p>
              </div>

              <div className="mt-8 border border-sand-beige/80 bg-ivory-white/55 p-6 text-sm">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/60">
                      Booking Reference
                    </p>
                    <p className="mt-1 font-serif text-xl font-medium text-dark-brown">
                      {booking.referenceNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/60">
                      Approval Status
                    </p>
                    <p className="mt-1 inline-flex items-center gap-2 border border-warm-brown/40 bg-pure-white px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-warm-brown">
                      {booking.status} Review
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/60">
                      Selected Service
                    </p>
                    <p className="mt-1 text-dark-brown">{booking.serviceName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/60">
                      Preferred Schedule
                    </p>
                    <p className="mt-1 text-dark-brown">
                      {new Date(booking.preferredDate).toISOString().split('T')[0]} at{' '}
                      {booking.preferredTime} ({booking.meetingType})
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-4 border-t border-sand-beige/55 pt-7">
                <Link
                  to="/portfolio"
                  className="bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
                >
                  Explore Portfolio
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedResult(null);
                    setStep(1);
                    setAttachments([]);
                  }}
                  className="border border-dark-brown/40 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown hover:bg-warm-brown hover:text-pure-white"
                >
                  Book Another Slot
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      </>
    );
  }

  const progressPercent = (step / STEPS.length) * 100;

  return (
    <>
      <SEOHead
        title="Book Consultation"
        description="Schedule an architectural or interior design consultation with our studio."
      />

      {/* 1. ARCHITECTURAL BOOKING HEADER & INTERACTIVE STEP RAIL */}
      <section className="border-b border-sand-beige/70 bg-pure-white pb-12 pt-12 lg:pb-14 lg:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-charcoal/65">
            <Link to="/" className="uppercase tracking-editorial hover:text-dark-brown">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="uppercase tracking-editorial text-dark-brown">Book Consultation</span>
          </nav>

          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-2.5 flex items-center gap-3">
                <span className="h-[1px] w-6 bg-warm-brown" aria-hidden="true" />
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                  Consultation Desk
                </p>
              </div>
              <h1 className="font-serif text-4xl leading-[1.08] text-dark-brown sm:text-5xl">
                Book an Architectural Consultation
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/80 sm:text-base">
                Complete the four-step brief below to request an online or in-studio consultation.
                Appointments remain pending until confirmed by our architectural team.
              </p>
            </div>

            <div className="flex items-center gap-4 border-b border-sand-beige/70 pb-3 lg:border-b-0 lg:pb-1">
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Step 0{step} of 0{STEPS.length}
              </span>
              <div className="h-1.5 w-28 overflow-hidden bg-sand-beige/60">
                <div
                  className="h-full bg-dark-brown transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Interactive Architectural Step Rail */}
          <ol className="grid grid-cols-1 divide-y divide-sand-beige/75 border border-sand-beige bg-ivory-white/40 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {STEPS.map((item) => {
              const isCurrent = step === item.id;
              const isCompleted = step > item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!isCompleted}
                    onClick={() => {
                      if (isCompleted) setStep(item.id);
                    }}
                    className={`relative flex w-full items-start justify-between gap-3 p-5 text-left transition-colors ${
                      isCurrent
                        ? 'bg-pure-white'
                        : isCompleted
                        ? 'cursor-pointer bg-ivory-white/75 hover:bg-pure-white'
                        : 'cursor-default opacity-70'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-[3px] transition-colors ${
                        isCurrent
                          ? 'bg-dark-brown'
                          : isCompleted
                          ? 'bg-warm-brown'
                          : 'bg-transparent'
                      }`}
                    />
                    <div>
                      <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                        Step {item.num}
                      </span>
                      <span className="mt-1 block font-serif text-lg text-dark-brown">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-charcoal/65">{item.caption}</span>
                    </div>

                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border text-xs ${
                        isCompleted
                          ? 'border-warm-brown bg-warm-brown text-ivory-white'
                          : isCurrent
                          ? 'border-dark-brown bg-dark-brown text-ivory-white'
                          : 'border-sand-beige bg-pure-white text-charcoal/50'
                      }`}
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.id}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 2. MAIN TWO-COLUMN BOOKING WORKSPACE */}
      <section className="bg-ivory-white py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Multi-Step Booking Form (8 cols) */}
            <div className="lg:col-span-8">
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="border border-sand-beige bg-pure-white p-7 shadow-sm sm:p-10 lg:p-12"
                noValidate
              >
                {apiError && (
                  <div
                    role="alert"
                    className="mb-6 border border-dark-brown/30 bg-ivory-white px-4 py-3 text-sm text-dark-brown"
                  >
                    {apiError}
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {/* Step 1: Personal Details */}
                  {step === 1 && (
                    <motion.div
                      key="booking-step-1"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      <div className="border-b border-sand-beige/60 pb-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                          Step 01 &bull; Client Coordinates
                        </p>
                        <h2 className="mt-1 font-serif text-3xl text-dark-brown">Personal Details</h2>
                        <p className="mt-1.5 text-sm text-charcoal/75">
                          Who should our architectural desk address the booking confirmation to?
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <FormField
                          label="Full Name"
                          name="fullName"
                          required
                          error={errors.fullName?.message}
                          className="sm:col-span-2"
                        >
                          <input
                            id="fullName"
                            type="text"
                            placeholder="e.g., Aarav Mehta"
                            {...register('fullName')}
                            className={inputBaseClasses}
                          />
                        </FormField>

                        <FormField
                          label="Email Address"
                          name="email"
                          required
                          error={errors.email?.message}
                        >
                          <input
                            id="email"
                            type="email"
                            placeholder="you@domain.com"
                            {...register('email')}
                            className={inputBaseClasses}
                          />
                        </FormField>

                        <FormField
                          label="Phone Number"
                          name="phone"
                          required
                          error={errors.phone?.message}
                        >
                          <input
                            id="phone"
                            type="tel"
                            placeholder="+91 98765 43210"
                            {...register('phone')}
                            className={inputBaseClasses}
                          />
                        </FormField>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 2: Project Scope */}
                  {step === 2 && (
                    <motion.div
                      key="booking-step-2"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      <div className="border-b border-sand-beige/60 pb-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                          Step 02 &bull; Spatial Requirements
                        </p>
                        <h2 className="mt-1 font-serif text-3xl text-dark-brown">Project Details</h2>
                        <p className="mt-1.5 text-sm text-charcoal/75">
                          Select the primary design service and tell us about your property.
                        </p>
                      </div>

                      <div className="space-y-6">
                        <FormField
                          label="Architecture Service"
                          name="selectedService"
                          required
                          error={errors.selectedService?.message}
                        >
                          <select
                            id="selectedService"
                            {...register('selectedService')}
                            className={inputBaseClasses}
                          >
                            <option value="">Select a service...</option>
                            {services.length > 0
                              ? services.map((svc) => (
                                  <option key={svc._id} value={svc._id}>
                                    {svc.name}
                                  </option>
                                ))
                              : DEFAULT_DISCIPLINES.map((name) => (
                                  <option key={name} value={name}>
                                    {name}
                                  </option>
                                ))}
                          </select>
                        </FormField>

                        <FormField
                          label="Project Type"
                          name="projectType"
                          required
                          error={errors.projectType?.message}
                        >
                          <div
                            role="radiogroup"
                            aria-label="Project Type"
                            className="flex flex-wrap gap-2 pt-0.5"
                          >
                            {PROJECT_TYPES.map((pt) => {
                              const active = values.projectType === pt;
                              return (
                                <button
                                  key={pt}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  onClick={() =>
                                    setValue('projectType', pt, { shouldValidate: true })
                                  }
                                  className={`border px-3.5 py-2 text-xs uppercase tracking-refined transition ${
                                    active
                                      ? 'border-dark-brown bg-dark-brown text-ivory-white'
                                      : 'border-sand-beige bg-ivory-white/50 text-charcoal hover:border-warm-brown hover:text-dark-brown'
                                  }`}
                                >
                                  {pt}
                                </button>
                              );
                            })}
                          </div>
                        </FormField>

                        <FormField
                          label="Estimated Budget Range (Optional)"
                          name="budgetRange"
                          error={errors.budgetRange?.message}
                        >
                          <div className="mb-2.5 flex flex-wrap gap-2">
                            {BUDGET_PRESETS.map((preset) => {
                              const active = values.budgetRange === preset;
                              return (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setValue('budgetRange', active ? '' : preset)}
                                  className={`border px-3 py-1.5 text-[11px] uppercase tracking-refined transition ${
                                    active
                                      ? 'border-warm-brown bg-warm-brown text-ivory-white'
                                      : 'border-sand-beige bg-ivory-white/40 text-dark-brown hover:border-warm-brown'
                                  }`}
                                >
                                  {preset}
                                </button>
                              );
                            })}
                          </div>
                          <input
                            id="budgetRange"
                            type="text"
                            placeholder="Or type a custom range (e.g., 50L - 1Cr or Flexible)"
                            {...register('budgetRange')}
                            className={inputBaseClasses}
                          />
                        </FormField>

                        <FormField
                          label="Project Description"
                          name="projectDescription"
                          required
                          error={errors.projectDescription?.message}
                        >
                          <textarea
                            id="projectDescription"
                            rows={4}
                            placeholder="Share your plot size, location, architectural goals, and timeline..."
                            {...register('projectDescription')}
                            className={inputBaseClasses}
                          />
                        </FormField>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 3: Schedule & Files */}
                  {step === 3 && (
                    <motion.div
                      key="booking-step-3"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      <div className="border-b border-sand-beige/60 pb-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                          Step 03 &bull; Session Preferences
                        </p>
                        <h2 className="mt-1 font-serif text-3xl text-dark-brown">
                          Appointment Schedule &amp; Files
                        </h2>
                        <p className="mt-1.5 text-sm text-charcoal/75">
                          Choose a preferred date, time slot, and attach optional plot plans.
                        </p>
                      </div>

                      <div className="space-y-6">
                        <FormField
                          label="Preferred Date"
                          name="preferredDate"
                          required
                          error={errors.preferredDate?.message}
                        >
                          <div className="relative max-w-sm">
                            <Calendar className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-warm-brown" />
                            <input
                              id="preferredDate"
                              type="date"
                              min={getTodayISODate()}
                              {...register('preferredDate')}
                              className={`${inputBaseClasses} pl-10`}
                            />
                          </div>
                        </FormField>

                        <FormField
                          label="Preferred Time Slot (24h)"
                          name="preferredTime"
                          required
                          error={errors.preferredTime?.message}
                        >
                          <div
                            role="radiogroup"
                            aria-label="Preferred time slot"
                            className="grid grid-cols-3 gap-2.5 sm:grid-cols-6"
                          >
                            {TIME_SLOTS.map((slot) => {
                              const active = values.preferredTime === slot;
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  onClick={() =>
                                    setValue('preferredTime', slot, { shouldValidate: true })
                                  }
                                  className={`flex items-center justify-center gap-1.5 border py-2.5 text-xs font-medium tracking-wider transition ${
                                    active
                                      ? 'border-dark-brown bg-dark-brown text-ivory-white'
                                      : 'border-sand-beige bg-ivory-white/40 text-dark-brown hover:border-warm-brown'
                                  }`}
                                >
                                  <Clock className="h-3 w-3 opacity-75" aria-hidden="true" />
                                  <span>{slot}</span>
                                </button>
                              );
                            })}
                          </div>
                        </FormField>

                        <FormField
                          label="Meeting Type"
                          name="meetingType"
                          required
                          error={errors.meetingType?.message}
                        >
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {[
                              {
                                value: 'Online',
                                label: 'Online Video Call',
                                hint: 'Screen-shared 2D & 3D consultation remotely.',
                                icon: Video,
                              },
                              {
                                value: 'Offline',
                                label: 'Offline Studio Visit',
                                hint: 'In-person meeting with material & spatial review.',
                                icon: MapPin,
                              },
                            ].map((mode) => {
                              const Icon = mode.icon;
                              const active = values.meetingType === mode.value;
                              return (
                                <label
                                  key={mode.value}
                                  className={`flex cursor-pointer items-start gap-3.5 border p-4 transition ${
                                    active
                                      ? 'border-dark-brown bg-dark-brown text-ivory-white'
                                      : 'border-sand-beige bg-ivory-white/40 text-charcoal hover:border-warm-brown'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    value={mode.value}
                                    {...register('meetingType')}
                                    className="sr-only"
                                  />
                                  <Icon
                                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                                      active ? 'text-sand-beige' : 'text-warm-brown'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <div>
                                    <span className="block text-sm font-medium">{mode.label}</span>
                                    <span
                                      className={`mt-1 block text-xs ${
                                        active ? 'text-sand-beige/85' : 'text-charcoal/65'
                                      }`}
                                    >
                                      {mode.hint}
                                    </span>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </FormField>

                        <div>
                          <FormField
                            label="Optional Site Plans / Reference Images (Max 5)"
                            name="attachments"
                            helperText="Accepted formats: JPG, PNG, WebP, PDF."
                          >
                            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-sand-beige bg-ivory-white/45 px-4 py-7 text-center text-sm text-dark-brown transition hover:border-warm-brown hover:bg-ivory-white">
                              <Paperclip className="h-5 w-5 text-warm-brown" />
                              <span className="font-medium">
                                Attach plot drawings, floor plans, or inspiration images
                              </span>
                              <span className="text-xs text-charcoal/60">
                                Up to 5 files supported
                              </span>
                              <input
                                type="file"
                                multiple
                                accept="image/*,application/pdf"
                                onChange={handleFileChange}
                                className="sr-only"
                              />
                            </label>
                          </FormField>

                          {attachments.length > 0 && (
                            <ul className="mt-3 space-y-2">
                              {attachments.map((file, idx) => (
                                <li
                                  key={`${file.name}-${idx}`}
                                  className="flex items-center justify-between border border-sand-beige/70 bg-ivory-white px-3.5 py-2.5 text-xs"
                                >
                                  <span className="truncate font-medium text-dark-brown">
                                    {file.name}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => removeAttachment(idx)}
                                    aria-label="Remove attachment"
                                    className="text-dark-brown hover:text-warm-brown"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 4: Review and Submit */}
                  {step === 4 && (
                    <motion.div
                      key="booking-step-4"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-6"
                    >
                      <div className="border-b border-sand-beige/60 pb-5">
                        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                          Step 04 &bull; Final Verification
                        </p>
                        <h2 className="mt-1 font-serif text-3xl text-dark-brown">
                          Review Your Consultation Brief
                        </h2>
                        <p className="mt-1.5 text-sm text-charcoal/75">
                          Verify your details below before submitting. Submitted requests are subject
                          to studio availability and confirmation.
                        </p>
                      </div>

                      <div className="divide-y divide-sand-beige/60 border border-sand-beige bg-ivory-white/40 text-sm">
                        <div className="flex items-start justify-between gap-4 p-5">
                          <div>
                            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                              Contact Details
                            </p>
                            <p className="mt-1 font-serif text-xl text-dark-brown">
                              {values.fullName}
                            </p>
                            <p className="mt-0.5 text-charcoal/75">
                              {values.email} &bull; {values.phone}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="border border-sand-beige bg-pure-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown"
                          >
                            Edit
                          </button>
                        </div>

                        <div className="flex items-start justify-between gap-4 p-5">
                          <div>
                            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                              Project Brief
                            </p>
                            <p className="mt-1 font-medium text-dark-brown">
                              {resolveServiceLabel(values.selectedService)} &mdash;{' '}
                              {values.projectType}
                            </p>
                            {values.budgetRange && (
                              <p className="mt-0.5 text-xs text-charcoal/70">
                                Budget: {values.budgetRange}
                              </p>
                            )}
                            <p className="mt-2 leading-relaxed text-charcoal/80">
                              {values.projectDescription}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="shrink-0 border border-sand-beige bg-pure-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown"
                          >
                            Edit
                          </button>
                        </div>

                        <div className="flex items-start justify-between gap-4 p-5">
                          <div>
                            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                              Preferred Slot
                            </p>
                            <p className="mt-1 font-medium text-dark-brown">
                              {values.preferredDate} at {values.preferredTime} ({values.meetingType})
                            </p>
                            {attachments.length > 0 && (
                              <p className="mt-1 text-xs text-charcoal/70">
                                {attachments.length} attachment(s) attached
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setStep(3)}
                            className="border border-sand-beige bg-pure-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Navigation Footer */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-sand-beige/65 pt-7">
                  {step > 1 ? (
                    <SecondaryButton
                      onClick={() => setStep((prev) => prev - 1)}
                      disabled={submitting}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back
                    </SecondaryButton>
                  ) : (
                    <span className="text-xs text-charcoal/60">
                      Step {step} of {STEPS.length}
                    </span>
                  )}

                  {step < 4 ? (
                    <PrimaryButton onClick={handleNextStep}>
                      Continue
                      <ArrowRight className="h-3.5 w-3.5" />
                    </PrimaryButton>
                  ) : (
                    <PrimaryButton type="submit" loading={submitting}>
                      Submit Consultation Request
                    </PrimaryButton>
                  )}
                </div>
              </form>
            </div>

            {/* Right Sticky Live Consultation Dossier (4 cols) */}
            <aside className="space-y-6 lg:sticky lg:top-28 lg:col-span-4">
              <div className="overflow-hidden border border-sand-beige bg-pure-white shadow-sm">
                <div className="relative h-44 overflow-hidden bg-charcoal">
                  <img
                    src={ARCHITECTURAL_MEDIA.aboutStudio}
                    alt="Architectural studio workspace prepared for consultation"
                    loading="lazy"
                    onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-5 bottom-4">
                    <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                      Live Summary
                    </span>
                    <p className="mt-0.5 font-serif text-xl text-ivory-white">
                      Consultation Dossier
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-sand-beige/55 p-6 text-xs">
                  <div className="pb-3.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-warm-brown">Client</p>
                    <p className="mt-1 font-medium text-dark-brown">
                      {values.fullName?.trim() || 'To be provided'}
                    </p>
                  </div>

                  <div className="py-3.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-warm-brown">
                      Discipline &amp; Typology
                    </p>
                    <p className="mt-1 font-medium text-dark-brown">
                      {resolveServiceLabel(values.selectedService)}
                    </p>
                    <p className="mt-0.5 text-charcoal/70">{values.projectType}</p>
                  </div>

                  <div className="py-3.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-warm-brown">
                      Schedule &amp; Mode
                    </p>
                    <p className="mt-1 font-medium text-dark-brown">
                      {values.preferredDate
                        ? `${values.preferredDate} • ${values.preferredTime}`
                        : `Time: ${values.preferredTime} (Date pending)`}
                    </p>
                    <p className="mt-0.5 text-charcoal/70">
                      {values.meetingType === 'Online'
                        ? 'Online Video Call'
                        : 'Offline Studio Visit'}
                    </p>
                  </div>

                  <div className="pt-3.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-warm-brown">
                      Attachments
                    </p>
                    <p className="mt-1 text-charcoal/75">
                      {attachments.length > 0
                        ? `${attachments.length} of 5 files ready`
                        : 'No site plans attached yet'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border border-dark-brown bg-dark-brown p-6 text-ivory-white">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                  Booking Protocol
                </p>
                <div className="mt-4 space-y-3.5 text-xs leading-relaxed text-sand-beige/90">
                  {[
                    {
                      num: '01',
                      text: 'Submitted slots are logged as Pending until reviewed for architect availability.',
                    },
                    {
                      num: '02',
                      text: 'Receive a unique reference code instantly upon submission.',
                    },
                    {
                      num: '03',
                      text: 'Confirmation and meeting details arrive via email once approved.',
                    },
                  ].map((item) => (
                    <div key={item.num} className="flex items-start gap-3">
                      <span className="font-serif text-base leading-none text-warm-brown">
                        {item.num}
                      </span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
};
