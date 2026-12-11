const PRODUCTION_API_ORIGIN = 'https://samyak-architect.onrender.com';

const normalizeApiBaseUrl = (rawUrl) => {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
};

export const resolveApiBaseUrl = () => {
  const configured =
    import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';
  const normalizedConfigured = normalizeApiBaseUrl(configured);
  if (normalizedConfigured) {
    return normalizedConfigured;
  }

  if (typeof window !== 'undefined' && window.location?.hostname) {
    const { protocol, hostname } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return `${protocol}//${hostname}:5000/api/v1`;
    }
  }

  return `${PRODUCTION_API_ORIGIN}/api/v1`;
};

export default resolveApiBaseUrl;
