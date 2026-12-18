export const formatNumber = value =>
  value == null ? '—' : value.toLocaleString('en-US');

export const formatPercent = value =>
  value == null ? '—' : value.toFixed(2) + '%';

export const formatCurrency = value =>
  value == null ? '—' : value.toLocaleString('en-US', {
    style: 'currency', currency: 'USD',
  });

export const formatCompact = value =>
  value == null ? '—' : Intl.NumberFormat('en-US', {
    notation: 'compact', maximumFractionDigits: 1,
  }).format(value);

export const formatDate = value =>
  new Date(value + 'T00:00:00Z').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', timeZone: 'UTC',
  });

export const formatFullDate = value =>
  new Date(value + 'T00:00:00Z').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });

export const formatChange = trend =>
  trend ? (trend.change >= 0 ? '+' : '') + trend.change.toFixed(2) + ' pp' : '—';
