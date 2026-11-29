import * as Icons from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CategoryCard({ category, itemCount }) {
  const IconComponent = Icons[category.icon] || Icons.Package;

  return (
    <Link
      to={`/explore?category=${category.slug}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[#EAB308] hover:shadow-card-hover"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF9C3] text-[#A16207] transition-colors duration-200 group-hover:bg-[#FACC15] group-hover:text-[#1C1917]">
          <IconComponent className="h-5 w-5" />
        </div>
        {itemCount != null && (
          <span className="rounded-full bg-[#FEFCE8] px-2.5 py-1 text-[11px] font-bold text-[#A16207]">
            {itemCount} items
          </span>
        )}
      </div>

      <div className="mt-5">
        <h3 className="flex items-center justify-between text-base font-extrabold text-[#1C1917] group-hover:text-[#B45309]">
          {category.name}
          <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6B6559]">
          {category.description}
        </p>
      </div>
    </Link>
  );
}
