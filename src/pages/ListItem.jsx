import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  createProduct,
  fetchCategories,
  fetchProductById,
  updateProduct,
} from '../services/productService';
import { uploadMarketplaceImage } from '../services/supabase';
import { formatCurrency } from '../utils/formatters';

const STEPS = [
  'Details',
  'Photos',
  'Pricing',
  'Availability',
  'Publish',
];

const SAMPLE_PRESETS = [
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80',
];

export default function ListItem() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category_id: '',
    description: '',
    condition: 'Like New',
    images: [],
    price_per_day: 950,
    security_deposit: 3000,
    location: user?.city || 'Austin, TX',
    status: 'active',
    unavailable_dates: [],
  });
  const [blockDateInput, setBlockDateInput] = useState('');

  useEffect(() => {
    fetchCategories().then((cats) => {
      setCategories(cats);
      if (cats.length && !form.category_id) {
        setForm((prev) => ({ ...prev, category_id: cats[0].id }));
      }
    });
  }, []);

  useEffect(() => {
    if (!editId) return;
    fetchProductById(editId).then((prod) => {
      if (!prod) return;
      setForm({
        title: prod.title,
        category_id: prod.category_id,
        description: prod.description,
        condition: prod.condition,
        images: prod.images || [],
        price_per_day: prod.price_per_day,
        security_deposit: prod.security_deposit,
        location: prod.location,
        status: prod.status,
        unavailable_dates: prod.unavailable_dates || [],
      });
    });
  }, [editId]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all(
        files.map((file) => uploadMarketplaceImage(file, user?.id))
      );
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      toast.success(`${urls.length} photo(s) uploaded`);
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const addBlockedDate = () => {
    if (!blockDateInput || form.unavailable_dates.includes(blockDateInput)) return;
    setForm((prev) => ({
      ...prev,
      unavailable_dates: [...prev.unavailable_dates, blockDateInput].sort(),
    }));
    setBlockDateInput('');
  };

  const validateStep = () => {
    if (step === 1 && (!form.title.trim() || !form.description.trim() || !form.category_id)) {
      toast.error('Please enter product title, category, and description.');
      return false;
    }
    if (step === 2 && form.images.length === 0) {
      toast.error('Please upload at least 1 photo or pick a sample.');
      return false;
    }
    if (step === 3 && Number(form.price_per_day) <= 0) {
      toast.error('Daily rental price must be greater than ₹0.');
      return false;
    }
    if (step === 4 && !form.location.trim()) {
      toast.error('Please enter a pickup location.');
      return false;
    }
    return true;
  };

  const handlePublish = async () => {
    setSubmitting(true);
    try {
      const payload = {
        owner_id: user.id,
        category_id: form.category_id,
        title: form.title.trim(),
        description: form.description.trim(),
        condition: form.condition,
        price_per_day: Number(form.price_per_day),
        security_deposit: Number(form.security_deposit || 0),
        location: form.location.trim(),
        latitude: user.latitude || 30.2672,
        longitude: user.longitude || -97.7431,
        images: form.images,
        status: form.status,
        unavailable_dates: form.unavailable_dates,
      };

      if (editId) {
        await updateProduct(editId, payload);
        toast.success('Listing updated!');
      } else {
        await createProduct(payload);
        toast.success('Listing published!');
      }
      navigate('/my-listings');
    } catch (err) {
      toast.error(err.message || 'Could not save listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === form.category_id);

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#CA8A04]">
            Lender Studio
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#1C1917]">
            {editId ? 'Edit Listing' : 'List an Item & Earn'}
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#FEF9C3] px-4 py-1.5 text-xs font-bold text-[#A16207]">
          <Sparkles className="h-3.5 w-3.5" />
          Step {step} of 5 &bull; Live Card Preview
        </div>
      </div>

      {/* Progress Pills */}
      <div className="mb-8 grid grid-cols-5 gap-2">
        {STEPS.map((label, idx) => {
          const num = idx + 1;
          const isCurrent = step === num;
          const isDone = step > num;
          return (
            <button
              key={label}
              type="button"
              onClick={() => num < step && setStep(num)}
              className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition ${
                isCurrent
                  ? 'border-[#EAB308] bg-[#FACC15] text-[#1C1917] shadow-sm'
                  : isDone
                  ? 'border-emerald-200 bg-emerald-50 text-[#16A36A]'
                  : 'border-[#EFE9D5] bg-white text-[#6B6559]'
              }`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/70 text-xs font-extrabold text-[#1C1917]">
                {isDone ? '✓' : num}
              </span>
              <span className="hidden text-xs font-bold sm:inline">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Wizard Form */}
        <div className="lg:col-span-8">
          <div className="rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-card sm:p-8">
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="text-xl font-extrabold text-[#1C1917]">1. Product Details</h2>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                    Product Title
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Canon EOS R6 Mark II + RF 24-105mm Lens"
                    className="w-full rounded-2xl border border-[#EFE9D5] px-4 py-3 text-sm outline-none focus:border-[#EAB308]"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">Category</label>
                    <select
                      value={form.category_id}
                      onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                      className="w-full rounded-2xl border border-[#EFE9D5] bg-white px-4 py-3 text-sm font-medium outline-none focus:border-[#EAB308]"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">Condition</label>
                    <select
                      value={form.condition}
                      onChange={(e) => setForm({ ...form, condition: e.target.value })}
                      className="w-full rounded-2xl border border-[#EFE9D5] bg-white px-4 py-3 text-sm font-medium outline-none focus:border-[#EAB308]"
                    >
                      <option value="Like New">Like New</option>
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                    Description &amp; Accessories
                  </label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Mention included batteries, carrying case, memory cards, or usage notes..."
                    className="w-full rounded-2xl border border-[#EFE9D5] px-4 py-3 text-sm outline-none focus:border-[#EAB308]"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-xl font-extrabold text-[#1C1917]">2. Upload Photos</h2>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#EAB308] bg-[#FEFCE8] p-10 text-center transition hover:bg-[#FEF9C3]/60">
                  <Upload className="h-9 w-9 text-[#CA8A04]" />
                  <p className="mt-3 text-sm font-extrabold text-[#1C1917]">
                    {uploading ? 'Uploading...' : 'Drop images here or click to browse'}
                  </p>
                  <p className="mt-1 text-xs text-[#6B6559]">Clear daylight photos convert 3x better</p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  {SAMPLE_PRESETS.map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          images: prev.images.includes(url) ? prev.images : [...prev.images, url],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9D5] bg-[#FEFCE8] px-3.5 py-1.5 text-xs font-bold text-[#A16207] hover:bg-[#FEF9C3]"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      Add Sample #{idx + 1}
                    </button>
                  ))}
                </div>

                {form.images.length > 0 && (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {form.images.map((img, idx) => (
                      <div key={idx} className="relative overflow-hidden rounded-2xl border border-[#EFE9D5]">
                        <img src={img} alt="" className="h-32 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-rose-600 shadow-sm hover:bg-rose-600 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="text-xl font-extrabold text-[#1C1917]">3. Set Rental Pricing</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                      Daily Price (INR ₹)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={form.price_per_day}
                      onChange={(e) => setForm({ ...form, price_per_day: e.target.value })}
                      className="w-full rounded-2xl border border-[#EFE9D5] px-4 py-3 text-base font-extrabold outline-none focus:border-[#EAB308]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                      Refundable Security Deposit (INR ₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.security_deposit}
                      onChange={(e) => setForm({ ...form, security_deposit: e.target.value })}
                      className="w-full rounded-2xl border border-[#EFE9D5] px-4 py-3 text-base font-extrabold outline-none focus:border-[#EAB308]"
                    />
                  </div>
                </div>
                <div className="rounded-2xl border border-[#FDE047] bg-[#FEF9C3] p-5 text-[#1C1917]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#A16207]">
                    Projected Monthly Income
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#16A36A]">
                    {formatCurrency(Number(form.price_per_day || 0) * 8 * 0.95)} / month
                  </p>
                  <p className="mt-1 text-xs text-[#6B6559]">
                    Based on 8 rental days per month after 5% lender payout fee.
                  </p>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <h2 className="text-xl font-extrabold text-[#1C1917]">
                  4. Availability &amp; Pickup Location
                </h2>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                    Pickup Neighborhood / City
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-3.5 h-4 w-4 text-[#CA8A04]" />
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="w-full rounded-2xl border border-[#EFE9D5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#EAB308]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                    Listing Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-2xl border border-[#EFE9D5] bg-white px-4 py-3 text-sm font-medium outline-none focus:border-[#EAB308]"
                  >
                    <option value="active">Active (Visible to borrowers)</option>
                    <option value="inactive">Inactive (Draft mode)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                    Block Unavailable Dates
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={blockDateInput}
                      onChange={(e) => setBlockDateInput(e.target.value)}
                      className="rounded-2xl border border-[#EFE9D5] px-3.5 py-2 text-sm outline-none focus:border-[#EAB308]"
                    />
                    <button
                      type="button"
                      onClick={addBlockedDate}
                      className="rounded-2xl border border-[#EAB308] bg-[#FEF9C3] px-4 py-2 text-xs font-bold text-[#1C1917] hover:bg-[#FACC15]"
                    >
                      Block Date
                    </button>
                  </div>
                  {form.unavailable_dates.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {form.unavailable_dates.map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-bold text-[#A16207]"
                        >
                          {d}
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                unavailable_dates: prev.unavailable_dates.filter((x) => x !== d),
                              }))
                            }
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#16A36A]">
                  <CheckCircle2 className="h-5 w-5" />
                  <h2 className="text-xl font-extrabold text-[#1C1917]">5. Review &amp; Publish</h2>
                </div>
                <p className="text-sm text-[#6B6559]">
                  Your listing preview on the right shows exactly how borrowers will see your item. Click publish when ready!
                </p>
                <div className="rounded-2xl bg-[#FEFCE8] p-4 text-sm text-[#1C1917]">
                  <p className="font-bold">{form.title}</p>
                  <p className="mt-1 text-xs text-[#6B6559]">{form.description}</p>
                </div>
              </div>
            )}

            {/* Wizard Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-[#EFE9D5] pt-5">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-[#EFE9D5] px-5 py-2.5 text-sm font-bold text-[#1C1917] hover:bg-[#FEFCE8] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>
              {step < 5 ? (
                <button
                  type="button"
                  onClick={() => validateStep() && setStep((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FACC15] px-6 py-2.5 text-sm font-extrabold text-[#1C1917] hover:bg-[#EAB308]"
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePublish}
                  className="rounded-2xl bg-[#16A36A] px-7 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {submitting ? 'Publishing...' : editId ? 'Save Changes' : 'Publish Listing'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live Marketplace Card Preview */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#6B6559]">
              Live Borrower Card Preview
            </p>
            <div className="overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white shadow-card">
              <div className="relative aspect-[4/3] bg-[#FEFCE8]">
                <img
                  src={form.images[0] || SAMPLE_PRESETS[0]}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1C1917]">
                  {form.condition}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-[#A16207]">
                    {selectedCategory?.name || 'Category'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#1C1917]">
                    <Star className="h-3.5 w-3.5 fill-[#EAB308] text-[#EAB308]" /> 5.0
                  </span>
                </div>
                <p className="mt-2.5 line-clamp-2 text-base font-extrabold text-[#1C1917]">
                  {form.title || 'Your item title appears here'}
                </p>
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#6B6559]">
                  <MapPin className="h-3.5 w-3.5 text-[#CA8A04]" />
                  {form.location || 'Austin, TX'}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#EFE9D5] pt-3.5">
                  <div>
                    <span className="text-xl font-extrabold tabular-nums text-[#1C1917]">
                      {formatCurrency(form.price_per_day || 0)}
                    </span>
                    <span className="text-xs text-[#6B6559]"> / day</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A36A]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {formatCurrency(form.security_deposit || 0)} deposit
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
