import { useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getRentalRecommendations } from '../services/aiService';
import { formatCurrency } from '../utils/formatters';

const PRESET_PROMPTS = [
  'Weekend camping trip with portable power',
  'Filming a wedding or real estate video',
  'Home renovation shelves & carpentry',
  'Hosting a backyard movie night party',
];

export default function GeminiAssistantModal({ open, onClose, products = [] }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (!open) return null;

  const runSearch = async (text) => {
    const q = text ?? query;
    setQuery(q);
    setLoading(true);
    try {
      const res = await getRentalRecommendations(q, products);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-float">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#FEFCE8] text-[#6B6559] hover:text-[#1C1917]"
          aria-label="Close AI Assistant"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FACC15] text-[#1C1917]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-[#1C1917]">AI Gear Concierge</h3>
            <p className="text-xs text-[#6B6559]">
              Tell us what you are building, filming, or celebrating — we will match nearby gear.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch();
          }}
          className="mt-5 flex gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., I need to shoot a 4K outdoor reel and light a backyard dinner..."
            className="flex-1 rounded-2xl border border-[#EFE9D5] px-4 py-3 text-sm outline-none focus:border-[#EAB308]"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-[#FACC15] px-5 py-3 text-sm font-extrabold text-[#1C1917] transition hover:bg-[#EAB308] disabled:opacity-60"
          >
            {loading ? 'Matching...' : 'Find Gear'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          {PRESET_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => runSearch(p)}
              className="rounded-full border border-[#EFE9D5] bg-[#FEFCE8] px-3 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#EAB308] hover:bg-[#FEF9C3]"
            >
              {p}
            </button>
          ))}
        </div>

        {result && (
          <div className="mt-6 space-y-3 border-t border-[#EFE9D5] pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
              {result.summary}
            </p>
            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {result.recommendations.map(({ product, reason }) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  onClick={onClose}
                  className="flex items-center gap-4 rounded-2xl border border-[#EFE9D5] p-3 transition hover:border-[#EAB308] hover:bg-[#FEFCE8]"
                >
                  <img
                    src={product.images?.[0]}
                    alt={product.title}
                    className="h-16 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-[#1C1917]">
                      {product.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B6559]">{reason}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold tabular-nums text-[#B45309]">
                      {formatCurrency(product.price_per_day)}/d
                    </p>
                    <ArrowRight className="ml-auto mt-1 h-4 w-4 text-[#6B6559]" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
