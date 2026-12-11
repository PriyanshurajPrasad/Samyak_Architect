import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { enquiriesApi } from '../../api/enquiries.api';
import { useSettings } from '../../context/SettingsContext';
import { useUserAuth } from '../../context/UserAuthContext';
import { SEOHead } from '../../components/common/SEOHead';
import { SectionHeading } from '../../components/common/SectionHeading';
import { PrimaryButton } from '../../components/common/Buttons';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { Modal } from '../../components/common/Modal';
import { FaqAccordion } from '../../components/contact/FaqAccordion';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import {
  buildWhatsAppUrl,
  extractApiErrorMessage,
  getTodayISODate,
} from '../../utils/formatters';

const PROJECT_TYPES = [
  'Residential',
  'Commercial',
  'Interior Design',
  'Exterior Design',
  'Renovation',
  'Other',
];

const SERVICE_CATEGORIES = [
  'Architectural Planning',
  'Interior Designing',
  '2D Floor Plans',
  '3D Elevation Design',
  'Landscape Architecture',
  'Renovation & Remodeling',
  'Construction Consultation',
];

const BUDGET_RANGES = [
  'Under ₹5 Lakhs',
  '₹5–10 Lakhs',
  '₹10–25 Lakhs',
  '₹25–50 Lakhs',
  '₹50 Lakhs–₹1 Crore',
  'Above ₹1 Crore',
  'Not Yet Decided',
];

const INDIAN_PHONE_REGEX = /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/;

const enquirySchema = yup.object({
  fullName: yup
    .string()
    .trim()
    .required('Full name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(120),
  email: yup
    .string()
    .trim()
    .email('Please enter a valid email address')
    .required('Email address is required'),
  phone: yup
    .string()
    .trim()
    .required('Phone number is required')
    .matches(
      INDIAN_PHONE_REGEX,
      'Enter a valid 10-digit Indian mobile number (e.g., +91 98765 43210)'
    ),
  preferredContactMethod: yup
    .string()
    .oneOf(['Email', 'Phone', 'WhatsApp'])
    .required('Preferred contact method is required'),
  projectType: yup.string().oneOf(PROJECT_TYPES).required('Project type is required'),
  serviceCategory: yup.string().trim().required('Please select a service'),
  budgetRange: yup.string().trim().optional(),
  projectLocation: yup
    .string()
    .trim()
    .required('Project location is required')
    .max(200),
  preferredStartDate: yup.string().optional(),
  projectDescription: yup
    .string()
    .trim()
    .required('Project description is required')
    .min(10, 'Please enter at least 10 characters describing your project')
    .max(3800),
  privacyAgreed: yup
    .boolean()
    .oneOf([true], 'Please accept the Privacy Policy to submit your enquiry'),
});

export const Contact = () => {
  const prefersReducedMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || SERVICE_CATEGORIES[0];
  const { settings } = useSettings();
  const { user } = useUserAuth();

  const [submitting, setSubmitting] = useState(false);
  const [heroVideoError, setHeroVideoError] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);
  const [apiError, setApiError] = useState('');
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(enquirySchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      preferredContactMethod: 'Email',
      projectType: 'Residential',
      serviceCategory: initialService,
      budgetRange: 'Not Yet Decided',
      projectLocation: '',
      preferredStartDate: '',
      projectDescription: '',
      privacyAgreed: false,
    },
  });

  useEffect(() => {
    if (!user) return;
    if (!watch('fullName') && user.name) setValue('fullName', user.name);
    if (!watch('email') && user.email) setValue('email', user.email);
    if (!watch('phone') && user.phone) setValue('phone', user.phone);
  }, [user, setValue, watch]);

  const onSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);
    setApiError('');

    try {
      const payload = {
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        subject: `${data.projectType} — ${data.serviceCategory} Enquiry`,
        serviceCategory: data.serviceCategory,
        projectType: data.projectType,
        projectLocation: data.projectLocation.trim(),
        projectDescription: data.projectDescription.trim(),
        budgetRange: data.budgetRange || '',
        preferredStartDate: data.preferredStartDate || '',
        preferredContactMethod: data.preferredContactMethod,
      };

      const res = await enquiriesApi.submit(payload);
      setSubmittedEnquiry(res.data?.enquiry || null);
      toast.success('Enquiry submitted! Our architectural team will respond shortly.');
      reset({
        fullName: '',
        email: '',
        phone: '',
        preferredContactMethod: 'Email',
        projectType: 'Residential',
        serviceCategory: initialService,
        budgetRange: 'Not Yet Decided',
        projectLocation: '',
        preferredStartDate: '',
        projectDescription: '',
        privacyAgreed: false,
      });
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to submit your enquiry.');
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber,
    'Hello, I am interested in your architecture and design services. I would like to discuss a project with your team.'
  );

  const formattedAddress =
    settings?.officeAddress?.formattedAddress ||
    [
      settings?.officeAddress?.street,
      settings?.officeAddress?.city,
      settings?.officeAddress?.state,
      settings?.officeAddress?.postalCode,
      settings?.officeAddress?.country,
    ]
      .filter(Boolean)
      .join(', ');

  const hasCoordinates =
    settings?.officeCoordinates?.latitude !== null &&
    settings?.officeCoordinates?.latitude !== undefined &&
    settings?.officeCoordinates?.longitude !== null &&
    settings?.officeCoordinates?.longitude !== undefined;

  const mapEmbedQuery = hasCoordinates
    ? `${settings.officeCoordinates.latitude},${settings.officeCoordinates.longitude}`
    : formattedAddress
    ? encodeURIComponent(formattedAddress)
    : '';

  const selectedContactMethod = watch('preferredContactMethod') || 'Email';
  const selectedProjectType = watch('projectType') || 'Residential';
  const projectDescriptionValue = watch('projectDescription') || '';

  const serviceOptions = SERVICE_CATEGORIES.includes(initialService)
    ? SERVICE_CATEGORIES
    : [initialService, ...SERVICE_CATEGORIES];

  return (
    <>
      <SEOHead
        title="Start a Conversation — Contact"
        description="Connect with our architecture and interior design studio to discuss your project requirements, request consultations, and submit enquiries."
      />

      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[62vh] items-end overflow-hidden bg-charcoal text-ivory-white">
        {!prefersReducedMotion && !heroVideoError ? (
          <video
            src={ARCHITECTURAL_MEDIA.contactHeroVideo}
            poster={ARCHITECTURAL_MEDIA.aboutStudio}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setHeroVideoError(true)}
            aria-label="Architecture studio showcase video"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <img
            src={ARCHITECTURAL_MEDIA.aboutStudio}
            alt="Contemporary architecture studio interior"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.heroImage)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/60 to-charcoal/35"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pb-20">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-sand-beige">
            <Link to="/" className="uppercase tracking-editorial hover:text-ivory-white">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="uppercase tracking-editorial text-ivory-white">Contact</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-sand-beige">
              LET&apos;S CONNECT
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] text-ivory-white sm:text-5xl lg:text-6xl">
              Every Great Space Begins With a Conversation.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory-white/85 sm:text-base">
              Have a vision for your next space? Tell us about your ideas, and let&apos;s explore how
              thoughtful architecture and design can bring them to life.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#conversation-section"
                className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
              >
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-sm border border-ivory-white/70 bg-ivory-white/10 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white backdrop-blur-sm transition hover:bg-ivory-white hover:text-dark-brown"
              >
                Book a Consultation
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. STUDIO CONTACT CHANNELS DIRECTORY */}
      <section className="border-b border-sand-beige/65 bg-pure-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <span className="h-[1px] w-6 bg-warm-brown" aria-hidden="true" />
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                  Direct Channels
                </p>
              </div>
              <h2 className="font-serif text-3xl text-dark-brown sm:text-4xl">
                Ways to Reach Our Architectural Desk
              </h2>
            </div>

            {Array.isArray(settings?.businessHours) && settings.businessHours.length > 0 && (
              <div className="inline-flex items-center gap-2 border border-sand-beige bg-ivory-white/60 px-4 py-2 text-xs text-dark-brown">
                <Clock className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                <span>
                  {settings.businessHours.filter((bh) => !bh.isClosed).length} Days Active Studio
                  Hours
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 divide-y divide-sand-beige/75 border border-sand-beige bg-ivory-white/35 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {/* 01 — Call Us */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35 }}
              className="group relative flex flex-col justify-between p-7 transition-colors duration-300 hover:bg-pure-white sm:p-8"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-transparent transition-colors duration-300 group-hover:bg-warm-brown"
              />
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-serif text-2xl text-warm-brown">01</span>
                  <div className="flex h-10 w-10 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown transition-colors duration-300 group-hover:border-dark-brown group-hover:bg-dark-brown group-hover:text-ivory-white">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <h3 className="font-serif text-2xl text-dark-brown">Call Us</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal/75">
                  {settings?.contactPhone ||
                    'Share your number in the project brief below to arrange a direct studio call.'}
                </p>
              </div>
              <div className="mt-7 border-t border-sand-beige/55 pt-4">
                {settings?.contactPhone ? (
                  <a
                    href={`tel:${settings.contactPhone}`}
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-dark-brown transition hover:text-warm-brown"
                  >
                    <span>Call Studio</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <a
                    href="#conversation-section"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-warm-brown transition hover:text-dark-brown"
                  >
                    <span>Request Callback</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </motion.div>

            {/* 02 — Email Us */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="group relative flex flex-col justify-between p-7 transition-colors duration-300 hover:bg-pure-white sm:p-8"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-transparent transition-colors duration-300 group-hover:bg-warm-brown"
              />
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-serif text-2xl text-warm-brown">02</span>
                  <div className="flex h-10 w-10 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown transition-colors duration-300 group-hover:border-dark-brown group-hover:bg-dark-brown group-hover:text-ivory-white">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <h3 className="font-serif text-2xl text-dark-brown">Email Us</h3>
                <p className="mt-2.5 break-all text-sm leading-relaxed text-charcoal/75">
                  {settings?.contactEmail ||
                    'Submit your site requirements and architectural vision directly through our enquiry desk.'}
                </p>
              </div>
              <div className="mt-7 border-t border-sand-beige/55 pt-4">
                {settings?.contactEmail ? (
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-dark-brown transition hover:text-warm-brown"
                  >
                    <span>Send Email</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <a
                    href="#conversation-section"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-warm-brown transition hover:text-dark-brown"
                  >
                    <span>Use Enquiry Form</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </motion.div>

            {/* 03 — WhatsApp */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="group relative flex flex-col justify-between border-t border-sand-beige/75 p-7 transition-colors duration-300 hover:bg-pure-white sm:p-8 lg:border-t-0"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-transparent transition-colors duration-300 group-hover:bg-warm-brown"
              />
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-serif text-2xl text-warm-brown">03</span>
                  <div className="flex h-10 w-10 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown transition-colors duration-300 group-hover:border-dark-brown group-hover:bg-dark-brown group-hover:text-ivory-white">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <h3 className="font-serif text-2xl text-dark-brown">WhatsApp</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal/75">
                  {settings?.whatsappNumber ||
                    'Select WhatsApp as your preferred contact method in the enquiry form for quick follow-up.'}
                </p>
              </div>
              <div className="mt-7 border-t border-sand-beige/55 pt-4">
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-dark-brown transition hover:text-warm-brown"
                  >
                    <span>Message Now</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href="#conversation-section"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-warm-brown transition hover:text-dark-brown"
                  >
                    <span>Send Enquiry</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </motion.div>

            {/* 04 — Visit Our Studio */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="group relative flex flex-col justify-between border-t border-sand-beige/75 p-7 transition-colors duration-300 hover:bg-pure-white sm:p-8 lg:border-t-0"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-transparent transition-colors duration-300 group-hover:bg-warm-brown"
              />
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-serif text-2xl text-warm-brown">04</span>
                  <div className="flex h-10 w-10 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown transition-colors duration-300 group-hover:border-dark-brown group-hover:bg-dark-brown group-hover:text-ivory-white">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <h3 className="font-serif text-2xl text-dark-brown">Visit Our Studio</h3>
                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-charcoal/75">
                  {formattedAddress ||
                    'Arrange an in-person consultation session through our online appointment booking.'}
                </p>
              </div>
              <div className="mt-7 border-t border-sand-beige/55 pt-4">
                {settings?.googleMapsUrl ? (
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-dark-brown transition hover:text-warm-brown"
                  >
                    <span>Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href="#find-studio"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-warm-brown transition hover:text-dark-brown"
                  >
                    <span>Location Info</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. MAIN START A CONVERSATION TWO-COLUMN SECTION */}
      <section id="conversation-section" className="bg-ivory-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* LEFT COLUMN: STICKY STUDIO BRIEF & ADVISORY */}
            <aside className="space-y-6 lg:sticky lg:top-28 lg:col-span-5">
              <div>
                <div className="mb-2 flex items-center gap-3">
                  <span className="h-[1px] w-6 bg-warm-brown" aria-hidden="true" />
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                    Direct Contact
                  </p>
                </div>
                <h2 className="font-serif text-3xl leading-[1.1] text-dark-brown sm:text-4xl lg:text-[2.75rem]">
                  Let&apos;s Talk About Your Project.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-charcoal/80 sm:text-base">
                  Whether you&apos;re planning a new residence, transforming an existing space, or
                  developing a commercial property, we&apos;d love to understand your vision.
                </p>
              </div>

              {/* Architectural Contact & Process Card */}
              <div className="overflow-hidden border border-sand-beige bg-pure-white shadow-sm">
                <div className="relative h-44 overflow-hidden bg-charcoal">
                  <img
                    src={ARCHITECTURAL_MEDIA.aboutAtelier}
                    alt="Architectural studio workspace with drawings and material boards"
                    loading="lazy"
                    onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-4 left-5 border border-sand-beige/40 bg-charcoal/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-ivory-white backdrop-blur-sm">
                    Architectural Project Desk
                  </span>
                </div>

                <div className="space-y-5 p-7 text-sm">
                  {(settings?.contactPhone || settings?.contactEmail || formattedAddress) && (
                    <div className="space-y-4 border-b border-sand-beige/55 pb-5">
                      {settings?.contactPhone && (
                        <div className="flex items-start gap-3">
                          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown" />
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/55">
                              Telephone
                            </p>
                            <a
                              href={`tel:${settings.contactPhone}`}
                              className="font-medium text-dark-brown hover:text-warm-brown"
                            >
                              {settings.contactPhone}
                            </a>
                          </div>
                        </div>
                      )}

                      {settings?.contactEmail && (
                        <div className="flex items-start gap-3">
                          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown" />
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/55">
                              Email
                            </p>
                            <a
                              href={`mailto:${settings.contactEmail}`}
                              className="font-medium text-dark-brown hover:text-warm-brown"
                            >
                              {settings.contactEmail}
                            </a>
                          </div>
                        </div>
                      )}

                      {formattedAddress && (
                        <div className="flex items-start gap-3">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown" />
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-charcoal/55">
                              Studio Address
                            </p>
                            <p className="text-charcoal/85">{formattedAddress}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {settings?.businessHours?.length > 0 && (
                    <div className="border-b border-sand-beige/55 pb-5">
                      <div className="mb-3 flex items-center gap-2">
                        <Clock className="h-4 w-4 text-warm-brown" />
                        <p className="text-[11px] font-medium uppercase tracking-editorial text-dark-brown">
                          Working Hours
                        </p>
                      </div>
                      <dl className="space-y-1.5 text-xs">
                        {settings.businessHours.map((bh) => (
                          <div key={bh.day} className="flex justify-between">
                            <dt className="text-charcoal/70">{bh.day}</dt>
                            <dd className="font-medium text-dark-brown">
                              {bh.isClosed ? 'Closed' : `${bh.open} – ${bh.close}`}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}

                  {/* Inquiry Process Notes */}
                  <div className="space-y-3.5">
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      What Happens Next
                    </p>
                    {[
                      {
                        step: '01',
                        text: 'Share your location, scope, and architectural goals in the brief.',
                      },
                      {
                        step: '02',
                        text: 'Receive a unique reference ID and acknowledgement by email.',
                      },
                      {
                        step: '03',
                        text: 'Our studio follows up via your selected contact preference.',
                      },
                    ].map((row) => (
                      <div key={row.step} className="flex items-start gap-3 text-xs">
                        <span className="font-serif text-base leading-none text-warm-brown">
                          {row.step}
                        </span>
                        <span className="leading-relaxed text-charcoal/75">{row.text}</span>
                      </div>
                    ))}
                  </div>

                  {whatsappUrl && (
                    <div className="border-t border-sand-beige/55 pt-4">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 bg-dark-brown px-5 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Chat With Us on WhatsApp
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Prefer a Personal Discussion? Consultation CTA */}
              <div className="border border-dark-brown bg-dark-brown p-7 text-ivory-white sm:p-8">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                  Scheduled Advisory
                </p>
                <h3 className="mt-2 font-serif text-2xl text-ivory-white">
                  Prefer a Personal Discussion?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-sand-beige/90">
                  Schedule an online or in-studio session to discuss architectural plans, 3D
                  elevations, and execution timelines.
                </p>
                <Link
                  to="/booking"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-ivory-white px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-sand-beige"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Book a Consultation
                </Link>
              </div>
            </aside>

            {/* RIGHT COLUMN: STRUCTURED ARCHITECTURAL ENQUIRY FORM */}
            <div className="lg:col-span-7">
              <div className="border border-sand-beige bg-pure-white p-7 shadow-sm sm:p-10 lg:p-12">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-sand-beige/65 pb-6">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                      Project Enquiry
                    </p>
                    <h2 className="mt-1 font-serif text-3xl text-dark-brown sm:text-4xl">
                      Tell Us About Your Vision.
                    </h2>
                    <p className="mt-2 text-sm text-charcoal/75">
                      Share a few details so our team can understand your spatial goals.
                    </p>
                  </div>
                  <span className="border border-sand-beige bg-ivory-white px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-dark-brown">
                    Studio Brief
                  </span>
                </div>

                {submittedEnquiry && (
                  <div className="mb-8 border border-warm-brown/50 bg-ivory-white p-6">
                    <div className="flex items-start gap-3.5">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-warm-brown" />
                      <div>
                        <p className="font-serif text-xl text-dark-brown">
                          Enquiry Logged Successfully ({submittedEnquiry.referenceNumber})
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-charcoal/80">
                          Thank you for reaching out. Please save your reference number for future
                          correspondence with our architectural desk.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {apiError && (
                  <div
                    role="alert"
                    className="mb-6 border border-dark-brown/30 bg-ivory-white px-4 py-3 text-sm text-dark-brown"
                  >
                    {apiError}
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
                  {/* 01. Personal Information */}
                  <div className="space-y-5 border border-sand-beige/65 bg-ivory-white/30 p-6 sm:p-7">
                    <div className="flex items-center justify-between border-b border-sand-beige/55 pb-3">
                      <h3 className="text-xs font-semibold uppercase tracking-editorial text-dark-brown">
                        01. Personal Information
                      </h3>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-warm-brown">
                        Required *
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <FormField
                        label="Full Name"
                        name="fullName"
                        required
                        error={errors.fullName?.message}
                      >
                        <input
                          id="fullName"
                          type="text"
                          placeholder="Your full name"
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

                      <FormField
                        label="Preferred Contact Method"
                        name="preferredContactMethod"
                        required
                        error={errors.preferredContactMethod?.message}
                      >
                        <div
                          role="radiogroup"
                          aria-label="Preferred contact method"
                          className="grid grid-cols-3 gap-2 pt-0.5"
                        >
                          {['Email', 'Phone', 'WhatsApp'].map((method) => {
                            const active = selectedContactMethod === method;
                            return (
                              <button
                                key={method}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() =>
                                  setValue('preferredContactMethod', method, {
                                    shouldValidate: true,
                                  })
                                }
                                className={`border py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] transition ${
                                  active
                                    ? 'border-dark-brown bg-dark-brown text-ivory-white'
                                    : 'border-sand-beige bg-pure-white text-dark-brown hover:border-warm-brown'
                                }`}
                              >
                                {method}
                              </button>
                            );
                          })}
                        </div>
                      </FormField>
                    </div>
                  </div>

                  {/* 02. Project Information */}
                  <div className="space-y-6 border border-sand-beige/65 bg-ivory-white/30 p-6 sm:p-7">
                    <div className="flex items-center justify-between border-b border-sand-beige/55 pb-3">
                      <h3 className="text-xs font-semibold uppercase tracking-editorial text-dark-brown">
                        02. Project Information
                      </h3>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-warm-brown">
                        Spatial Brief
                      </span>
                    </div>

                    {/* Interactive Project Type Pills */}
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
                          const active = selectedProjectType === pt;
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
                                  : 'border-sand-beige bg-pure-white text-charcoal hover:border-warm-brown hover:text-dark-brown'
                              }`}
                            >
                              {pt}
                            </button>
                          );
                        })}
                      </div>
                    </FormField>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <FormField
                        label="Interested Service"
                        name="serviceCategory"
                        required
                        error={errors.serviceCategory?.message}
                      >
                        <select
                          id="serviceCategory"
                          {...register('serviceCategory')}
                          className={inputBaseClasses}
                        >
                          {serviceOptions.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField
                        label="Estimated Project Budget"
                        name="budgetRange"
                        error={errors.budgetRange?.message}
                      >
                        <select
                          id="budgetRange"
                          {...register('budgetRange')}
                          className={inputBaseClasses}
                        >
                          {BUDGET_RANGES.map((range) => (
                            <option key={range} value={range}>
                              {range}
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField
                        label="Project Location"
                        name="projectLocation"
                        required
                        error={errors.projectLocation?.message}
                      >
                        <input
                          id="projectLocation"
                          type="text"
                          placeholder="City / Locality"
                          {...register('projectLocation')}
                          className={inputBaseClasses}
                        />
                      </FormField>

                      <FormField
                        label="Preferred Project Start Date (Optional)"
                        name="preferredStartDate"
                        error={errors.preferredStartDate?.message}
                      >
                        <input
                          id="preferredStartDate"
                          type="date"
                          min={getTodayISODate()}
                          {...register('preferredStartDate')}
                          className={inputBaseClasses}
                        />
                      </FormField>

                      <FormField
                        label="Project Description"
                        name="projectDescription"
                        required
                        error={errors.projectDescription?.message}
                        helperText="Have site drawings or reference files to share? You can upload up to 5 files on our Book Consultation page."
                        className="sm:col-span-2"
                      >
                        <textarea
                          id="projectDescription"
                          rows={5}
                          placeholder="Tell us about your plot size, built-up area, spatial priorities, and design aesthetic..."
                          {...register('projectDescription')}
                          className={inputBaseClasses}
                        />
                        <div className="mt-1 flex justify-end">
                          <span className="text-[11px] text-charcoal/55">
                            {projectDescriptionValue.length} characters
                          </span>
                        </div>
                      </FormField>
                    </div>
                  </div>

                  {/* Privacy Policy Agreement */}
                  <div className="space-y-2 border-t border-sand-beige/60 pt-5">
                    <label className="flex cursor-pointer items-start gap-3 text-sm text-charcoal/80">
                      <input
                        type="checkbox"
                        {...register('privacyAgreed')}
                        className="mt-1 h-4 w-4 shrink-0 accent-dark-brown"
                      />
                      <span>
                        I agree to the{' '}
                        <button
                          type="button"
                          onClick={() => setPrivacyModalOpen(true)}
                          className="font-medium text-dark-brown underline decoration-warm-brown hover:text-warm-brown"
                        >
                          Privacy Policy
                        </button>{' '}
                        and consent to the studio reviewing my enquiry details.
                      </span>
                    </label>
                    {errors.privacyAgreed?.message && (
                      <p className="text-xs font-medium text-dark-brown" role="alert">
                        {errors.privacyAgreed.message}
                      </p>
                    )}
                  </div>

                  <PrimaryButton type="submit" loading={submitting} className="w-full py-4 sm:w-auto">
                    Submit Enquiry
                  </PrimaryButton>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OFFICE LOCATION & GOOGLE MAPS */}
      <section id="find-studio" className="border-t border-sand-beige/70 bg-pure-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 overflow-hidden border border-sand-beige bg-ivory-white/40 lg:grid-cols-12">
            {/* Left Studio Location & Visiting Protocol */}
            <div className="flex flex-col justify-between border-b border-sand-beige/75 bg-pure-white p-8 sm:p-11 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-12">
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <span className="h-[1px] w-6 bg-warm-brown" aria-hidden="true" />
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                    Studio Location
                  </p>
                </div>

                <h2 className="font-serif text-3xl leading-[1.08] text-dark-brown sm:text-4xl">
                  Find Our Studio
                </h2>

                {formattedAddress ? (
                  <div className="mt-6 space-y-5">
                    <div className="border-l-2 border-warm-brown pl-4">
                      <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal/60">
                        Verified Studio Address
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-dark-brown sm:text-base">
                        {formattedAddress}
                      </p>
                    </div>

                    {hasCoordinates && (
                      <p className="text-xs text-charcoal/65">
                        Coordinates: {settings.officeCoordinates.latitude},{' '}
                        {settings.officeCoordinates.longitude}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-5 space-y-5">
                    <p className="text-sm leading-relaxed text-charcoal/80 sm:text-base">
                      We welcome residential and commercial clients through scheduled in-studio
                      appointments and private virtual design reviews.
                    </p>

                    <div className="space-y-4 border-t border-sand-beige/60 pt-5">
                      <div className="flex items-start gap-3.5">
                        <span className="font-serif text-lg leading-none text-warm-brown">01</span>
                        <div>
                          <p className="text-sm font-medium text-dark-brown">
                            In-Person Material &amp; Plan Reviews
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-charcoal/70">
                            Exact studio address and meeting directions are shared upon booking
                            confirmation.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3.5">
                        <span className="font-serif text-lg leading-none text-warm-brown">02</span>
                        <div>
                          <p className="text-sm font-medium text-dark-brown">
                            Remote Architectural Walkthroughs
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-charcoal/70">
                            Full 2D layout and 3D elevation discussions hosted online for outstation
                            plots.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5 border-t border-sand-beige/60 pt-6">
                {settings?.googleMapsUrl ? (
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-dark-brown px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to="/booking"
                    className="inline-flex items-center gap-2 bg-dark-brown px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
                  >
                    <span>Schedule Studio Visit</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}

                <a
                  href="#conversation-section"
                  className="inline-flex items-center gap-2 border border-sand-beige bg-ivory-white/50 px-5 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown"
                >
                  Send Enquiry
                </a>
              </div>
            </div>

            {/* Right Interactive Map or Architectural Studio Showcase */}
            <div className="relative min-h-[340px] overflow-hidden bg-charcoal sm:min-h-[420px] lg:col-span-7">
              {mapEmbedQuery ? (
                <iframe
                  title="Studio Location Map"
                  src={`https://www.google.com/maps?q=${mapEmbedQuery}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full min-h-[380px] w-full border-0"
                />
              ) : (
                <>
                  <img
                    src={ARCHITECTURAL_MEDIA.heroVideoPoster}
                    alt="Modern architectural residence pavilion illuminated at twilight"
                    loading="lazy"
                    onError={handleImageFallback(ARCHITECTURAL_MEDIA.aboutStudio)}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/35 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex h-full items-end p-6 sm:p-10">
                    <div className="max-w-md border border-sand-beige/35 bg-charcoal/75 p-5 text-ivory-white backdrop-blur-sm">
                      <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                        Studio Appointments
                      </p>
                      <p className="mt-1.5 font-serif text-xl leading-snug text-ivory-white">
                        Dedicated Architectural Consultations Online &amp; In-Studio
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-sand-beige/85">
                        Book an initial consultation slot to receive confirmed studio coordinates or
                        a private video conference link.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section className="border-t border-sand-beige/70 bg-ivory-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Editorial Intro & Consultation Card */}
            <div className="lg:sticky lg:top-28 lg:col-span-4">
              <div className="mb-3 flex items-center gap-3">
                <span className="h-[1px] w-6 bg-warm-brown" aria-hidden="true" />
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                  Common Questions
                </p>
              </div>
              <h2 className="font-serif text-3xl leading-[1.08] text-dark-brown sm:text-4xl lg:text-[2.75rem]">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/80 sm:text-base">
                Clear answers on how our studio initiates, structures, and delivers architectural
                and interior projects.
              </p>

              <div className="mt-8 border border-dark-brown bg-dark-brown p-7 text-ivory-white">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                  Dedicated Guidance
                </p>
                <h3 className="mt-2 font-serif text-2xl text-ivory-white">
                  Have Specific Site Questions?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-sand-beige/90 sm:text-sm">
                  Every plot and building brings unique proportions, constraints, and possibilities.
                  Discuss your specific brief directly with our team.
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    to="/booking"
                    className="inline-flex items-center justify-center gap-2 bg-ivory-white px-5 py-3 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-sand-beige"
                  >
                    <span>Book a Consultation</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/services"
                    className="inline-flex items-center justify-center border border-sand-beige/55 px-5 py-3 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:border-ivory-white hover:bg-warm-brown"
                  >
                    Explore Services
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Interactive FAQ Accordion */}
            <div className="lg:col-span-8">
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>

      <Modal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        title="Privacy Policy"
      >
        <div className="space-y-3 text-sm leading-relaxed text-charcoal/80">
          <p>
            Information submitted through our Start a Conversation form is stored securely and used
            solely to evaluate your project enquiry and respond via your chosen contact method.
          </p>
          <p>
            We never sell, rent, or distribute your contact details to third parties.
          </p>
        </div>
      </Modal>
    </>
  );
};
