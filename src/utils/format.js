export function formatPKR(amount) {
  const num = Math.round(Number(amount) || 0);
  return `PKR ${num.toLocaleString('en-PK')}`;
}

export function formatNumber(num) {
  return Math.round(Number(num) || 0).toLocaleString('en-PK');
}

export function formatDateTime(isoString) {
  const d = new Date(isoString);
  const date = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();
  const time = d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${date} · ${time}`;
}

export function formatShortDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  }).toUpperCase();
}
