import { useState } from 'react';
import DownloadModal from '../components/DownloadModal.jsx';
import { VIEWS, getMockupArt, getMockupHeroArt } from '../utils/artwork.js';

export default function DetailPage({ it, theme, telegramUrl, onDownloaded }) {
  const [dlOpen, setDlOpen] = useState(false);

  const downloadButton = (
    <button
      type="button"
      onClick={() => setDlOpen(true)}
      className="btn-pill btn-hot"
    >
      ↓ Download {it.formats.join(' / ')}
    </button>
  );

  return (
    <article className="mx-auto max-w-[712px] px-5 pt-8 text-center">
      <a href="#mockups" className="text-[0.85rem] text-muted no-underline hover:text-accent">
        ← Mockups / {it.cat} Mockups
      </a>

      <h1 className="mt-4 font-sans text-[clamp(1.8rem,5vw,2.4rem)] font-bold tracking-[-0.03em]">
        {it.title} Mockup
      </h1>

      <p className="mt-3 flex flex-wrap justify-center gap-[18px] text-[0.9rem] text-muted">
        <span>{it.formats.join(', ')}</span>
        <span>{it.premium ? 'Premium' : 'Free'} resource</span>
        {it.downloads > 0 && (
          <span>
            <b className="text-ink">{it.downloads}</b> download{it.downloads === 1 ? '' : 's'}
          </span>
        )}
        <span>
          Published in{' '}
          <a href="#mockups" className="font-semibold text-ink no-underline hover:text-accent">
            Mockups
          </a>
        </span>
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {downloadButton}
        {it.formats.includes('PSD') && (
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill no-underline"
          >
            Get Premium File
          </a>
        )}
      </div>

      <img
        src={getMockupHeroArt(it, theme)}
        alt={`${it.title} mockup`}
        className="mt-7 w-full rounded-[14px] shadow-[0_18px_40px_#00000022]"
      />

      <div className="my-6 grid gap-6">
        {VIEWS.slice(1).map(([name], idx) => (
          <figure key={name} className="m-0">
            <img
              src={getMockupArt(it, idx + 1, theme)}
              alt={`${it.title}, ${name}`}
              loading="lazy"
              className="w-full rounded-[14px] shadow-[0_18px_40px_#00000022]"
            />
            <figcaption className="mt-[6px] text-[0.85rem] text-muted">{name}</figcaption>
          </figure>
        ))}
      </div>

      <div className="rounded-[14px] border border-line bg-surface text-left">
        <h3 className="m-0 border-b border-line p-4 font-heading text-base font-bold">
          About this mockup
        </h3>
        <div className="p-4">
          <p className="m-0 text-ink">
            {it.description ||
              `A ${it.title.toLowerCase()} mockup that shows your branding in a real-world setting, so you can preview the presentation before printing.`}
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-[18px] text-muted">
            <li>Sample download includes the front view (PNG)</li>
            <li>
              {it.formats.includes('PSD')
                ? 'The PSD file is premium: ask on Telegram'
                : 'No PSD file for this mockup'}
            </li>
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-[14px]">
          {downloadButton}
          <div className="flex flex-wrap gap-2">
            {[it.cat, 'Branding', ...it.formats].map((tag) => (
              <span key={tag} className="tag-pill">
                {tag}
              </span>
            ))}
          </div>
          <span className={`tag-pill ${it.premium ? 'tag-premium' : ''}`}>
            {it.premium ? '♛ Premium' : 'Free'}
          </span>
        </div>
      </div>

      {dlOpen && (
        <DownloadModal
          it={it}
          theme={theme}
          telegramUrl={telegramUrl}
          onClose={() => setDlOpen(false)}
          onDownloaded={onDownloaded}
        />
      )}
    </article>
  );
}
