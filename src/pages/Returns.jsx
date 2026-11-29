import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  approveReturn,
  fetchReturns,
  rejectReturnAndDispute,
} from '../services/bookingService';
import {
  formatCurrency,
  formatDateTime,
  formatStatusLabel,
  getStatusBadgeStyle,
} from '../utils/formatters';

function BeforeAfterComparator({ beforeSrc, afterSrc }) {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <div className="space-y-2">
      <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-[#EFE9D5] bg-[#FEFCE8]">
        <img
          src={afterSrc}
          alt="After return"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${sliderPos}%` }}
        >
          <img
            src={beforeSrc}
            alt="Before rental"
            className="h-56 w-full max-w-none object-cover"
            style={{ width: '600px' }}
          />
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-lg"
          style={{ left: `${sliderPos}%` }}
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
          Before
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-[#FACC15] px-2.5 py-0.5 text-[11px] font-bold text-[#1C1917] shadow-sm">
          After Return
        </span>
      </div>
      <div className="flex items-center gap-3">
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#CA8A04]" />
        <input
          type="range"
          min={5}
          max={95}
          value={sliderPos}
          onChange={(e) => setSliderPos(Number(e.target.value))}
          className="w-full accent-[#EAB308]"
        />
        <span className="text-[11px] font-bold text-[#6B6559]">Slide to compare</span>
      </div>
    </div>
  );
}

export default function Returns() {
  const { user, activeMode } = useAuth();
  const isLender = activeMode === 'lender';
  const [returnsList, setReturnsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');
  const [compareMode, setCompareMode] = useState('split');

  const [disputeTarget, setDisputeTarget] = useState(null);
  const [disputeReason, setDisputeReason] = useState('Item returned damaged or missing parts');
  const [disputeDescription, setDisputeDescription] = useState('');

  const loadReturns = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await fetchReturns({ userId: user.id });
      setReturnsList(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReturns();
  }, [user?.id]);

  const roleFiltered = returnsList.filter((r) =>
    isLender ? r.lender_id === user?.id : r.borrower_id === user?.id
  );
  const pendingReturns = roleFiltered.filter((r) => r.approval_status === 'pending');
  const completedReturns = roleFiltered.filter((r) => r.approval_status !== 'pending');
  const displayed = tab === 'pending' ? pendingReturns : completedReturns;

  const handleApprove = async (ret) => {
    try {
      await approveReturn(ret.id, 'Verified clean return condition. Security deposit refunded.');
      toast.success('Return approved & security deposit refunded!');
      loadReturns();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDisputeSubmit = async (e) => {
    e.preventDefault();
    if (!disputeTarget || !disputeDescription.trim()) return;
    try {
      await rejectReturnAndDispute(disputeTarget.id, {
        reason: disputeReason,
        description: disputeDescription,
        raisedBy: user.id,
      });
      toast.success('Return rejected and dispute submitted to moderation.');
      setDisputeTarget(null);
      setDisputeDescription('');
      loadReturns();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B45309]">
            {isLender ? 'Lender Inspection Queue' : 'Borrower Return Tracking'}
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1C1917]">
            {isLender ? 'Return Inspections' : 'My Returns'}
          </h1>
        </div>

        <div className="inline-flex rounded-full border border-[#EFE9D5] bg-white p-1">
          <button
            onClick={() => setCompareMode('split')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              compareMode === 'split' ? 'bg-[#FACC15] text-[#1C1917]' : 'text-[#6B6559]'
            }`}
          >
            Side-by-Side
          </button>
          <button
            onClick={() => setCompareMode('slider')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              compareMode === 'slider' ? 'bg-[#FACC15] text-[#1C1917]' : 'text-[#6B6559]'
            }`}
          >
            Interactive Slider
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab('pending')}
          className={`rounded-full px-4 py-2 text-xs font-bold transition ${
            tab === 'pending'
              ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
              : 'border border-[#EFE9D5] bg-white text-[#6B6559]'
          }`}
        >
          Pending Inspection ({pendingReturns.length})
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`rounded-full px-4 py-2 text-xs font-bold transition ${
            tab === 'completed'
              ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
              : 'border border-[#EFE9D5] bg-white text-[#6B6559]'
          }`}
        >
          Completed ({completedReturns.length})
        </button>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-3xl bg-white" />
      ) : displayed.length === 0 ? (
        <div className="rounded-3xl border border-[#EFE9D5] bg-white p-12 text-center shadow-card">
          <p className="font-extrabold text-[#1C1917]">No {tab} returns right now</p>
        </div>
      ) : (
        <div className="space-y-5">
          {displayed.map((ret) => {
            const isItemLender = ret.lender_id === user?.id;
            const beforeImg = ret.before_photos?.[0] || ret.product?.images?.[0];
            const afterImg = ret.after_photos?.[0] || ret.product?.images?.[0];
            return (
              <div
                key={ret.id}
                className="rounded-3xl border border-[#EFE9D5] bg-white p-6 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE9D5] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getStatusBadgeStyle(
                          ret.approval_status
                        )}`}
                      >
                        {formatStatusLabel(ret.approval_status)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#6B6559]">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTime(ret.return_timestamp)}
                      </span>
                    </div>

                    <h3 className="mt-2 text-lg font-extrabold text-[#1C1917]">
                      {ret.product?.title || 'Rental Item'}
                    </h3>
                    <p className="text-xs text-[#6B6559]">
                      Borrower: <strong>{ret.borrower?.full_name}</strong> &bull; Condition:{' '}
                      <strong>{ret.condition_status}</strong>
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1 text-xs font-bold ${getStatusBadgeStyle(
                      ret.deposit?.status || 'held'
                    )}`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Deposit {formatCurrency(ret.deposit?.amount || ret.booking?.security_deposit)}:
                    {' '}{formatStatusLabel(ret.deposit?.status || 'held')}
                  </span>
                </div>

                <div className="mt-5">
                  {compareMode === 'slider' ? (
                    <BeforeAfterComparator beforeSrc={beforeImg} afterSrc={afterImg} />
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#EFE9D5] bg-[#FEFCE8] p-3">
                        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#6B6559]">
                          Before Rental
                        </p>
                        <img
                          src={beforeImg}
                          alt="Before"
                          className="h-44 w-full rounded-xl object-cover"
                        />
                      </div>
                      <div className="rounded-2xl border border-[#FDE68A] bg-[#FEFCE8] p-3">
                        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                          After Return
                        </p>
                        <img
                          src={afterImg}
                          alt="After"
                          className="h-44 w-full rounded-xl object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {ret.borrower_notes && (
                  <p className="mt-4 rounded-2xl bg-[#FEFCE8] p-3.5 text-xs text-[#1C1917]">
                    <strong>Borrower Notes:</strong> {ret.borrower_notes}
                  </p>
                )}

                {ret.lender_notes && (
                  <p className="mt-2 rounded-2xl bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                    <strong>Inspector Notes:</strong> {ret.lender_notes}
                  </p>
                )}

                {ret.approval_status === 'pending' && isItemLender && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() => handleApprove(ret)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#16A36A] px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve Return &amp; Refund Deposit
                    </button>
                    <button
                      onClick={() => setDisputeTarget(ret)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-5 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                    >
                      <AlertTriangle className="h-4 w-4" />
                      Reject &amp; Report Dispute
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {disputeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-md">
          <form
            onSubmit={handleDisputeSubmit}
            className="relative w-full max-w-md rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-float"
          >
            <button
              type="button"
              onClick={() => setDisputeTarget(null)}
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#FEFCE8] text-[#6B6559] hover:text-[#1C1917]"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-extrabold text-[#1C1917]">Report Condition Dispute</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">Reason</label>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#EAB308]"
                >
                  <option value="Item returned damaged or missing parts">
                    Item returned damaged or missing parts
                  </option>
                  <option value="Late return beyond agreed deadline">
                    Late return beyond agreed deadline
                  </option>
                  <option value="Item requires deep cleaning or repair">
                    Item requires deep cleaning or repair
                  </option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">Details</label>
                <textarea
                  rows={3}
                  required
                  value={disputeDescription}
                  onChange={(e) => setDisputeDescription(e.target.value)}
                  placeholder="Describe the condition discrepancy..."
                  className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#EAB308]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                Submit Dispute &amp; Hold Deposit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
