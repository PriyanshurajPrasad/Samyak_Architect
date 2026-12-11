import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'sonner';
import { Star, CheckCircle2 } from 'lucide-react';
import { testimonialsApi } from '../../api/testimonials.api';
import { projectsApi } from '../../api/projects.api';
import { PrimaryButton } from '../common/Buttons';
import { FormField, inputBaseClasses } from '../common/FormField';
import { extractApiErrorMessage } from '../../utils/formatters';

const feedbackSchema = yup.object({
  clientName: yup
    .string()
    .trim()
    .required('Your name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(120),
  clientDesignation: yup.string().trim().max(120).optional(),
  relatedProject: yup.string().trim().optional(),
  rating: yup
    .number()
    .typeError('Please select a rating')
    .integer()
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5')
    .required('Rating is required'),
  content: yup
    .string()
    .trim()
    .required('Please share your feedback')
    .min(10, 'Feedback must be at least 10 characters')
    .max(2000, 'Feedback cannot exceed 2000 characters'),
});

export const ShareExperienceForm = () => {
  const [projects, setProjects] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(feedbackSchema),
    defaultValues: {
      clientName: '',
      clientDesignation: '',
      relatedProject: '',
      rating: 5,
      content: '',
    },
  });

  useEffect(() => {
    projectsApi
      .getAll({ limit: 50 })
      .then((res) => setProjects(res.data || []))
      .catch(() => setProjects([]));
  }, []);

  const currentRating = Number(watch('rating')) || 5;
  const currentContent = watch('content') || '';
  const ratingLabels = {
    1: '1 / 5 • Needs Attention',
    2: '2 / 5 • Fair',
    3: '3 / 5 • Good',
    4: '4 / 5 • Very Satisfied',
    5: '5 / 5 • Exceptional',
  };

  const onSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);
    setApiError('');

    try {
      const payload = {
        clientName: data.clientName.trim(),
        clientDesignation: data.clientDesignation?.trim() || '',
        rating: Number(data.rating),
        content: data.content.trim(),
      };
      if (data.relatedProject) {
        payload.relatedProject = data.relatedProject;
      }

      await testimonialsApi.create(payload);
      setSubmitted(true);
      reset();
      toast.success('Thank you! Your review has been submitted for studio approval.');
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to submit your feedback.');
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="border border-sand-beige bg-pure-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ivory-white text-dark-brown">
          <CheckCircle2 className="h-6 w-6 text-warm-brown" />
        </div>
        <p className="text-xs font-medium uppercase tracking-editorial text-warm-brown">
          Pending Moderation
        </p>
        <h3 className="mt-2 font-serif text-3xl text-dark-brown">Thank You for Your Feedback</h3>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-charcoal/75">
          Your experience has been logged with status <strong>Pending Review</strong>. Once verified
          and approved by our studio team, it will appear on our Client Perspectives page.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 rounded-sm border border-dark-brown/45 px-6 py-2.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-warm-brown hover:text-pure-white"
        >
          Submit Another Review
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="border border-sand-beige bg-ivory-white/40 p-6 shadow-sm sm:p-10"
      noValidate
    >
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-sand-beige/70 pb-4">
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
          Client Review Form
        </span>
        <span className="border border-sand-beige bg-pure-white px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-dark-brown">
          Moderated Publication
        </span>
      </div>

      {apiError && (
        <div
          role="alert"
          className="mb-6 border border-dark-brown/30 bg-pure-white px-4 py-3 text-sm text-dark-brown"
        >
          {apiError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <FormField label="Your Name" name="clientName" required error={errors.clientName?.message}>
          <input
            id="clientName"
            type="text"
            placeholder="e.g., Vikram & Meera Patel"
            {...register('clientName')}
            className={`${inputBaseClasses} bg-pure-white`}
          />
        </FormField>

        <FormField
          label="Role / Project Type & Location"
          name="clientDesignation"
          error={errors.clientDesignation?.message}
        >
          <input
            id="clientDesignation"
            type="text"
            placeholder="e.g., Residence Owner • Ahmedabad"
            {...register('clientDesignation')}
            className={`${inputBaseClasses} bg-pure-white`}
          />
        </FormField>

        {projects.length > 0 && (
          <FormField
            label="Related Studio Project (Optional)"
            name="relatedProject"
            error={errors.relatedProject?.message}
          >
            <select
              id="relatedProject"
              {...register('relatedProject')}
              className={`${inputBaseClasses} bg-pure-white`}
            >
              <option value="">Select a project (optional)</option>
              {projects.map((proj) => (
                <option key={proj._id} value={proj._id}>
                  {proj.title} ({proj.category})
                </option>
              ))}
            </select>
          </FormField>
        )}

        <FormField
          label="Overall Rating"
          name="rating"
          required
          error={errors.rating?.message}
          className={projects.length === 0 ? 'sm:col-span-2' : ''}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-3 border border-sand-beige bg-pure-white px-4 py-2.5"
            role="radiogroup"
            aria-label="Rating"
          >
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setValue('rating', starVal, { shouldValidate: true })}
                  aria-label={`${starVal} star${starVal > 1 ? 's' : ''}`}
                  className="rounded-sm p-1 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-warm-brown"
                >
                  <Star
                    className={`h-5 w-5 ${
                      starVal <= currentRating
                        ? 'fill-warm-brown text-warm-brown'
                        : 'text-sand-beige'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="border-l border-sand-beige/60 pl-3 text-[11px] font-medium uppercase tracking-[0.14em] text-dark-brown">
              {ratingLabels[currentRating]}
            </span>
          </div>
        </FormField>

        <FormField
          label="Your Experience"
          name="content"
          required
          error={errors.content?.message}
          className="sm:col-span-2"
        >
          <textarea
            id="content"
            rows={5}
            maxLength={2000}
            placeholder="Share how our architectural planning, design process, or execution impacted your space..."
            {...register('content')}
            className={`${inputBaseClasses} bg-pure-white`}
          />
          <div className="mt-1.5 flex justify-end">
            <span className="text-[11px] text-charcoal/55">{currentContent.length} / 2000</span>
          </div>
        </FormField>
      </div>

      <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-sand-beige/70 pt-6 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed text-charcoal/70">
          All submitted feedback undergoes studio verification before public display.
        </p>
        <PrimaryButton type="submit" loading={submitting}>
          Submit Experience
        </PrimaryButton>
      </div>
    </form>
  );
};
