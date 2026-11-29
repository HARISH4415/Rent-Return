import { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CreditCard,
  Plus,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import {
  fetchWalletSummary,
  withdrawFromWallet,
} from '../services/paymentService';
import {
  formatCurrency,
  formatDateTime,
  formatStatusLabel,
  getStatusBadgeStyle,
} from '../utils/formatters';

const WALLET_SPARKLINE = [
  { day: 'W1', amount: 180 },
  { day: 'W2', amount: 310 },
  { day: 'W3', amount: 260 },
  { day: 'W4', amount: 490 },
  { day: 'W5', amount: 648 },
];

export default function Wallet() {
  const { user, activeMode, updateProfile, refreshUser } = useAuth();
  const isLender = activeMode === 'lender';
  const [summary, setSummary] = useState({
    availableBalance: 0,
    totalEarnings: 0,
    pendingEarnings: 0,
    heldDeposits: 0,
    transactions: [],
  });
  const [loading, setLoading] = useState(true);

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawTarget, setWithdrawTarget] = useState('');

  const [addMethodOpen, setAddMethodOpen] = useState(false);
  const [newMethod, setNewMethod] = useState({
    brand: 'Chase Bank Checking',
    last4: '',
    expiry: 'ACH',
    type: 'bank',
  });

  const loadWallet = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await fetchWalletSummary(user.id);
      setSummary(data);
      if (user.payment_methods?.length && !withdrawTarget) {
        const first = user.payment_methods[0];
        setWithdrawTarget(`${first.brand} •••• ${first.last4}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, [user?.id, user?.wallet_balance]);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    try {
      await withdrawFromWallet(
        user.id,
        withdrawAmount,
        withdrawTarget || 'Linked Bank Account'
      );
      toast.success(`Withdrew ${formatCurrency(withdrawAmount)} successfully!`);
      setWithdrawOpen(false);
      setWithdrawAmount('');
      await refreshUser();
      await loadWallet();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddPaymentMethod = async (e) => {
    e.preventDefault();
    if (!newMethod.last4 || newMethod.last4.length < 4) {
      toast.error('Enter the last 4 digits.');
      return;
    }
    const existing = user.payment_methods || [];
    const created = {
      id: `pm-${Date.now()}`,
      brand: newMethod.brand,
      last4: newMethod.last4.slice(-4),
      expiry: newMethod.type === 'bank' ? 'ACH' : newMethod.expiry || '12/28',
      type: newMethod.type,
      isDefault: existing.length === 0,
    };
    await updateProfile({ payment_methods: [...existing, created] });
    toast.success('Payment method added!');
    setAddMethodOpen(false);
    setNewMethod({ brand: 'Chase Bank Checking', last4: '', expiry: 'ACH', type: 'bank' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B45309]">
            {isLender ? 'Lender Treasury & Payouts' : 'Borrower Payments & Escrow'}
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1C1917]">
            {isLender ? 'Wallet & Earnings' : 'Payments & Security Deposits'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setAddMethodOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9D5] bg-white px-4 py-2.5 text-xs font-bold text-[#1C1917] hover:border-[#EAB308] hover:bg-[#FEFCE8]"
          >
            <Plus className="h-4 w-4" />
            Add Method
          </button>
          {isLender && (
            <button
              onClick={() => {
                setWithdrawAmount(String(summary.availableBalance || ''));
                setWithdrawOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-bold text-[#1C1917] shadow-sm hover:bg-[#EAB308]"
            >
              <Banknote className="h-4 w-4" />
              Withdraw Balance
            </button>
          )}
        </div>
      </div>

      {/* Hero Wallet Card + Sparkline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-[#FACC15]/40 bg-[#1C1917] p-7 text-white shadow-card-hover lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FDE047]">
              <WalletIcon className="h-3.5 w-3.5" />
              {isLender ? 'Available Payout Balance' : 'Held Security Deposits'}
            </span>
            <span className="font-mono text-xs text-stone-400">INR ₹ • ESCROW</span>
          </div>
          <div className="my-6">
            <p className="text-4xl font-extrabold tabular-nums">
              {formatCurrency(isLender ? summary.availableBalance : summary.heldDeposits)}
            </p>
            <p className="mt-1 text-xs text-stone-300">
              {isLender
                ? 'Ready for instant bank or UPI payout'
                : 'Refundable automatically once returns are approved'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
            {isLender ? (
              <>
                <div>
                  <p className="text-stone-400">Total Earned</p>
                  <p className="mt-0.5 font-extrabold tabular-nums text-emerald-400">
                    {formatCurrency(summary.totalEarnings)}
                  </p>
                </div>
                <div>
                  <p className="text-stone-400">Pending Clearance</p>
                  <p className="mt-0.5 font-extrabold tabular-nums text-[#FACC15]">
                    {formatCurrency(summary.pendingEarnings)}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-stone-400">Deposits Held</p>
                  <p className="mt-0.5 font-extrabold tabular-nums text-[#FACC15]">
                    {formatCurrency(summary.heldDeposits)}
                  </p>
                </div>
                <div>
                  <p className="text-stone-400">Wallet Credit</p>
                  <p className="mt-0.5 font-extrabold tabular-nums text-emerald-400">
                    {formatCurrency(summary.availableBalance)}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-[#EFE9D5] bg-white p-6 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#1C1917]">Payout Velocity</h2>
              <p className="text-xs text-[#6B6559]">Weekly lender earnings trend</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#16A36A]">
              <ArrowUpRight className="h-3.5 w-3.5" /> +24% vs last month
            </span>
          </div>
          <div className="mt-4 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WALLET_SPARKLINE}>
                <XAxis dataKey="day" stroke="#6B6559" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#EAB308"
                  strokeWidth={2.5}
                  fill="#FACC15"
                  fillOpacity={0.22}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Linked Payment Methods */}
      <div className="rounded-3xl border border-[#EFE9D5] bg-white p-6 shadow-card">
        <h2 className="text-base font-extrabold text-[#1C1917]">Saved Payment &amp; Payout Methods</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(user?.payment_methods || []).length === 0 ? (
            <p className="text-sm text-[#6B6559]">No payment methods saved yet.</p>
          ) : (
            user.payment_methods.map((pm) => (
              <div
                key={pm.id}
                className="flex items-center justify-between rounded-2xl border border-[#EFE9D5] bg-[#FEFCE8] p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#CA8A04] shadow-sm">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#1C1917]">
                      {pm.brand} &bull;&bull;&bull;&bull; {pm.last4}
                    </p>
                    <p className="text-xs text-[#6B6559]">
                      {pm.type === 'bank' ? 'ACH Bank Account' : `Expires ${pm.expiry}`}
                    </p>
                  </div>
                </div>
                {pm.isDefault && (
                  <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-[#854D0E]">
                    Default
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="rounded-3xl border border-[#EFE9D5] bg-white p-6 shadow-card">
        <h2 className="text-base font-extrabold text-[#1C1917]">Transaction Ledger</h2>
        <div className="mt-4 overflow-x-auto">
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-[#FEFCE8]" />
          ) : summary.transactions.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#6B6559]">No transactions recorded yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFE9D5] text-xs uppercase text-[#6B6559]">
                  <th className="pb-3 font-bold">Reference</th>
                  <th className="pb-3 font-bold">Type</th>
                  <th className="pb-3 font-bold">Method</th>
                  <th className="pb-3 font-bold">Date</th>
                  <th className="pb-3 font-bold">Status</th>
                  <th className="pb-3 text-right font-bold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9D5]">
                {summary.transactions
                  .filter((txn) =>
                    isLender
                      ? ['lender_payout', 'withdrawal'].includes(txn.type)
                      : ['rental_payment', 'deposit_refund'].includes(txn.type)
                  )
                  .map((txn) => {
                  const isCredit =
                    (txn.type === 'lender_payout' && txn.recipient_id === user?.id) ||
                    txn.type === 'deposit_refund';
                  return (
                    <tr key={txn.id} className="hover:bg-[#FEFCE8]/60">
                      <td className="py-3.5 font-mono text-xs text-[#6B6559]">
                        {txn.transaction_ref}
                      </td>
                      <td className="py-3.5 font-bold text-[#1C1917]">
                        <span className="inline-flex items-center gap-1.5">
                          {isCredit ? (
                            <ArrowDownLeft className="h-3.5 w-3.5 text-[#16A36A]" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#B45309]" />
                          )}
                          {formatStatusLabel(txn.type)}
                        </span>
                      </td>
                      <td className="py-3.5 text-xs text-[#6B6559]">{txn.payment_method}</td>
                      <td className="py-3.5 text-xs text-[#6B6559]">
                        {formatDateTime(txn.created_at)}
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getStatusBadgeStyle(
                            txn.status
                          )}`}
                        >
                          {formatStatusLabel(txn.status)}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 text-right font-extrabold tabular-nums ${
                          isCredit ? 'text-[#16A36A]' : 'text-[#1C1917]'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {formatCurrency(txn.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Withdraw Modal */}
      {withdrawOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-md">
          <form
            onSubmit={handleWithdraw}
            className="relative w-full max-w-md rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-float"
          >
            <button
              type="button"
              onClick={() => setWithdrawOpen(false)}
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#FEFCE8] text-[#6B6559] hover:text-[#1C1917]"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-extrabold text-[#1C1917]">Withdraw Funds</h3>
            <p className="mt-1 text-xs text-[#6B6559]">
              Available: {formatCurrency(summary.availableBalance)}
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">Amount (INR ₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max={summary.availableBalance}
                  required
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full rounded-2xl border border-[#EFE9D5] px-4 py-2.5 text-sm font-extrabold outline-none focus:border-[#EAB308]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">Destination</label>
                <input
                  type="text"
                  value={withdrawTarget}
                  onChange={(e) => setWithdrawTarget(e.target.value)}
                  placeholder="Chase Checking •••• 8819"
                  className="w-full rounded-2xl border border-[#EFE9D5] px-4 py-2.5 text-sm outline-none focus:border-[#EAB308]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-[#FACC15] py-3 text-sm font-bold text-[#1C1917] hover:bg-[#EAB308]"
              >
                Confirm Withdrawal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Payment Method Modal */}
      {addMethodOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-md">
          <form
            onSubmit={handleAddPaymentMethod}
            className="relative w-full max-w-md rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-float"
          >
            <button
              type="button"
              onClick={() => setAddMethodOpen(false)}
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#FEFCE8] text-[#6B6559] hover:text-[#1C1917]"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-extrabold text-[#1C1917]">Add Payment / Payout Method</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">Type</label>
                <select
                  value={newMethod.type}
                  onChange={(e) =>
                    setNewMethod({
                      ...newMethod,
                      type: e.target.value,
                      brand: e.target.value === 'bank' ? 'Chase Checking' : 'Visa',
                    })
                  }
                  className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#EAB308]"
                >
                  <option value="bank">Bank Account (ACH)</option>
                  <option value="card">Debit / Credit Card</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">
                  Institution / Card Brand
                </label>
                <input
                  type="text"
                  required
                  value={newMethod.brand}
                  onChange={(e) => setNewMethod({ ...newMethod, brand: e.target.value })}
                  className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#EAB308]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#1C1917]">Last 4</label>
                  <input
                    type="text"
                    maxLength={4}
                    required
                    value={newMethod.last4}
                    onChange={(e) => setNewMethod({ ...newMethod, last4: e.target.value })}
                    placeholder="4821"
                    className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#EAB308]"
                  />
                </div>
                {newMethod.type === 'card' && (
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#1C1917]">Expiry</label>
                    <input
                      type="text"
                      value={newMethod.expiry}
                      onChange={(e) => setNewMethod({ ...newMethod, expiry: e.target.value })}
                      placeholder="11/28"
                      className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#EAB308]"
                    />
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-[#FACC15] py-3 text-sm font-bold text-[#1C1917] hover:bg-[#EAB308]"
              >
                Save Payment Method
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
