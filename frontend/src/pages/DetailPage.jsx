import { useState } from 'react';
import DownloadModal from '../components/DownloadModal.jsx';
import { VIEWS, getMockupArt, getMockupHeroArt } from '../utils/artwork.js';

export default function DetailPage({ it, theme, telegramUrl, onDownloaded }) {
  const [dlOpen, setDlOpen] = useState(false);

  const uploadedImages = [it.img, ...(Array.isArray(it.gallery) ? it.gallery : [])].filter(Boolean);
  const hasUploaded = uploadedImages.length > 0;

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
    <article className="mx-auto max-w-[960px] px-5 pt-8 text-center">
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

      {hasUploaded ? (
        <div className="my-8 grid max-w-[740px] gap-8">
          {uploadedImages.map((src, idx) => (
            <figure
              key={idx}
              className={`m-0 flex items-center justify-center rounded-[14px] px-10 py-8 transition-colors ${
                theme === 'dark'
                  ? 'border border-[#2f2f2f] bg-[#1a1a1a] shadow-[0_18px_44px_#00000066]'
                  : 'bg-[#eceae4] shadow-[0_12px_30px_#0000001c]'
              }`}
            >
              <img
                src={src}
                alt={`${it.title} ${idx === 0 ? 'preview' : `image ${idx + 1}`}`}
                loading={idx === 0 ? undefined : 'lazy'}
                className="aspect-[4/3] w-full max-w-[620px] object-cover shadow-[0_18px_36px_#00000030]"
              />
            </figure>
          ))}
        </div>
      ) : (
        <div className="my-8 grid max-w-[740px] gap-8">
          <figure className={`m-0 flex items-center justify-center rounded-[14px] px-10 py-8 transition-colors ${
                theme === 'dark'
                  ? 'border border-[#2f2f2f] bg-[#1a1a1a] shadow-[0_18px_44px_#00000066]'
                  : 'bg-[#eceae4] shadow-[0_12px_30px_#0000001c]'
              }`}>
            <img
              src={getMockupHeroArt(it, theme)}
              alt={`${it.title} mockup`}
              className="aspect-[4/3] w-full max-w-[620px] object-cover shadow-[0_18px_36px_#00000030]"
            />
          </figure>

          {VIEWS.slice(1).map(([name], idx) => (
            <figure
              key={name}
              className={`m-0 flex items-center justify-center rounded-[14px] px-10 py-8 transition-colors ${
                theme === 'dark'
                  ? 'border border-[#2f2f2f] bg-[#1a1a1a] shadow-[0_18px_44px_#00000066]'
                  : 'bg-[#eceae4] shadow-[0_12px_30px_#0000001c]'
              }`}
            >
              <img
                src={getMockupArt(it, idx + 1, theme)}
                alt={`${it.title}, ${name}`}
                loading="lazy"
                className="aspect-[4/3] w-full max-w-[620px] object-cover shadow-[0_18px_36px_#00000030]"
              />
            </figure>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-[14px] border border-line bg-surface text-left shadow-[0_6px_20px_#0000000d]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <h3 className="m-0 font-heading text-base font-bold">
            Mockup specifications
          </h3>
          <span className={`tag-pill ${it.premium ? 'tag-premium' : ''}`}>
            {it.premium ? '♛ Premium' : 'Free'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 border-b border-line px-5 py-4 text-[0.9rem] max-[520px]:grid-cols-1">
          <div>
            <span className="block text-[0.78rem] uppercase tracking-wide text-muted">Category</span>
            <b className="text-ink">{it.cat}</b>
          </div>
          <div>
            <span className="block text-[0.78rem] uppercase tracking-wide text-muted">Formats</span>
            <b className="text-ink">{it.formats.join(', ')}</b>
          </div>
          <div>
            <span className="block text-[0.78rem] uppercase tracking-wide text-muted">Preview files</span>
            <b className="text-ink">
              {hasUploaded ? `${uploadedImages.length} image${uploadedImages.length === 1 ? '' : 's'}` : `${VIEWS.length} angles`}
            </b>
          </div>
          <div>
            <span className="block text-[0.78rem] uppercase tracking-wide text-muted">License</span>
            <b className="text-ink">{it.premium ? 'Premium (contact on Telegram)' : 'Free for personal & commercial use'}</b>
          </div>
        </div>

        <div className="px-5 py-4">
          <h4 className="m-0 mb-2 font-heading text-sm font-bold text-ink">About this mockup</h4>
          <p className="m-0 text-ink">
            {it.description ||
              `A ${it.title.toLowerCase()} mockup that shows your branding in a real-world setting, so you can preview the presentation before printing.`}
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-[18px] text-[0.9rem] text-muted">
            <li>Sample download includes the front view (PNG)</li>
            <li>
              {it.formats.includes('PSD')
                ? 'The PSD file is premium: ask on Telegram'
                : 'No PSD file for this mockup'}
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
          {downloadButton}
          <div className="flex flex-wrap gap-2">
            {[it.cat, 'Branding', ...it.formats].map((tag) => (
              <span key={tag} className="tag-pill">
                {tag}
              </span>
            ))}
          </div>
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
