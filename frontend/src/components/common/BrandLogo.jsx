import React from 'react';

const VARIANT_PALETTE = {
  primary: {
    main: '#593D2B',
    accent: '#A67C52',
    showWordmark: true,
  },
  white: {
    main: '#F5F0E8',
    accent: '#A67C52',
    showWordmark: true,
  },
  monochrome: {
    main: '#29231F',
    accent: '#29231F',
    showWordmark: true,
  },
  symbol: {
    main: '#593D2B',
    accent: '#A67C52',
    showWordmark: false,
  },
  'symbol-light': {
    main: '#F5F0E8',
    accent: '#A67C52',
    showWordmark: false,
  },
};

const SIZE_CLASSES = {
  sm: 'h-7',
  md: 'h-9',
  lg: 'h-10',
  xl: 'h-12',
};

/**
 * Reusable SAMYAK Brand Logo component.
 * Renders pure vector geometry aligned with the 6-color brand palette,
 * supporting light/dark surfaces, symbol-only lockups, and optional CMS logo override.
 */
const BrandLogo = ({
  variant = 'primary',
  size = 'md',
  logoUrl = '',
  alt = 'SAMYAK',
  showTagline = false,
  className = '',
}) => {
  const palette = VARIANT_PALETTE[variant] || VARIANT_PALETTE.primary;
  const heightClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const isLight = variant === 'white' || variant === 'symbol-light';

  if (logoUrl) {
    return (
      <span className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
        <img
          src={logoUrl}
          alt={alt}
          className={`${heightClass} w-auto max-w-[180px] shrink-0 object-contain`}
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-col items-start shrink-0 ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={palette.showWordmark ? '0 0 176 40' : '0 0 40 40'}
        fill="none"
        role="img"
        aria-label={alt}
        className={`${heightClass} w-auto shrink-0 select-none transition-colors duration-200`}
      >
        {/* Cantilevered Architectural Courtyard Monogram */}
        <g>
          <path
            d="M5 4H35V12.8H30.4V8.6H9.6V17.7H12.2V22.3H5V4Z"
            fill={palette.main}
            className="transition-colors duration-200"
          />
          <rect
            x="12.2"
            y="17.7"
            width="15.6"
            height="4.6"
            fill={palette.accent}
            className="transition-colors duration-200"
          />
          <path
            d="M27.8 17.7H35V36H5V27.2H9.6V31.4H30.4V22.3H27.8V17.7Z"
            fill={palette.main}
            className="transition-colors duration-200"
          />
        </g>

        {/* SAMYAK Vector Wordmark */}
        {palette.showWordmark && (
          <g fill={palette.main} className="transition-colors duration-200">
            <path
              d="M11.2 2.9C10.1 1.6 8.4 1.1 6.4 1.1C3.3 1.1 1.4 2.6 1.4 4.8C1.4 7.0 3.3 7.9 6.5 8.7C9.9 9.5 11.6 10.6 11.6 13.1C11.6 15.5 9.4 16.9 6.3 16.9C3.9 16.9 2.1 16.2 1.0 14.8"
              transform="translate(54 11)"
              fill="none"
              stroke={palette.main}
              strokeWidth="2.2"
              strokeLinecap="butt"
              className="transition-colors duration-200"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M6.3 0H8.7L15 18H12.6L10.9 13H4.1L2.4 18H0L6.3 0ZM7.5 2.7L4.7 11H10.3L7.5 2.7Z"
              transform="translate(73 11)"
            />
            <path
              d="M0 0H2.4L8.8 13.8L15.2 0H17.6V18H15.4V4.4L9.8 16.5H7.8L2.2 4.4V18H0V0Z"
              transform="translate(94 11)"
            />
            <path
              d="M0 0H2.4L7 8.2L11.6 0H14L8.1 10.2V18H5.9V10.2L0 0Z"
              transform="translate(117 11)"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M6.3 0H8.7L15 18H12.6L10.9 13H4.1L2.4 18H0L6.3 0ZM7.5 2.7L4.7 11H10.3L7.5 2.7Z"
              transform="translate(135.5 11)"
            />
            <path
              d="M0 0H2.2V8.6L10.7 0H13.6L5.6 8.1L14.1 18H11.2L4.1 9.6L2.2 11.5V18H0V0Z"
              transform="translate(157 11)"
            />
          </g>
        )}
      </svg>

      {showTagline && (
        <span
          className={`mt-1.5 text-[9.5px] uppercase tracking-[0.26em] ${
            isLight ? 'text-sand-beige/80' : 'text-warm-brown'
          }`}
        >
          Architecture · Interiors
        </span>
      )}
    </span>
  );
};

export default BrandLogo;
