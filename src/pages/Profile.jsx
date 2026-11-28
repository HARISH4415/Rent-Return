import { useEffect, useState } from 'react';
import {
  Bell,
  Camera,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { fetchMessagesForUser, sendMessage } from '../services/bookingService';
import { resetLocalDb, uploadMarketplaceImage } from '../services/supabase';
import { formatDateTime } from '../utils/formatters';

const PROFILE_TABS = [
  { id: 'info', label: 'Personal Info', icon: User },
  { id: 'trust', label: 'Trust & ID', icon: ShieldCheck },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'messages', label: 'Inbox', icon: MessageSquare },
];

export default function Profile() {
  const { user, updateProfile, refreshUser } = useAuth();
  const [tab, setTab] = useState('info');
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    city: '',
    bio: '',
    avatar_url: '',
  });
  const [newAddr, setNewAddr] = useState({ label: '', address: '' });
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      full_name: user.full_name || '',
      phone: user.phone || '',
      city: user.city || '',
      bio: user.bio || '',
      avatar_url: user.avatar_url || '',
    });
    fetchMessagesForUser(user.id).then(setMessages);
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadMarketplaceImage(file, user.id);
      setForm((p) => ({ ...p, avatar_url: url }));
      await updateProfile({ avatar_url: url });
      toast.success('Profile photo updated!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleVerify = async (field, label) => {
    await updateProfile({ [field]: true });
    toast.success(`${label} verified!`);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddr.label.trim() || !newAddr.address.trim()) return;
    const updated = [
      ...(user.saved_addresses || []),
      {
        id: `addr-${Date.now()}`,
        label: newAddr.label.trim(),
        address: newAddr.address.trim(),
        isDefault: (user.saved_addresses || []).length === 0,
      },
    ];
    await updateProfile({ saved_addresses: updated });
    setNewAddr({ label: '', address: '' });
    toast.success('Address saved!');
  };

  const handleRemoveAddress = async (id) => {
    const updated = (user.saved_addresses || []).filter((a) => a.id !== id);
    await updateProfile({ saved_addresses: updated });
    toast.success('Address removed');
  };

  const toggleNotifPref = async (key) => {
    const current = user.notification_prefs || {};
    await updateProfile({
      notification_prefs: { ...current, [key]: !current[key] },
    });
    toast.success('Notification preference saved');
  };

  const handleReplyLast = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || messages.length === 0) return;
    const latest = messages[messages.length - 1];
    const targetUser =
      latest.sender_id === user.id ? latest.recipient_id : latest.sender_id;
    await sendMessage({
      senderId: user.id,
      recipientId: targetUser,
      productId: latest.product_id,
      body: replyText,
    });
    setReplyText('');
    const updated = await fetchMessagesForUser(user.id);
    setMessages(updated);
    toast.success('Reply sent!');
  };

  if (!user) return null;

  const verifiedCount = [
    user.email_verified,
    user.phone_verified,
    user.identity_verified,
  ].filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EAE6F2] bg-white p-6 shadow-card sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={
                form.avatar_url ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=5420A8&color=fff`
              }
              alt={user.full_name}
              className="h-20 w-20 rounded-3xl object-cover ring-4 ring-[#EFE9FA]"
            />
            <label className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#EAE6F2] bg-white text-[#5420A8] shadow-sm hover:bg-[#EFE9FA]">
              <Camera className="h-4 w-4" />
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#19152B]">{user.full_name}</h1>
            <p className="text-sm text-[#77738A]">{user.email}</p>
            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#EFE9FA] px-3 py-1 text-xs font-bold text-[#5420A8]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {verifiedCount}/3 Trust Verifications Complete
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            resetLocalDb();
            await refreshUser();
            toast.success('Marketplace data reset to defaults.');
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#EAE6F2] px-4 py-2 text-xs font-bold text-[#77738A] hover:text-[#19152B]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reset Sample Data
        </button>
      </div>

      {/* Section Pill Navigation */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {PROFILE_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-[#5420A8] text-white shadow-sm'
                  : 'border border-[#EAE6F2] bg-white text-[#77738A] hover:text-[#19152B]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'info' && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-3xl border border-[#EAE6F2] bg-white p-7 shadow-card"
        >
          <h2 className="text-lg font-extrabold text-[#19152B]">Personal Information</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#19152B]">Full Name</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm outline-none focus:border-[#5420A8]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#19152B]">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm outline-none focus:border-[#5420A8]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#19152B]">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm outline-none focus:border-[#5420A8]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#19152B]">Email</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full rounded-2xl border border-[#EAE6F2] bg-[#F8F7FC] px-4 py-2.5 text-sm text-[#77738A]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#19152B]">Bio</label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm outline-none focus:border-[#5420A8]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-5 rounded-full bg-[#5420A8] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#43188A]"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {tab === 'trust' && (
        <div className="rounded-3xl border border-[#EAE6F2] bg-white p-7 shadow-card">
          <h2 className="text-lg font-extrabold text-[#19152B]">Identity &amp; Trust Badges</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              { key: 'email_verified', label: 'Email Verification', value: user.email_verified },
              { key: 'phone_verified', label: 'Phone Verification', value: user.phone_verified },
              { key: 'identity_verified', label: 'Government ID', value: user.identity_verified },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-2xl border border-[#EAE6F2] bg-[#F8F7FC] p-4"
              >
                <div>
                  <p className="text-xs font-extrabold text-[#19152B]">{item.label}</p>
                  <p className={`mt-1 text-xs font-bold ${item.value ? 'text-[#16A36A]' : 'text-[#F2A93B]'}`}>
                    {item.value ? 'Verified' : 'Pending'}
                  </p>
                </div>
                {item.value ? (
                  <CheckCircle2 className="h-5 w-5 text-[#16A36A]" />
                ) : (
                  <button
                    type="button"
                    onClick={() => handleVerify(item.key, item.label)}
                    className="rounded-full bg-[#5420A8] px-3 py-1 text-xs font-bold text-white"
                  >
                    Verify
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'addresses' && (
        <div className="rounded-3xl border border-[#EAE6F2] bg-white p-7 shadow-card">
          <h2 className="text-lg font-extrabold text-[#19152B]">Saved Pickup Addresses</h2>
          <div className="mt-4 space-y-2.5">
            {(user.saved_addresses || []).map((addr) => (
              <div
                key={addr.id}
                className="flex items-center justify-between rounded-2xl border border-[#EAE6F2] bg-[#F8F7FC] px-4 py-3"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#19152B]">{addr.label}</p>
                  <p className="text-xs text-[#77738A]">{addr.address}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveAddress(addr.id)}
                  className="rounded-full p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddAddress} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              placeholder="Label (e.g., Home)"
              value={newAddr.label}
              onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
              className="rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm outline-none focus:border-[#5420A8] sm:w-40"
            />
            <input
              type="text"
              placeholder="Street address, City, Zip"
              value={newAddr.address}
              onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })}
              className="flex-1 rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm outline-none focus:border-[#5420A8]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-full bg-[#5420A8] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#43188A]"
            >
              <Plus className="h-4 w-4" />
              Add Address
            </button>
          </form>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="rounded-3xl border border-[#EAE6F2] bg-white p-7 shadow-card">
          <h2 className="text-lg font-extrabold text-[#19152B]">Notification Preferences</h2>
          <div className="mt-4 space-y-3">
            {[
              { key: 'bookingUpdates', label: 'Booking requests, approvals & return reminders' },
              { key: 'messages', label: 'Direct messages from borrowers and lenders' },
              { key: 'promotions', label: 'Community highlights and gear recommendations' },
            ].map((pref) => (
              <label
                key={pref.key}
                className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#EAE6F2] px-4 py-3.5"
              >
                <span className="text-sm font-semibold text-[#19152B]">{pref.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(user.notification_prefs?.[pref.key])}
                  onChange={() => toggleNotifPref(pref.key)}
                  className="h-4 w-4 accent-[#5420A8]"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div className="rounded-3xl border border-[#EAE6F2] bg-white p-7 shadow-card">
          <h2 className="text-lg font-extrabold text-[#19152B]">
            Messages Inbox ({messages.length})
          </h2>
          <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto">
            {messages.length === 0 ? (
              <p className="text-sm text-[#77738A]">No messages yet.</p>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-[#EAE6F2] bg-[#F8F7FC] p-3.5 text-sm"
                >
                  <div className="flex items-center justify-between text-xs text-[#77738A]">
                    <span className="font-extrabold text-[#19152B]">
                      {m.sender_id === user.id ? 'You' : m.sender?.full_name || 'Member'}
                    </span>
                    <span>{formatDateTime(m.created_at)}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#19152B]">{m.body}</p>
                </div>
              ))
            )}
          </div>
          {messages.length > 0 && (
            <form onSubmit={handleReplyLast} className="mt-4 flex gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply to latest conversation..."
                className="flex-1 rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm outline-none focus:border-[#5420A8]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#5420A8] px-5 py-2.5 text-xs font-bold text-white"
              >
                Send
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
