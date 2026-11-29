import { useEffect, useState } from 'react';
import * as Icons from 'lucide-react';
import { LayoutGrid, MapPin, Search, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function SearchBar({
  categories = [],
  initialQuery = '',
  initialLocation = '',
  initialCategory = 'all',
  onSearch,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);
  const [category, setCategory] = useState(initialCategory || 'all');
  const navigate = useNavigate();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setLocation(initialLocation);
  }, [initialLocation]);

  useEffect(() => {
    setCategory(initialCategory || 'all');
  }, [initialCategory]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ query, location, category });
      return;
    }
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (location.trim()) params.set('location', location.trim());
    if (category && category !== 'all') params.set('category', category);
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-3xl border border-[#EFE9D5] bg-white p-2 shadow-card transition focus-within:border-[#EAB308] focus-within:shadow-card-hover md:flex-row md:items-center"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-3.5 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-[#CA8A04]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="w-full min-w-0 bg-transparent text-sm font-medium text-[#1C1917] placeholder-[#6B6559] outline-none"
        />
      </div>

      <div className="hidden h-8 w-px bg-[#EFE9D5] md:block" />

      <div className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 md:w-36">
        <MapPin className="h-4 w-4 shrink-0 text-[#CA8A04]" />
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or area"
          className="w-full min-w-0 bg-transparent text-sm font-medium text-[#1C1917] placeholder-[#6B6559] outline-none"
        />
      </div>

      <div className="hidden h-8 w-px bg-[#EFE9D5] md:block" />

      <div className="flex items-center gap-2 rounded-2xl px-3.5 py-2 md:w-48">
        <Tag className="h-4 w-4 shrink-0 text-[#6B6559]" />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="Select category">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent align="start" className="w-60">
            <SelectItem value="all">
              <span className="inline-flex items-center gap-2.5">
                <LayoutGrid className="h-4 w-4 text-[#CA8A04]" />
                All Categories
              </span>
            </SelectItem>
            {categories.map((cat) => {
              const Icon = Icons[cat.icon] || Icons.Package;
              return (
                <SelectItem key={cat.id} value={cat.slug}>
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#CA8A04]" />
                    {cat.name}
                  </span>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <button
        type="submit"
        className="rounded-2xl bg-[#FACC15] px-6 py-3.5 text-sm font-extrabold text-[#1C1917] shadow-sm transition hover:bg-[#EAB308] md:shrink-0"
      >
        Search Gear
      </button>
    </form>
  );
}
