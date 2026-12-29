import { useState } from 'react';
import { DownloadIcon } from './Icons.jsx';
import DownloadModal from './DownloadModal.jsx';
import { getMockupArt } from '../utils/artwork.js';

export default function MockupCard({ it, theme, telegramUrl, onDownloaded }) {
  const [dlOpen, setDlOpen] = useState(false);

  return (
    <article className="overflow-hidden rounded-[14px] border border-line bg-surface">
      <a
        href={`#m-${it.id}`}
        className="group relative block aspect-video overflow-hidden bg-canvas no-underline"
      >
        <img
          src={getMockupArt(it, 0, theme)}
          alt={`${it.title} mockup`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
        />
        <span
          className={`tag-pill absolute right-[10px] top-[10px] ${
            it.premium ? 'tag-premium' : 'border-line bg-white text-[#0a0a0a]'
          }`}
        >
          {it.premium ? 'Premium' : 'Free'}
        </span>
      </a>

      <div className="flex flex-wrap items-center justify-between gap-[10px] p-[14px]">
        <div>
          <b className="font-semibold text-ink">{it.title}</b>
          <small className="block text-muted">
            {it.cat} • {it.formats.join(', ')}
          </small>
        </div>

        <div className="flex gap-2">
          <a
            href={`#m-${it.id}`}
            className="flex min-h-[40px] items-center rounded-[10px] border border-line px-3 py-2 text-[0.9rem] font-semibold text-ink no-underline transition-transform duration-200 hover:-translate-y-0.5 hover:border-accent"
          >
            View details →
          </a>
          <button
            type="button"
            aria-label={`Download ${it.title}`}
            onClick={() => setDlOpen(true)}
            className="flex min-h-[40px] cursor-pointer items-center rounded-[10px] border border-line bg-transparent px-3 py-2 text-ink transition-transform duration-200 hover:-translate-y-0.5 hover:border-accent"
          >
            <DownloadIcon />
          </button>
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
