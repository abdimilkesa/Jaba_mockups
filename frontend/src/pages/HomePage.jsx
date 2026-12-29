import MockupCard from '../components/MockupCard.jsx';
import ContactForm from '../components/ContactForm.jsx';
import {
  TILES,
  WE_ALTS,
  getPhotoSrc,
  getTileSrc,
  getWeSrc,
} from '../utils/artwork.js';

const SERVICES = [
  [
    'Brand identity',
    'Logos, colours and typography that give your business one recognisable voice.',
    'M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500s0-2.500 1.500-2.500h3q3 0 3-4c-1-6-5-9-9-9zM7.500 11h.01M10 7h.01M15 7.500h.01',
  ],
  [
    'Graphic design',
    'Posters, social media posts and print materials that communicate clearly.',
    'M20 4l-9 9M15 3l6 6-8 7-5-5zM8 13c-4 0-2 6-5 7 5 1 9-1 8-4',
  ],
  [
    'Digital mockups',
    'Realistic presentations of your design on stationery, packaging and apparel.',
    'M5 5h14v11H5zM3 19h18',
  ],
];

const JOURNEY_STEPS = [
  ['Pick a mockup', 'Browse by category and open the one that fits your project.'],
  ['Preview it', 'See the design from different angles and on different materials.'],
  ['Get your file', 'Download the PNG, or ask for the PSD on Telegram.'],
];

const TILE_POSITIONS = {
  cup: 'left-[69.8%] top-[16.2%] h-[33.3%] w-[30.2%]',
  bag: 'left-[69.8%] top-[52.6%] h-[40.7%] w-[30.2%]',
  box: 'left-[3.8%] top-[63.2%] h-[29.7%] w-[30.2%]',
  cards: 'left-[36.8%] top-[72%] h-[28%] w-[30.2%]',
};

export default function HomePage({
  items,
  totalCount,
  categories,
  links,
  theme,
  onSelectCategory,
  onDownloaded,
  onContactSubmitted,
}) {
  const telegramUrl = links?.Telegram || 'https://t.me/';
  const latest = [...items].sort((a, b) => b.id - a.id).slice(0, 6);

  return (
    <div className="mx-auto max-w-[1240px] px-5">
      {/* Hero Section */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,500px),1fr))] items-center gap-12 pt-14">
        <div>
          <div className="mb-7 inline-block rounded-full border border-line px-[14px] py-[5px] text-[0.75rem] uppercase tracking-[0.03em] text-muted">
            ✦ Premium brand identity &amp; digital mockups
          </div>

          <h1 className="mb-[18px] font-display text-[clamp(1.8rem,4vw,2.8rem)] font-normal leading-none tracking-[0.02em] text-ink">
            <span className="inline-block animate-float">
              JABAA <b className="font-normal text-accent">CREATIVITY</b>
            </span>
          </h1>

          <h2 className="m-0 font-sans text-[clamp(2.2rem,4.5vw,3.8rem)] font-semibold leading-[1.15] tracking-[-0.01em]">
            Make your brand
            <br />
            look <em className="not-italic text-accent">real.</em>
          </h2>

          <p className="mt-5 max-w-[46ch] text-[1.1rem] text-muted">
            We are a creative studio focused on graphic design, brand identity and digital
            mockups. See your logo on real-world items before you print, and present your
            ideas with confidence.
          </p>

          <a
            href="#mockups"
            className="btn-pill btn-hot btn-go mt-6 inline-block rounded-[10px] px-[22px] py-[13px] no-underline"
          >
            Explore mockups →
          </a>

          <div className="mt-7 flex flex-wrap gap-[10px]">
            <span className="rounded-full border border-line bg-surface px-[14px] py-[5px] text-[0.85rem]">
              {totalCount} sample mockups
            </span>
            <span className="rounded-full border border-line bg-surface px-[14px] py-[5px] text-[0.85rem]">
              {categories.length} categories
            </span>
            <span className="rounded-full border border-line bg-surface px-[14px] py-[5px] text-[0.85rem]">
              PNG &amp; PSD
            </span>
          </div>
        </div>

        {/* Collage Board */}
        <div className="relative aspect-[579/525] w-full">
          <img
            src={getPhotoSrc()}
            alt="JABAA logo on a rolled poster in a black tube"
            className="absolute left-0 top-0 h-[69%] w-[66.8%] rounded-[18px] border-[3px] border-surface object-cover shadow-[0_14px_34px_#00000022]"
          />
          {TILES.map(([cls, alt]) => (
            <img
              key={cls}
              src={getTileSrc(cls, theme)}
              alt={alt}
              className={`absolute rounded-[18px] border-[3px] border-surface object-cover shadow-[0_14px_34px_#00000022] ${TILE_POSITIONS[cls]}`}
            />
          ))}
        </div>
      </div>

      {/* What We Do */}
      <section className="pt-[72px]">
        <div className="mb-9 flex flex-wrap items-center justify-between gap-6">
          <div className="flex-1 basis-[360px]">
            <h2 className="mb-5">What we do</h2>
            <p className="m-0 max-w-[56ch] text-[1.15rem] text-muted">
              A strong brand is clear, consistent and easy to remember. We help you build one
              and show it at its best.
            </p>
          </div>

          <div className="flex max-w-[520px] flex-1 basis-[320px] items-start gap-[18px] pb-10">
            {WE_ALTS.map((alt, idx) => (
              <img
                key={alt}
                src={getWeSrc(idx, theme)}
                alt={alt}
                className={`w-[30%] min-w-0 flex-1 rounded-[18px] border-[3px] border-surface shadow-[0_14px_30px_#0000001f] ${
                  idx === 1 ? 'mt-10' : idx === 2 ? 'mt-[18px]' : ''
                }`}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-6">
          {SERVICES.map(([title, body, path], idx) => (
            <div
              key={title}
              className="rounded-[16px] border border-t-4 border-line border-t-accent bg-surface p-6 shadow-[0_10px_24px_#00000010]"
            >
              <div className="mb-[14px] flex min-h-[34px] items-center gap-3">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  fill="none"
                  className="text-accent"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={path} />
                </svg>
                {idx === 0 && (
                  <span
                    className="rounded-full px-3 py-[3px] text-[0.85rem]"
                    style={{
                      background: 'color-mix(in srgb, var(--o) 13%, transparent)',
                    }}
                  >
                    Creative brand identity
                  </span>
                )}
              </div>
              <h3 className="mb-2 text-[1.15rem] font-bold">{title}</h3>
              <p className="m-0 text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Mockups */}
      <section id="categories" className="pt-[72px]">
        <h2>Latest mockups</h2>
        <div className="my-[14px] flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className="btn-pill"
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((it) => (
            <MockupCard
              key={it.id}
              it={it}
              theme={theme}
              telegramUrl={telegramUrl}
              onDownloaded={onDownloaded}
            />
          ))}
        </div>
      </section>

      {/* Three Steps Journey */}
      <section className="rise pt-[72px]">
        <div className="journey-band rounded-[28px] border border-line px-6 py-12 text-center text-ink">
          <h2>
            From idea to <em className="not-italic text-accent">real</em> in three steps
          </h2>
          <ol className="mb-2 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-4 p-0">
            {JOURNEY_STEPS.map(([title, desc], idx) => (
              <li
                key={title}
                className="rounded-[18px] border border-line bg-canvas p-6 text-left transition-all duration-200 hover:-translate-y-1.5 hover:border-accent"
              >
                <b className="font-heading text-[2.6rem] font-extrabold leading-none text-accent">
                  0{idx + 1}
                </b>
                <h3 className="mt-3 text-[1.2rem] font-bold">{title}</h3>
                <p className="mb-0 mt-2 text-muted">{desc}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex justify-center">
            <a href="#mockups" className="btn-pill btn-hot no-underline">
              Start browsing →
            </a>
          </div>
        </div>
      </section>

      {/* Talk to us / Contact */}
      <section
        id="contact"
        className="rise mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-9 rounded-[28px] border border-t-4 border-line border-t-accent bg-surface px-6 py-9 shadow-[0_20px_50px_#00000014]"
      >
        <div>
          <h2>Talk to us</h2>
          <p className="mb-5 text-muted">
            Message the admin directly on Telegram, or follow the studio.
          </p>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill btn-hot no-underline"
          >
            Contact admin
          </a>
          <div className="mt-5 flex flex-wrap gap-2">
            {Object.entries(links).map(([name, url]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill no-underline"
              >
                {name}
              </a>
            ))}
          </div>
        </div>

        <ContactForm onSubmitted={onContactSubmitted} />
      </section>
    </div>
  );
}
