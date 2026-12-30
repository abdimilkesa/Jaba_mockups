import { getLogoSrc } from '../utils/artwork.js';

const EXPLORE_LINKS = ['Home', 'Mockups', 'About', 'Contact', 'Admin'];

export default function Footer({ theme, links, categories, onSelectCategory }) {
  const telegramUrl = links?.Telegram || 'https://t.me/';

  return (
    <footer className="mt-20 border-t-4 border-accent bg-surface pb-6 pt-14 text-ink">
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-9">
          <div className="flex flex-col items-start gap-2">
            <a href="#home" className="flex items-center gap-[10px] no-underline">
              <img
                src={getLogoSrc(theme)}
                alt=""
                className="w-[52px] rounded-[10px] bg-white p-[5px]"
              />
              <h2 className="m-0 font-display text-[1.8rem] font-normal leading-none tracking-[0.02em] text-ink">
                JABAA <b className="font-normal text-accent">CREATIVITY</b>
              </h2>
            </a>
            <p className="mb-[10px] mt-1 text-muted">
              Graphic design, brand identity and digital mockups.
            </p>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[10px] bg-accent px-4 py-[10px] font-semibold text-on-accent no-underline transition-transform duration-200 hover:-translate-y-0.5"
            >
              Message us on Telegram →
            </a>
          </div>

          <nav aria-label="Footer" className="flex flex-col items-start gap-2">
            <h3 className="mb-2 font-heading text-base font-bold text-accent">Explore</h3>
            {EXPLORE_LINKS.map((name) => (
              <a
                key={name}
                href={`#${name.toLowerCase()}`}
                className="text-muted no-underline transition-colors hover:text-accent"
              >
                {name}
              </a>
            ))}
          </nav>

          <div className="flex flex-col items-start gap-2">
            <h3 className="mb-2 font-heading text-base font-bold text-accent">Categories</h3>
            {categories.map((cat) => (
              <a
                key={cat}
                href="#mockups"
                onClick={() => onSelectCategory(cat)}
                className="text-muted no-underline transition-colors hover:text-accent"
              >
                {cat}
              </a>
            ))}
          </div>

          <div className="flex flex-col items-start gap-2">
            <h3 className="mb-2 font-heading text-base font-bold text-accent">Follow us</h3>
            {Object.entries(links).map(([name, url]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted no-underline transition-colors hover:text-accent"
              >
                {name} ↗
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[0.9rem] text-muted">
          <span>© 2026 JABAA CREATIVITY. All rights reserved.</span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0 })}
            className="btn-pill border-line text-ink"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
