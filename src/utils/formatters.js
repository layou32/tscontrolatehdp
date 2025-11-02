import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

// Formatear moneda
export const formatCurrency = (amount, currencyCode = 'MXN') => {
  const currencySymbols = {
    MXN: '$',
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: '$',
    AUD: '$',
    JPY: '¥',
    CNY: '¥'
  };

  const symbol = currencySymbols[currencyCode] || '$';
  const formatted = new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);

  return `${symbol}${formatted}`;
};

// Formatear fecha
export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
  if (!date) return '';

  let dateObj = null;

  if (date?.toDate) {
    dateObj = date.toDate();
  } else if (typeof date === 'string') {
    const datePart = date.split('T')[0];
    const parsed = parseISO(datePart);
    if (!Number.isNaN(parsed.getTime())) {
      dateObj = parsed;
    }
  } else if (date instanceof Date) {
    dateObj = date;
  }

  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return '';
  }

  return format(dateObj, formatStr, { locale: es });
};

// Formatear fecha relativa
export const formatRelativeDate = (date) => {
  if (!date) return '';

  const dateObj = date.toDate ? date.toDate() : new Date(date);
  const now = new Date();
  const diffInMs = now - dateObj;
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) return 'Hoy';
  if (diffInDays === 1) return 'Ayer';
  if (diffInDays < 7) return `Hace ${diffInDays} días`;
  if (diffInDays < 30) return `Hace ${Math.floor(diffInDays / 7)} semanas`;
  if (diffInDays < 365) return `Hace ${Math.floor(diffInDays / 30)} meses`;
  return `Hace ${Math.floor(diffInDays / 365)} años`;
};

// Formatear porcentaje
export const formatPercentage = (value, decimals = 0) => {
  return `${value.toFixed(decimals)}%`;
};

// Formatear número compacto
export const formatCompactNumber = (number) => {
  if (number >= 1000000) {
    return `${(number / 1000000).toFixed(1)}M`;
  }
  if (number >= 1000) {
    return `${(number / 1000).toFixed(1)}K`;
  }
  return number.toString();
};
