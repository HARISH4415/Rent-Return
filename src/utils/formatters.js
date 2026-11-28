export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'><rect width='800' height='600' fill='#EFE9FA'/><circle cx='400' cy='265' r='64' fill='#5420A8' fill-opacity='0.14'/><path d='M365 285l24-30 20 22 14-16 26 32H365z' fill='#5420A8'/><circle cx='385' cy='243' r='8' fill='#7C3AED'/><text x='400' y='365' font-family='sans-serif' font-size='22' font-weight='700' fill='#5420A8' text-anchor='middle'>Rent &amp; Return</text></svg>`
  );

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function calculateDaysInclusive(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const diffMs = end.getTime() - start.getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return 0;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

export function datesOverlap(startA, endA, startB, endB) {
  if (!startA || !endA || !startB || !endB) return false;
  return startA <= endB && startB <= endA;
}

export function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export function addDaysISO(baseIso, offsetDays) {
  const d = new Date(`${baseIso}T00:00:00`);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function haversineMiles(lat1, lon1, lat2, lon2) {
  if (
    lat1 == null ||
    lon1 == null ||
    lat2 == null ||
    lon2 == null
  ) {
    return 2.4;
  }
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export function getStatusBadgeStyle(status) {
  const map = {
    active: 'bg-emerald-50 text-[#16A36A] border-emerald-200',
    confirmed: 'bg-[#5420A8]/10 text-[#5420A8] border-[#5420A8]/20',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    return_pending: 'bg-violet-50 text-[#7C3AED] border-violet-200',
    completed: 'bg-emerald-50 text-[#16A36A] border-emerald-200',
    approved: 'bg-emerald-50 text-[#16A36A] border-emerald-200',
    refunded: 'bg-emerald-50 text-[#16A36A] border-emerald-200',
    held: 'bg-amber-50 text-amber-700 border-amber-200',
    booked: 'bg-violet-50 text-[#7C3AED] border-violet-200',
    inactive: 'bg-slate-100 text-[#77738A] border-slate-200',
    cancelled: 'bg-rose-50 text-rose-600 border-rose-200',
    rejected: 'bg-rose-50 text-rose-600 border-rose-200',
    disputed: 'bg-rose-50 text-rose-600 border-rose-200',
    open: 'bg-rose-50 text-rose-600 border-rose-200',
    resolved_refund: 'bg-emerald-50 text-[#16A36A] border-emerald-200',
    resolved_forfeit: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  return map[status] || 'bg-slate-100 text-[#77738A] border-slate-200';
}

export function formatStatusLabel(status) {
  if (!status) return 'Unknown';
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
