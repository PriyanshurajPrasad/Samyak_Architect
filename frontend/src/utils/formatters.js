export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatCurrency = (amount, currency = 'INR') => {
  if (amount === undefined || amount === null || amount === '') return null;
  const num = Number(amount);
  if (Number.isNaN(num)) return null;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `${currency} ${num.toLocaleString()}`;
  }
};

export const buildWhatsAppUrl = (whatsappNumber, message) => {
  const digits = String(whatsappNumber || '').replace(/[^\d]/g, '');
  if (!digits) return null;
  const encoded = encodeURIComponent(
    message || 'Hello, I would like to discuss an architecture & design project.'
  );
  return `https://wa.me/${digits}?text=${encoded}`;
};

export const extractApiErrorMessage = (error, fallback = 'An unexpected error occurred.') => {
  if (!error) return fallback;
  if (error.response?.data?.errors?.length) {
    const first = error.response.data.errors[0];
    return first?.message || error.response.data.message || fallback;
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message === 'Network Error') {
    return 'Unable to connect to the server. Please verify the backend is running.';
  }
  return error.message || fallback;
};

export const getTodayISODate = () => {
  return new Date().toISOString().split('T')[0];
};
