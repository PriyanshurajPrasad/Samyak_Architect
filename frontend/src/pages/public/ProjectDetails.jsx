import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Maximize, CheckCircle2, Info } from 'lucide-react';
import { projectsApi } from '../../api/projects.api';
import { SEOHead } from '../../components/common/SEOHead';
import { LoadingSpinner, ErrorState } from '../../components/common/FeedbackStates';
import {
  ImageGallery,
  VideoPlayer,
  BeforeAfterComparison,
} from '../../components/common/MediaGallery';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { extractApiErrorMessage } from '../../utils/formatters';
import {
  DEMO_PROJECTS,
  ENABLE_DEMO_FALLBACK,
  getDemoProjectBySlug,
} from '../../data/demoProjects';

export const ProjectDetails = () => {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProject = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await projectsApi.getBySlug(slug);
      const data = res.data;
      setProject(data);

      if (data?.category) {
        const relRes = await projectsApi.getAll({ category: data.category, limit: 4 });
        setRelated((relRes.data || []).filter((p) => p._id !== data._id).slice(0, 3));
      }
    } catch (err) {
      if (ENABLE_DEMO_FALLBACK) {
        const demoMatch = getDemoProjectBySlug(slug);
        if (demoMatch) {
          setProject(demoMatch);
          const sameCat = DEMO_PROJECTS.filter(
            (p) => p._id !== demoMatch._id && p.category === demoMatch.category
          );
          const others = DEMO_PROJECTS.filter(
            (p) => p._id !== demoMatch._id && p.category !== demoMatch.category
          );
          setRelated([...sameCat, ...others].slice(0, 3));
          setError('');
          setLoading(false);
          return;
        }
      }
      setError(extractApiErrorMessage(err, 'Project could not be loaded.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (loading) return <LoadingSpinner fullScreen label="Loading project showcase..." />;
  if (error || !project) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState title="Project Not Found" message={error} onRetry={loadProject} />
      </div>
    );
  }

  const heroImage =
    project.coverImage?.url ||
    project.galleryImages?.[0]?.url ||
    ARCHITECTURAL_MEDIA.fallbackProject;

  const specs = project.specifications || {};
  const specRows = [
    { label: 'Architectural Style', value: specs.architecturalStyle },
    { label: 'Structural System', value: specs.structuralSystem },
    { label: 'Floors', value: specs.floors },
    {
      label: 'Execution Duration',
      value: specs.durationMonths ? `${specs.durationMonths} months` : '',
    },
    { label: 'Sector', value: specs.clientSector },
  ].filter((row) => row.value !== undefined && row.value !== null && row.value !== '');

  return (
    <>
      <SEOHead
        title={project.seo?.metaTitle || project.title}
        description={project.seo?.metaDescription || project.shortDescription}
        image={heroImage}
      />

      <article className="bg-ivory-white">
        {/* A. Large Project Hero Image */}
        <div className="relative h-[62vh] min-h-[440px] w-full overflow-hidden bg-charcoal">
          <img
            src={heroImage}
            alt={project.coverImage?.alt || project.title}
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/40 to-charcoal/20" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
            <Link
              to="/portfolio"
              className="mb-5 inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-sand-beige transition hover:text-ivory-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Portfolio
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-sm bg-dark-brown px-3 py-1 text-[11px] uppercase tracking-editorial text-ivory-white">
                {project.category}
              </span>
              {project.projectStatus && (
                <span className="rounded-sm border border-sand-beige/60 px-3 py-1 text-[11px] uppercase tracking-editorial text-sand-beige">
                  {project.projectStatus}
                </span>
              )}
              {project.isDemo && (
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-charcoal/85 px-3 py-1 text-[11px] uppercase tracking-editorial text-sand-beige">
                  <Info className="h-3 w-3 text-warm-brown" />
                  Concept Project
                </span>
              )}
            </div>
            <h1 className="mt-3 font-serif text-4xl text-ivory-white sm:text-5xl lg:text-6xl">
              {project.title}
            </h1>
          </div>
        </div>

        {/* B. Project Information Bar */}
        <div className="border-b border-sand-beige bg-pure-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-sand-beige/50 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 py-5 sm:pr-6">
              <MapPin className="h-4 w-4 text-warm-brown" />
              <div>
                <p className="text-[11px] uppercase tracking-editorial text-charcoal/55">Location</p>
                <p className="text-sm font-medium text-dark-brown">{project.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 py-5 sm:px-6">
              <Maximize className="h-4 w-4 text-warm-brown" />
              <div>
                <p className="text-[11px] uppercase tracking-editorial text-charcoal/55">Built Area</p>
                <p className="text-sm font-medium text-dark-brown">
                  {Number(project.areaSqFt).toLocaleString()} sq. ft.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 py-5 sm:pl-6">
              <Calendar className="h-4 w-4 text-warm-brown" />
              <div>
                <p className="text-[11px] uppercase tracking-editorial text-charcoal/55">
                  Completion Year
                </p>
                <p className="text-sm font-medium text-dark-brown">
                  {project.completionYear || 'Ongoing'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* C. Project Overview & Specifications */}
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-editorial text-warm-brown">
                  Project Overview
                </p>
                <h2 className="font-serif text-3xl text-dark-brown sm:text-4xl">
                  Architectural Narrative
                </h2>
                <p className="mt-4 text-base font-medium leading-relaxed text-charcoal/90">
                  {project.shortDescription}
                </p>
                <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-charcoal/80 sm:text-base">
                  {project.fullDescription}
                </div>
              </div>

              {(project.architecturalConcept || project.designApproach) && (
                <div className="grid grid-cols-1 gap-5 border-t border-sand-beige/60 pt-7 sm:grid-cols-2">
                  {project.architecturalConcept && (
                    <div className="border border-sand-beige bg-pure-white p-6">
                      <p className="text-[11px] uppercase tracking-editorial text-warm-brown">
                        Architectural Concept
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
                        {project.architecturalConcept}
                      </p>
                    </div>
                  )}
                  {project.designApproach && (
                    <div className="border border-sand-beige bg-pure-white p-6">
                      <p className="text-[11px] uppercase tracking-editorial text-warm-brown">
                        Design Approach
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
                        {project.designApproach}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <aside className="lg:col-span-5">
              <div className="border border-sand-beige bg-pure-white p-7 shadow-sm">
                <h3 className="mb-5 font-serif text-2xl text-dark-brown">
                  Architectural Specifications
                </h3>

                {specRows.length > 0 ? (
                  <dl className="divide-y divide-sand-beige/40 text-sm">
                    {specRows.map((row) => (
                      <div key={row.label} className="flex justify-between gap-4 py-3">
                        <dt className="text-charcoal/65">{row.label}</dt>
                        <dd className="text-right font-medium text-dark-brown">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-sm text-charcoal/65">
                    Custom architectural &amp; structural documentation tailored for site requirements.
                  </p>
                )}

                {specs.materialsUsed?.length > 0 && (
                  <div className="mt-6 border-t border-sand-beige/50 pt-5">
                    <p className="mb-3 text-xs uppercase tracking-editorial text-warm-brown">
                      Primary Materials
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {specs.materialsUsed.map((mat) => (
                        <span
                          key={mat}
                          className="border border-sand-beige bg-ivory-white px-3 py-1 text-xs text-dark-brown"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {specs.sustainabilityFeatures?.length > 0 && (
                  <div className="mt-6 border-t border-sand-beige/50 pt-5">
                    <p className="mb-3 text-xs uppercase tracking-editorial text-warm-brown">
                      Sustainability Highlights
                    </p>
                    <ul className="space-y-2 text-sm text-charcoal/80">
                      {specs.sustainabilityFeatures.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-8 border-t border-sand-beige/50 pt-6">
                  <Link
                    to="/booking"
                    className="flex w-full items-center justify-center rounded-sm bg-dark-brown px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
                  >
                    Book Similar Consultation
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* D. Project Image Gallery */}
          {project.galleryImages?.length > 0 && (
            <section className="mt-16 border-t border-sand-beige/60 pt-14">
              <p className="mb-2 text-xs uppercase tracking-editorial text-warm-brown">
                Visual Documentation
              </p>
              <h2 className="mb-8 font-serif text-3xl text-dark-brown">Project Gallery</h2>
              <ImageGallery images={project.galleryImages} title={project.title} />
            </section>
          )}

          {/* E. Video Showcase */}
          {project.videos?.length > 0 && (
            <section className="mt-16 border-t border-sand-beige/60 pt-14">
              <p className="mb-2 text-xs uppercase tracking-editorial text-warm-brown">
                Motion &amp; Space
              </p>
              <h2 className="mb-8 font-serif text-3xl text-dark-brown">Project Walkthroughs</h2>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {project.videos.map((vid, idx) => (
                  <VideoPlayer
                    key={vid.publicId || vid.url || idx}
                    src={vid.url}
                    poster={heroImage}
                    title={vid.caption || `${project.title} Walkthrough ${idx + 1}`}
                    className="aspect-video"
                  />
                ))}
              </div>
            </section>
          )}

          {/* F. Before / After Comparison */}
          {(project.beforeImages?.length > 0 || project.afterImages?.length > 0) && (
            <section className="mt-16 border-t border-sand-beige/60 pt-14">
              <p className="mb-2 text-xs uppercase tracking-editorial text-warm-brown">
                Transformation
              </p>
              <h2 className="mb-3 font-serif text-3xl text-dark-brown">
                Before &amp; After Comparison
              </h2>
              <p className="mb-8 text-sm text-charcoal/70">
                Drag across the frame to compare original site conditions with the transformed design.
              </p>
              <BeforeAfterComparison
                beforeImages={project.beforeImages}
                afterImages={project.afterImages}
              />
            </section>
          )}

          {/* G. Related Projects */}
          {related.length > 0 && (
            <section className="mt-20 border-t border-sand-beige/60 pt-14">
              <p className="mb-2 text-xs uppercase tracking-editorial text-warm-brown">
                Continue Exploring
              </p>
              <h2 className="mb-8 font-serif text-3xl text-dark-brown">Related Projects</h2>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {related.map((item) => (
                  <ProjectCard key={item._id} project={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* H. Project Detail Bottom CTA */}
        <section className="border-t border-sand-beige/70 bg-pure-white py-16 lg:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <p className="mb-2 text-xs uppercase tracking-editorial text-warm-brown">
              Next Step
            </p>
            <h2 className="font-serif text-3xl text-dark-brown sm:text-5xl">
              Have a Project in Mind?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-charcoal/75 sm:text-base">
              Share your site parameters and architectural aspirations with our studio for a tailored
              consultation.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/booking"
                className="rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
              >
                Book Consultation
              </Link>
              <Link
                to="/contact"
                className="rounded-sm border border-dark-brown/45 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-warm-brown hover:text-pure-white"
              >
                Discuss Your Project
              </Link>
            </div>
          </div>
        </section>
      </article>
    </>
  );
};
