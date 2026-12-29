import { useRef, useState } from 'react';
import { SearchIcon } from '../components/Icons.jsx';
import MockupCard from '../components/MockupCard.jsx';

export default function MockupsPage({
  items,
  totalCount,
  loading,
  categories,
  filters,
  onUpdateFilters,
  onResetFilters,
  theme,
  telegramUrl,
  onDownloaded,
}) {
  const { q, cat, price, sort } = filters;
  const [showFilters, setShowFilters] = useState(true);
  const countRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    countRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="mx-auto max-w-[1240px] px-5">
      <div className="pt-11 text-center">
        <h1 className="font-sans text-[clamp(2.4rem,5vw,3.4rem)] font-bold tracking-[-0.03em]">
          Mockups
        </h1>
        <p className="mt-2 text-muted">
          Design mockups to elevate your brand presentations.
          <br />
          Free and premium.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto my-7 flex max-w-[600px] items-center gap-2 rounded-[14px] border border-line bg-surface p-[6px] pl-4 shadow-[0_8px_24px_#00000012]"
        >
          <SearchIcon />
          <input
            type="search"
            aria-label="Search mockups"
            placeholder={`Search ${totalCount} mockups…`}
            value={q}
            onChange={(e) => onUpdateFilters({ q: e.target.value })}
            className="min-w-0 flex-1 border-0 bg-transparent p-2 text-ink outline-none"
          />
          <button
            type="button"
            aria-expanded={showFilters}
            onClick={() => setShowFilters((prev) => !prev)}
            className="btn-pill flex-none rounded-[10px] border-line px-[14px] py-2"
          >
            Filters
          </button>
          <button
            type="submit"
            className="btn-pill btn-hot flex-none rounded-[10px] px-[14px] py-2"
          >
            Search
          </button>
        </form>
      </div>

      {/* Category Chips */}
      <div className="my-[14px] flex flex-wrap gap-2">
        {['All', ...categories].map((c) => {
          const active = cat === c;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => onUpdateFilters({ cat: c })}
              className={`btn-pill font-normal ${
                active
                  ? 'border-accent bg-accent text-on-accent'
                  : 'border-line bg-surface text-ink'
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>

      {/* Price Chips & Sort */}
      {showFilters && (
        <div className="my-[14px] flex flex-wrap items-center gap-2">
          {['All', 'Free', 'Premium'].map((p) => {
            const active = price === p;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdateFilters({ price: p })}
                className={`btn-pill font-normal ${
                  active
                    ? 'border-accent bg-accent text-on-accent'
                    : 'border-line bg-surface text-ink'
                }`}
              >
                {p === 'All' ? 'Any price' : p}
              </button>
            );
          })}

          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => onUpdateFilters({ sort: e.target.value })}
            className="min-h-[44px] w-auto cursor-pointer rounded-full border border-line bg-surface px-4 py-2 font-normal text-ink"
          >
            <option value="Latest">Latest</option>
            <option value="Popular">Popular</option>
          </select>
        </div>
      )}

      <p role="status" ref={countRef} className="my-4 text-muted">
        {loading ? 'Loading mockups…' : `Showing ${items.length} mockup${items.length === 1 ? '' : 's'}`}
      </p>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <MockupCard
              key={it.id}
              it={it}
              theme={theme}
              telegramUrl={telegramUrl}
              onDownloaded={onDownloaded}
            />
          ))}
        </div>
      ) : (
        !loading && (
          <div className="rounded-[16px] border border-line bg-surface p-8 text-center">
            <p className="mb-4 text-muted">No mockups match your filters.</p>
            <button type="button" onClick={onResetFilters} className="btn-pill">
              Reset filters
            </button>
          </div>
        )
      )}
    </div>
  );
}
