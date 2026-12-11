import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

export const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, hasPrevPage, hasNextPage, total } = pagination;

  return (
    <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-sand-beige/60 pt-6 sm:flex-row">
      <p className="text-xs uppercase tracking-refined text-charcoal/65">
        Page {page} of {totalPages} &bull; {total} total
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-sm border border-sand-beige bg-pure-white px-3.5 py-2 text-xs uppercase tracking-refined text-dark-brown transition hover:border-warm-brown hover:bg-ivory-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <button
          type="button"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-sm border border-sand-beige bg-pure-white px-3.5 py-2 text-xs uppercase tracking-refined text-dark-brown transition hover:border-warm-brown hover:bg-ivory-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export const FilterBar = ({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  categories = [],
  activeCategory = '',
  onCategoryChange,
  extraControls = null,
}) => {
  return (
    <div className="mb-10 flex flex-col gap-4 border-b border-sand-beige/60 pb-6 lg:flex-row lg:items-center lg:justify-between">
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter categories">
          <button
            type="button"
            onClick={() => onCategoryChange('')}
            className={`rounded-sm px-4 py-2 text-xs uppercase tracking-refined transition-colors ${
              activeCategory === ''
                ? 'bg-dark-brown text-ivory-white'
                : 'border border-sand-beige/80 bg-pure-white text-charcoal hover:border-warm-brown'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`rounded-sm px-4 py-2 text-xs uppercase tracking-refined transition-colors ${
                activeCategory === cat
                  ? 'bg-dark-brown text-ivory-white'
                  : 'border border-sand-beige/80 bg-pure-white text-charcoal hover:border-warm-brown'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1 sm:flex-initial">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-sm border border-sand-beige bg-pure-white py-2.5 pl-9 pr-8 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-warm-brown focus:outline-none"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal/50 hover:text-dark-brown"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {extraControls}
      </div>
    </div>
  );
};
