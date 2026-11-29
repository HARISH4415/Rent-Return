import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  BarChart3,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Download,
  Package,
  RotateCcw,
  Settings,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { listAllProfiles, updateUserProfile } from '../services/authService';
import {
  approveReturn,
  fetchBookings,
  fetchDisputes,
  fetchReturns,
  resolveDispute,
  updateBookingStatus,
} from '../services/bookingService';
import { fetchAllPayments } from '../services/paymentService';
import { deleteProduct, fetchProducts, updateProduct } from '../services/productService';
import { formatCurrency, formatDate, formatStatusLabel } from '../utils/formatters';

const ANALYTICS_SERIES = [
  { month: 'Jun', bookings: 24, revenue: 1840 },
  { month: 'Jul', bookings: 31, revenue: 2490 },
  { month: 'Aug', bookings: 39, revenue: 3120 },
  { month: 'Sep', bookings: 45, revenue: 3780 },
  { month: 'Oct', bookings: 52, revenue: 4390 },
  { month: 'Nov', bookings: 64, revenue: 5410 },
];

const ADMIN_TABS = [
  { id: 'overview', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'listings', label: 'Listings', icon: Package },
  { id: 'bookings', label: 'Bookings', icon: BookOpen },
  { id: 'returns', label: 'Returns', icon: RotateCcw },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'disputes', label: 'Disputes', icon: AlertOctagon },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [returns, setReturns] = useState([]);
  const [payments, setPayments] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [platformFeePct, setPlatformFeePct] = useState(8);
  const [autoReleaseHours, setAutoReleaseHours] = useState(24);

  const loadAll = async () => {
    const [u, p, b, r, pay, disp] = await Promise.all([
      listAllProfiles(),
      fetchProducts({ includeAllStatuses: true }),
      fetchBookings({ all: true }),
      fetchReturns({ all: true }),
      fetchAllPayments(),
      fetchDisputes(),
    ]);
    setUsers(u);
    setProducts(p);
    setBookings(b);
    setReturns(r);
    setPayments(pay);
    setDisputes(disp);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

  const exportCsvReport = () => {
    const rows = [
      ['Booking ID', 'Item', 'Start Date', 'End Date', 'Total Amount', 'Status'],
      ...bookings.map((b) => [
        b.id,
        `"${b.product?.title || ''}"`,
        b.start_date,
        b.end_date,
        b.total_amount,
        b.status,
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rent-and-return-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Marketplace CSV report exported!');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FACC15]">
            Executive Overview
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            Platform Operations &amp; Moderation
          </h1>
        </div>
        <button
          onClick={exportCsvReport}
          className="inline-flex items-center gap-2 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-bold text-[#1C1917] transition hover:bg-[#EAB308]"
        >
          <Download className="h-4 w-4" />
          Export CSV Report
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-white/10 bg-[#18150E] p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Total Users</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-white">{users.length}</p>
          <p className="mt-1 text-xs text-emerald-400">Verified neighborhood accounts</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-[#18150E] p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Total Listings</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-white">{products.length}</p>
          <p className="mt-1 text-xs text-[#FDE047]">
            {products.filter((p) => p.status === 'active').length} active items
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-[#18150E] p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Total Bookings</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-white">{bookings.length}</p>
          <p className="mt-1 text-xs text-amber-300">
            {disputes.filter((d) => d.status === 'open').length} open disputes
          </p>
        </div>
        <div className="rounded-3xl border border-[#FACC15]/35 bg-[#1F1A0F] p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#FDE047]">Gross Volume</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-emerald-400">
            {formatCurrency(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-400">Active + completed bookings</p>
        </div>
      </div>

      {/* Pill Navigation */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-white/10 pb-4">
        {ADMIN_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-[#FACC15] text-[#1C1917]'
                  : 'border border-white/10 bg-[#18150E] text-stone-300 hover:bg-white/10'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-[#18150E] p-6">
            <h2 className="text-base font-extrabold text-white">Monthly Booking Volume</h2>
            <p className="text-xs text-stone-400">Completed &amp; confirmed rentals</p>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ANALYTICS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2E291D" />
                  <XAxis dataKey="month" stroke="#A8A29E" fontSize={12} />
                  <YAxis stroke="#A8A29E" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18150E',
                      borderColor: '#4A412A',
                      borderRadius: '16px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="bookings" fill="#FACC15" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#18150E] p-6">
            <h2 className="text-base font-extrabold text-white">Gross Revenue Growth (INR ₹)</h2>
            <p className="text-xs text-stone-400">Rental fees + platform commission</p>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ANALYTICS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2E291D" />
                  <XAxis dataKey="month" stroke="#A8A29E" fontSize={12} />
                  <YAxis stroke="#A8A29E" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18150E',
                      borderColor: '#4A412A',
                      borderRadius: '16px',
                      color: '#fff',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#16A36A"
                    fill="#16A36A"
                    fillOpacity={0.22}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#18150E] p-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-stone-400">
                <th className="pb-3">User</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">City</th>
                <th className="pb-3">Verification</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3.5">
                    <p className="font-bold text-white">{u.full_name}</p>
                    <p className="text-xs text-stone-400">{u.email}</p>
                  </td>
                  <td className="py-3.5 text-xs capitalize text-[#FDE047]">{u.role}</td>
                  <td className="py-3.5 text-xs text-stone-300">{u.city}</td>
                  <td className="py-3.5 text-xs">
                    {u.identity_verified ? (
                      <span className="text-emerald-400">ID Verified</span>
                    ) : (
                      <span className="text-amber-300">Pending ID</span>
                    )}
                  </td>
                  <td className="py-3.5 text-xs">
                    {u.is_suspended ? (
                      <span className="text-rose-400">Suspended</span>
                    ) : (
                      <span className="text-emerald-400">Active</span>
                    )}
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={async () => {
                        await updateUserProfile(u.id, { is_suspended: !u.is_suspended });
                        toast.success(u.is_suspended ? 'Account reinstated' : 'Account suspended');
                        loadAll();
                      }}
                      className="rounded-full border border-white/15 px-3.5 py-1 text-xs font-bold text-stone-200 hover:bg-white/10"
                    >
                      {u.is_suspended ? 'Reinstate' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'listings' && (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#18150E] p-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-stone-400">
                <th className="pb-3">Listing</th>
                <th className="pb-3">Owner</th>
                <th className="pb-3">Rate</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-3.5 font-bold text-white">{p.title}</td>
                  <td className="py-3.5 text-xs text-stone-300">{p.owner?.full_name}</td>
                  <td className="py-3.5 text-xs font-bold text-emerald-400">
                    {formatCurrency(p.price_per_day)}/d
                  </td>
                  <td className="py-3.5 text-xs text-[#FDE047]">{formatStatusLabel(p.status)}</td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        onClick={async () => {
                          await updateProduct(p.id, {
                            status: p.status === 'active' ? 'inactive' : 'active',
                          });
                          toast.success('Listing visibility updated');
                          loadAll();
                        }}
                        className="rounded-full border border-white/15 px-3 py-1 text-xs font-bold text-stone-200 hover:bg-white/10"
                      >
                        {p.status === 'active' ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        onClick={async () => {
                          await deleteProduct(p.id);
                          toast.success('Listing removed');
                          loadAll();
                        }}
                        className="rounded-full border border-rose-500/30 px-2.5 py-1 text-xs text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#18150E] p-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-stone-400">
                <th className="pb-3">Item</th>
                <th className="pb-3">Participants</th>
                <th className="pb-3">Dates</th>
                <th className="pb-3">Total</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-3.5 font-bold text-white">{b.product?.title}</td>
                  <td className="py-3.5 text-xs text-stone-300">
                    {b.borrower?.full_name} &rarr; {b.lender?.full_name}
                  </td>
                  <td className="py-3.5 text-xs text-stone-400">
                    {formatDate(b.start_date)} – {formatDate(b.end_date)}
                  </td>
                  <td className="py-3.5 text-xs font-extrabold text-emerald-400">
                    {formatCurrency(b.total_amount)}
                  </td>
                  <td className="py-3.5 text-xs text-[#FDE047]">{formatStatusLabel(b.status)}</td>
                  <td className="py-3.5 text-right">
                    {b.status !== 'cancelled' && b.status !== 'completed' && (
                      <button
                        onClick={async () => {
                          await updateBookingStatus(b.id, 'cancelled');
                          toast.success('Booking cancelled by admin');
                          loadAll();
                        }}
                        className="rounded-full border border-rose-500/30 px-3 py-1 text-xs font-bold text-rose-400 hover:bg-rose-500/10"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'returns' && (
        <div className="space-y-4">
          {returns.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#18150E] p-5"
            >
              <div>
                <p className="font-bold text-white">{r.product?.title}</p>
                <p className="text-xs text-stone-400">
                  Borrower: {r.borrower?.full_name} &bull; Condition: {r.condition_status} &bull;
                  Status: {formatStatusLabel(r.approval_status)}
                </p>
              </div>
              {r.approval_status === 'pending' && (
                <button
                  onClick={async () => {
                    await approveReturn(r.id, 'Admin verified & approved return');
                    toast.success('Return approved & deposit refunded');
                    loadAll();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve &amp; Refund
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'payments' && (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#18150E] p-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-stone-400">
                <th className="pb-3">Ref</th>
                <th className="pb-3">Type</th>
                <th className="pb-3">Method</th>
                <th className="pb-3">Fee</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-3.5 font-mono text-xs text-stone-400">{p.transaction_ref}</td>
                  <td className="py-3.5 text-xs font-bold text-white">
                    {formatStatusLabel(p.type)}
                  </td>
                  <td className="py-3.5 text-xs text-stone-300">{p.payment_method}</td>
                  <td className="py-3.5 text-xs text-stone-400">{formatCurrency(p.platform_fee)}</td>
                  <td className="py-3.5 text-xs text-[#FDE047]">{formatStatusLabel(p.status)}</td>
                  <td className="py-3.5 text-right text-xs font-extrabold text-emerald-400">
                    {formatCurrency(p.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'disputes' && (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div
              key={d.id}
              className="rounded-3xl border border-white/10 bg-[#18150E] p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-rose-400" />
                    <span className="font-bold text-white">{d.reason}</span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-[#FDE047]">
                      {formatStatusLabel(d.status)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-stone-300">{d.description}</p>
                  {d.resolution_notes && (
                    <p className="mt-2 text-xs text-emerald-400">
                      Resolution: {d.resolution_notes}
                    </p>
                  )}
                </div>

                {d.status === 'open' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={async () => {
                        await resolveDispute(d.id, {
                          status: 'resolved_refund',
                          resolutionNotes: 'Reviewed evidence; deposit refunded to borrower.',
                          adminId: user.id,
                        });
                        toast.success('Dispute resolved with deposit refund');
                        loadAll();
                      }}
                      className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      Refund Borrower
                    </button>
                    <button
                      onClick={async () => {
                        await resolveDispute(d.id, {
                          status: 'resolved_forfeit',
                          resolutionNotes: 'Confirmed damage; deposit awarded to lender.',
                          adminId: user.id,
                        });
                        toast.success('Dispute resolved: deposit awarded to lender');
                        loadAll();
                      }}
                      className="rounded-full bg-[#FACC15] px-3.5 py-1.5 text-xs font-bold text-[#1C1917] hover:bg-[#EAB308]"
                    >
                      Award Lender
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div className="max-w-xl space-y-4 rounded-3xl border border-white/10 bg-[#18150E] p-7">
          <h2 className="text-base font-extrabold text-white">Marketplace Policy Settings</h2>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-stone-300">
              Borrower Service Fee (%)
            </label>
            <input
              type="number"
              value={platformFeePct}
              onChange={(e) => setPlatformFeePct(e.target.value)}
              className="w-full rounded-2xl border border-white/15 bg-[#12100B] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FACC15]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-stone-300">
              Auto-Release Security Deposit Window (Hours)
            </label>
            <input
              type="number"
              value={autoReleaseHours}
              onChange={(e) => setAutoReleaseHours(e.target.value)}
              className="w-full rounded-2xl border border-white/15 bg-[#12100B] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FACC15]"
            />
          </div>
          <button
            onClick={() => toast.success('Platform policy settings saved!')}
            className="rounded-full bg-[#FACC15] px-6 py-2.5 text-xs font-bold text-[#1C1917] hover:bg-[#EAB308]"
          >
            Save Admin Settings
          </button>
        </div>
      )}
    </div>
  );
}
