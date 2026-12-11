export const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  light = false,
  className = '',
}) => {
  const alignClasses = align === 'center' ? 'text-center mx-auto max-w-2xl' : 'text-left max-w-2xl';
  const titleColor = light ? 'text-ivory-white' : 'text-dark-brown';
  const eyebrowColor = light ? 'text-sand-beige' : 'text-warm-brown';
  const subtitleColor = light ? 'text-ivory-white/80' : 'text-charcoal/75';

  return (
    <div className={`${alignClasses} ${className}`}>
      {eyebrow && (
        <p className={`mb-3 text-xs font-medium uppercase tracking-editorial ${eyebrowColor}`}>
          {eyebrow}
        </p>
      )}
      <h2 className={`font-serif text-3xl font-medium leading-tight sm:text-4xl lg:text-5xl ${titleColor}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-sm leading-relaxed sm:text-base ${subtitleColor}`}>{subtitle}</p>
      )}
    </div>
  );
};
