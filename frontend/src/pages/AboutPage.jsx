import { SCENE_NAMES, getSceneSrc } from '../utils/artwork.js';

const VALUES = [
  [
    'Minimal and real-world',
    'No cluttered backgrounds. Scenes use simple surfaces such as kraft paper, concrete and matte black, so your branding stays the focus.',
  ],
  [
    'Free PNG and premium PSD',
    'Download PNG samples free, and ask for premium PSD files on Telegram.',
  ],
  [
    'Made for speed',
    'Browse by category, check several angles before downloading and use the files in client decks and social feeds.',
  ],
];

export default function AboutPage({ stats, totalCount, categoriesCount, links, theme }) {
  const telegramUrl = links?.Telegram || 'https://t.me/';
  const statItems = [
    [stats?.totalMockups ?? totalCount, 'Sample mockups'],
    [stats?.totalCategories ?? categoriesCount, 'Design categories'],
    ['PNG / PSD', 'Formats'],
    [
      stats?.totalDownloads > 0 ? stats.totalDownloads : 'Telegram',
      stats?.totalDownloads > 0 ? 'Total downloads' : 'Direct contact',
    ],
  ];

  return (
    <div className="mx-auto max-w-[1240px] px-5">
      <section className="mx-auto max-w-[820px] pt-[72px] text-center">
        <span
          className="inline-block rounded-full border px-[14px] py-[6px] text-[0.8rem] font-semibold uppercase text-accent"
          style={{
            borderColor: 'color-mix(in srgb, var(--o) 35%, transparent)',
            background: 'color-mix(in srgb, var(--o) 10%, transparent)',
          }}
        >
          About JABAA Creativity
        </span>
        <h1 className="my-5 font-heading text-[clamp(2.2rem,5.5vw,3.8rem)] font-bold leading-none">
          Built for designers who care about the{' '}
          <em className="not-italic text-accent">final impression</em>.
        </h1>
        <p className="text-[1.1rem] text-muted">
          We create clean, realistic and ready-to-use graphic design mockups, helping studios,
          freelancers and brands present logos, packaging, apparel and print work with clarity
          before production.
        </p>
      </section>

      <div className="mt-11 grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-[14px]">
        {statItems.map(([value, label]) => (
          <div
            key={label}
            className="rounded-[16px] border border-line bg-surface p-6 text-center"
          >
            <b className="block font-heading text-[1.8rem] font-extrabold text-accent">
              {value}
            </b>
            <span className="text-muted">{label}</span>
          </div>
        ))}
      </div>

      <section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-9 pt-[72px]">
        <div>
          <h2 className="text-[clamp(1.7rem,3.5vw,2.4rem)]">Why we build mockups</h2>
          <p className="mb-4 text-muted">
            Great design deserves great presentation. Whether you are pitching a new logo to a
            client, showcasing coffee packaging or preparing apparel for an online store, how
            your work is framed changes how people see its value.
          </p>
          <p className="mb-6 text-muted">
            At JABAA Creativity, we aim for balanced lighting, clean surfaces and organised
            layouts, so you spend less time setting up scenes and more time designing.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#mockups" className="btn-pill btn-hot no-underline">
              Explore mockups
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill no-underline"
            >
              Order on Telegram
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-[14px]">
          {SCENE_NAMES.map((name, idx) => (
            <figure
              key={name}
              className={`m-0 ${idx === 0 ? 'col-span-2' : ''}`}
            >
              <img
                src={getSceneSrc(idx, theme)}
                alt={`${name} mockup`}
                className="w-full rounded-[16px]"
              />
              <figcaption className="mt-[6px] text-[0.85rem] text-muted">{name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="pt-[72px]">
        <h2 className="text-[clamp(1.7rem,3.5vw,2.4rem)]">
          What makes our library different
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-[18px]">
          {VALUES.map(([title, desc]) => (
            <div
              key={title}
              className="rounded-[16px] border border-line bg-surface p-6"
            >
              <h3 className="mb-2 text-[1.15rem] font-bold">{title}</h3>
              <p className="m-0 text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pt-[72px]">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-[22px] bg-accent px-[30px] py-10 text-on-accent">
          <h2 className="m-0 text-[clamp(1.7rem,3.5vw,2.4rem)] text-on-accent">
            Need a custom mockup or premium PSD?
          </h2>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill border-on-accent bg-on-accent text-accent no-underline"
          >
            Message us on Telegram →
          </a>
        </div>
      </section>
    </div>
  );
}
