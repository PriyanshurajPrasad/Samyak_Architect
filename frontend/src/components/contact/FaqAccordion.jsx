import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';

const STUDIO_FAQS = [
  {
    number: '01',
    topic: 'Getting Started',
    question: 'How can I start an architecture project?',
    answer:
      'Begin by submitting your site location, project scope, and goals through our Start a Conversation form or by booking an initial consultation. Our architectural desk reviews your brief and schedules a discovery discussion.',
  },
  {
    number: '02',
    topic: 'Disciplines',
    question: 'Do you provide residential and commercial design services?',
    answer:
      'Yes. Our practice covers private villas, residences, apartment interiors, commercial workspaces, retail environments, landscape architecture, and comprehensive remodeling.',
  },
  {
    number: '03',
    topic: 'Consultation',
    question: 'Can I book an initial consultation?',
    answer:
      'Yes. You can request either an Online video session or an Offline studio consultation through our Book Consultation page. Submitted requests are reviewed and confirmed by email.',
  },
  {
    number: '04',
    topic: 'Deliverables',
    question: 'Do you provide 2D floor plans and 3D elevation designs?',
    answer:
      'Yes. We offer dedicated 2D architectural floor plan drafting and photorealistic 3D exterior elevation visualization as standalone disciplines or within full architectural commissions.',
  },
  {
    number: '05',
    topic: 'Budgeting',
    question: 'Can I discuss my estimated project budget?',
    answer:
      'Absolutely. Sharing an approximate budget range during your enquiry or consultation helps us recommend appropriate structural systems, spatial scales, and material palettes.',
  },
  {
    number: '06',
    topic: 'Brief & Files',
    question: 'How can I share my project requirements?',
    answer:
      'You can share your requirements in the project enquiry form on this page, or attach site plans, plot dimensions, and inspiration images (up to 5 files) directly on our Book Consultation page.',
  },
];

export const FaqAccordion = () => {
  const prefersReducedMotion = useReducedMotion();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="divide-y divide-sand-beige/75 border border-sand-beige bg-pure-white shadow-sm">
      {STUDIO_FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className={`border-l-[3px] transition-colors duration-300 ${
              isOpen ? 'border-l-warm-brown bg-pure-white' : 'border-l-transparent'
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="group flex w-full items-start justify-between gap-4 px-6 py-6 text-left transition-colors hover:bg-ivory-white/45 sm:px-8"
            >
              <div className="flex items-start gap-4 sm:gap-6">
                <span
                  className={`mt-1 font-serif text-xl transition-colors ${
                    isOpen ? 'text-warm-brown' : 'text-sand-beige group-hover:text-warm-brown'
                  }`}
                >
                  {item.number}
                </span>
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                    {item.topic}
                  </span>
                  <span className="mt-1 block font-serif text-xl leading-snug text-dark-brown sm:text-2xl">
                    {item.question}
                  </span>
                </div>
              </div>

              <span
                className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center border transition-colors duration-300 ${
                  isOpen
                    ? 'border-dark-brown bg-dark-brown text-ivory-white'
                    : 'border-sand-beige bg-ivory-white text-dark-brown group-hover:border-warm-brown'
                }`}
              >
                {isOpen ? (
                  <Minus className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="pb-6 pl-14 pr-6 sm:pl-20 sm:pr-10">
                    <p className="border-t border-sand-beige/45 pt-4 text-sm leading-relaxed text-charcoal/80 sm:text-base">
                      {item.answer}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
