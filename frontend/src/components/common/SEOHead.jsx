import { Helmet } from 'react-helmet-async';
import { useSettings } from '../../context/SettingsContext';

export const SEOHead = ({
  title,
  description,
  image,
  type = 'website',
  canonicalPath,
  keywords = [],
  structuredData = null,
}) => {
  const { settings } = useSettings();
  const brand = settings?.companyName || 'SAMYAK';
  const defaultTitle = settings?.seoDefaults?.metaTitle || `${brand} | Architecture & Interior Design Studio`;
  const defaultDesc =
    settings?.seoDefaults?.metaDescription ||
    settings?.companyDescription ||
    'Architecture, interior design, 2D floor plans, 3D elevation design, landscape architecture, and construction consultation.';

  const fullTitle = title ? `${title} | ${brand}` : defaultTitle;
  const metaDesc = description || defaultDesc;
  const ogImage = image || settings?.seoDefaults?.ogImageUrl || '';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const currentPath =
    canonicalPath || (typeof window !== 'undefined' ? window.location.pathname : '');
  const canonicalUrl = origin && currentPath ? `${origin}${currentPath}` : '';

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDesc} />
      {keywords?.length > 0 && <meta name="keywords" content={keywords.join(', ')} />}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDesc} />
      <meta property="og:type" content={type} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      {structuredData && (
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      )}
    </Helmet>
  );
};
