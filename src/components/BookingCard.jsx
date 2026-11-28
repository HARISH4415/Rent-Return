import { Calendar, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatCurrency,
  formatDate,
  formatStatusLabel,
  getStatusBadgeStyle,
} from '../utils/formatters';

const LIFECYCLE_STEPS = ['pending', 'confirmed', 'active', 'return_pending', 'completed'];

export default function BookingCard({ booking, role = 'borrower', actions }) {
  const product = booking.product;
  const counterparty = role === 'borrower' ? booking.lender : booking.borrower;
  const stepIndex = LIFECYCLE_STEPS.indexOf(booking.status);

  return (
    <div className="rounded-3xl border border-[#EAE6F2] bg-white p-5 shadow-card transition hover:border-[#7C3AED]/30">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link to={`/products/${booking.product_id}`} className="shrink-0">
            <img
              src={
                product?.images?.[0] ||
                'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80'
              }
              alt={product?.title || 'Rental Item'}
              className="h-24 w-full rounded-2xl object-cover sm:w-28"
            />
          </Link>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getStatusBadgeStyle(
                  booking.status
                )}`}
              >
                {formatStatusLabel(booking.status)}
              </span>
              <span className="font-mono text-[11px] text-[#77738A]">
                #{booking.id.slice(-6).toUpperCase()}
              </span>
            </div>

            <Link
              to={`/products/${booking.product_id}`}
              className="block text-base font-extrabold text-[#19152B] hover:text-[#5420A8]"
            >
              {product?.title || 'Rental Item'}
            </Link>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#77738A]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Calendar className="h-3.5 w-3.5 text-[#5420A8]" />
                {formatDate(booking.start_date)} &rarr; {formatDate(booking.end_date)} ({booking.days_count}d)
              </span>
              {product?.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#7C3AED]" />
                  {product.location}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <span className="font-extrabold tabular-nums text-[#19152B]">
                Total: {formatCurrency(booking.total_amount)}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#16A36A]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Deposit: {formatCurrency(booking.security_deposit)} (
                {formatStatusLabel(booking.deposit?.status || 'held')})
              </span>
              {counterparty && (
                <span className="text-[#77738A]">
                  {role === 'borrower' ? 'Owner' : 'Borrower'}:{' '}
                  <strong className="text-[#19152B]">{counterparty.full_name}</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
            {actions}
          </div>
        )}
      </div>

      {/* Subtle Lifecycle Progress Bar */}
      {stepIndex >= 0 && (
        <div className="mt-4 border-t border-[#EAE6F2] pt-3">
          <div className="grid grid-cols-5 gap-1.5">
            {LIFECYCLE_STEPS.map((st, idx) => (
              <div key={st} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    idx <= stepIndex ? 'bg-[#5420A8]' : 'bg-[#EAE6F2]'
                  }`}
                />
                <p
                  className={`hidden text-[10px] font-semibold sm:block ${
                    idx <= stepIndex ? 'text-[#5420A8]' : 'text-[#77738A]'
                  }`}
                >
                  {formatStatusLabel(st)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
