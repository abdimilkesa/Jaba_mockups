import { useEffect, useMemo, useRef, useState } from 'react';
import DownloadModal from '../components/DownloadModal.jsx';
import { VIEWS, getMockupArt, getMockupHeroArt } from '../utils/artwork.js';

export default function DetailPage({ it, allMockups = [], theme, telegramUrl, onDownloaded }) {
  const [dlOpen, setDlOpen] = useState(false);
  const [viewIdx, setViewIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [natSize, setNatSize] = useState(null);
  const [full, setFull] = useState(false);
  const [note, setNote] = useState('');
  const [favs, setFavs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('jabaa_favs')) || [];
    } catch {
      return [];
    }
  });

  const stageRef = useRef(null);

  const uploadedImages = useMemo(
    () => [it.img, ...(Array.isArray(it.gallery) ? it.gallery : [])].filter(Boolean),
    [it.img, it.gallery]
  );
  const hasUploaded = uploadedImages.length > 0;

  const viewOptions = useMemo(() => {
    if (hasUploaded) {
      return uploadedImages.map((src, idx) => ({
        label: idx === 0 ? 'Main Preview' : `Image ${idx + 1}`,
        src,
      }));
    }
    return VIEWS.map(([name], idx) => ({
      label: name,
      src: idx === 0 ? getMockupHeroArt(it, theme) : getMockupArt(it, idx, theme),
    }));
  }, [hasUploaded, uploadedImages, it, theme]);

  const activeView = viewOptions[viewIdx] || viewOptions[0];
  const isFav = favs.includes(it.id);

  useEffect(() => {
    setViewIdx(0);
    setZoom(1);
    setNatSize(null);
    setDlOpen(false);
    setNote('');
  }, [it.id]);

  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === 'ArrowRight') {
        setViewIdx((v) => (v + 1) % viewOptions.length);
        setZoom(1);
      } else if (e.key === 'ArrowLeft') {
        setViewIdx((v) => (v - 1 + viewOptions.length) % viewOptions.length);
        setZoom(1);
      } else if (e.key === 'Escape') {
        setFull(false);
      }
    };
    const onFsChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [viewOptions.length]);

  const toggleFullscreen = () => {
    if (full) {
      document.fullscreenElement?.exitFullscreen?.().catch(() => {});
    } else {
      stageRef.current?.requestFullscreen?.().catch(() => {});
    }
    setFull((prev) => !prev);
  };

  const toggleFav = () => {
    const next = isFav ? favs.filter((id) => id !== it.id) : [...favs, it.id];
    setFavs(next);
    try {
      localStorage.setItem('jabaa_favs', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#m-${it.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: it.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setNote('Link copied to clipboard.');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') setNote(`Copy link: ${url}`);
    }
  };

  const related = useMemo(() => {
    return [
      ...allMockups.filter((x) => x.cat === it.cat && x.id !== it.id),
      ...allMockups.filter((x) => x.cat !== it.cat && x.id !== it.id),
    ].slice(0, 3);
  }, [allMockups, it.cat, it.id]);

  return (
    <article className="px-5 pb-[72px] pt-7">
      <div className="mx-auto max-w-[1120px]">
        <div className="mb-4">
          <a
            href="#mockups"
            className="text-[0.88rem] font-medium text-muted no-underline transition-colors hover:text-accent"
          >
            ← Mockups / {it.cat}
          </a>
        </div>

        <h1 className="mb-7 text-center font-heading text-[clamp(2rem,5vw,3rem)] font-bold uppercase tracking-[0.03em] text-ink">
          {it.title}{' '}
          <span className="font-serif text-[1.05em] font-normal italic normal-case text-accent">
            Mockup
          </span>
        </h1>

        {/* Hero Split Grid */}
        <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] overflow-hidden rounded-[16px] border border-line bg-surface shadow-[0_12px_30px_rgba(0,0,0,0.12)] max-[820px]:grid-cols-1">
          {/* Interactive Preview Stage */}
          <div
            ref={stageRef}
            className={
              full
                ? 'fixed inset-0 z-40 flex flex-col bg-canvas text-ink'
                : 'relative min-h-[380px] bg-canvas'
            }
          >
            <div
              className={
                full
                  ? 'flex min-h-0 flex-1 overflow-auto p-6'
                  : 'absolute inset-0 flex overflow-auto'
              }
            >
              <div
                className="m-auto flex-none"
                style={{
                  width: `${full ? zoom * 100 : 100}%`,
                  height: `${full ? zoom * 100 : 100}%`,
                }}
              >
                <img
                  key={`${it.id}-${viewIdx}`}
                  src={activeView.src}
                  alt={`${it.title} — ${activeView.label}`}
                  onLoad={(e) =>
                    setNatSize({
                      w: e.currentTarget.naturalWidth,
                      h: e.currentTarget.naturalHeight,
                    })
                  }
                  onClick={() => !full && toggleFullscreen()}
                  className={`h-full w-full max-w-none ${
                    full ? 'cursor-default object-contain' : 'cursor-zoom-in object-cover'
                  }`}
                />
              </div>
            </div>

            {full && (
              <div className="flex justify-center gap-2 border-t border-line bg-surface p-3">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                  className="btn-pill min-w-[44px]"
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoom((z) => Math.min(4, z + 0.25))}
                  className="btn-pill min-w-[44px]"
                >
                  +
                </button>
                <button type="button" onClick={toggleFullscreen} className="btn-pill">
                  Close
                </button>
              </div>
            )}
          </div>

          {/* Right Brand / Controls Panel */}
          <aside className="flex flex-col gap-3.5 border-l border-line bg-surface px-[30px] py-7 max-[820px]:border-l-0 max-[820px]:border-t">
            {/* Rotating JC Badge */}
            <div className="relative h-[118px] w-[118px] self-end max-[820px]:h-[96px] max-[820px]:w-[96px] max-[820px]:self-start">
              <svg
                viewBox="0 0 120 120"
                aria-hidden="true"
                className="h-full w-full animate-[spin_26s_linear_infinite]"
              >
                <path id="jabaa-ring" fill="none" d="M60 12a48 48 0 1 1-.1 0" />
                <text
                  fill="currentColor"
                  className="text-ink"
                  fontSize="9.5"
                  fontWeight="700"
                  letterSpacing="1.2"
                >
                  <textPath href="#jabaa-ring" textLength="298">
                    JABAA CREATIVITY · JABAA CREATIVITY ·
                  </textPath>
                </text>
              </svg>
              <div
                aria-hidden="true"
                className="absolute inset-0 m-auto grid h-[52px] w-[52px] place-items-center rounded-full bg-accent font-heading font-extrabold text-on-accent"
              >
                JC
              </div>
            </div>

            <div>
              <h2 className="m-0 mb-1.5 font-heading text-[1.6rem] font-bold leading-tight text-ink">
                Jabaa Creativity
              </h2>
              <p className="m-0 text-[0.95rem] text-muted">
                Ideas made visible. Logos, brand systems, and mockups built for real presentations.
              </p>
            </div>

            {/* View Angle Chips */}
            <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Mockup views">
              {viewOptions.map((view, idx) => {
                const active = viewIdx === idx;
                return (
                  <button
                    key={view.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setViewIdx(idx);
                      setZoom(1);
                    }}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[0.8rem] transition-colors ${
                      active
                        ? 'border-accent bg-accent font-semibold text-on-accent'
                        : 'border-line bg-canvas text-ink hover:border-accent/60'
                    }`}
                  >
                    {view.label}
                  </button>
                );
              })}
            </div>

            {/* Save / Share Actions */}
            <div className="mt-auto flex flex-wrap gap-2 pt-3">
              <button
                type="button"
                aria-pressed={isFav}
                aria-label="Favorite mockup"
                onClick={toggleFav}
                className={`min-h-[42px] cursor-pointer rounded-full border px-4 py-2 font-semibold transition-colors ${
                  isFav
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-line bg-canvas text-ink hover:border-accent/60'
                }`}
              >
                {isFav ? '♥ Saved' : '♡ Save'}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[42px] cursor-pointer rounded-full border border-line bg-canvas px-4 py-2 font-semibold text-ink transition-colors hover:border-accent/60"
              >
                Share
              </button>
            </div>

            {note && (
              <small className="min-h-[1.2em] text-[0.84rem] text-muted" role="status">
                {note}
              </small>
            )}
          </aside>
        </div>

        {/* Related Mockup Cards */}
        {related.length > 0 && (
          <div className="mt-7 grid grid-cols-3 gap-6 max-[820px]:grid-cols-1 max-[820px]:gap-3.5">
            {related.map((rel) => (
              <a
                key={rel.id}
                href={`#m-${rel.id}`}
                className="overflow-hidden rounded-[12px] border border-line bg-surface no-underline transition-all duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_12px_30px_rgba(0,0,0,0.12)]"
              >
                <img
                  src={getMockupArt(rel, 0, theme)}
                  alt={rel.title}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <span className="flex items-center justify-between px-4 py-3.5">
                  <span>
                    <small className="block text-[0.72rem] uppercase tracking-wide text-muted">
                      {rel.cat}
                    </small>
                    <b className="text-[1.02rem] text-ink">{rel.title}</b>
                  </span>
                  <span aria-hidden="true" className="text-accent">
                    ⟶
                  </span>
                </span>
              </a>
            ))}
          </div>
        )}

        {/* Specifications Card */}
        <section
          aria-label="Mockup specifications"
          className="mt-8 overflow-hidden rounded-[16px] border border-line bg-surface text-ink"
        >
          <header className="flex items-center justify-between gap-3 border-b border-line px-6 py-[18px]">
            <b className="text-[1.2rem]">Mockup specifications</b>
            <span className={`tag-pill ${it.premium ? 'tag-premium' : ''}`}>
              {it.premium ? 'Premium' : 'Free'}
            </span>
          </header>

          <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-[18px] px-6 py-[22px]">
            <div>
              <dt className="text-[0.74rem] uppercase tracking-[0.05em] text-muted">Category</dt>
              <dd className="m-0 mt-1 font-semibold">{it.cat}</dd>
            </div>
            <div>
              <dt className="text-[0.74rem] uppercase tracking-[0.05em] text-muted">Formats</dt>
              <dd className="m-0 mt-1 font-semibold">{it.formats.join(', ')}</dd>
            </div>
            <div>
              <dt className="text-[0.74rem] uppercase tracking-[0.05em] text-muted">Image size</dt>
              <dd className="m-0 mt-1 font-semibold">
                {natSize ? `${natSize.w} × ${natSize.h} px` : 'Loading…'}
              </dd>
            </div>
            <div>
              <dt className="text-[0.74rem] uppercase tracking-[0.05em] text-muted">License</dt>
              <dd className="m-0 mt-1 font-semibold">
                {it.premium
                  ? 'Premium — contact studio for terms'
                  : 'Free for personal & commercial use'}
              </dd>
            </div>
          </dl>

          <div className="border-t border-line px-6 py-[18px]">
            <h3 className="m-0 mb-2 text-[1.05rem] font-bold">About this mockup</h3>
            <p className="m-0 mb-2.5 text-muted">
              {it.description ||
                `${it.title}: preview your identity in context before production.`}
            </p>
            <ul className="m-0 list-disc space-y-1 pl-5 text-muted">
              <li>
                {it.premium
                  ? 'Premium asset: confirm usage terms before publishing.'
                  : 'Includes PNG export for the selected angle.'}
              </li>
              <li>
                {it.formats.includes('PSD') ? (
                  <>
                    PSD available:{' '}
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-accent underline"
                    >
                      request on Telegram
                    </a>
                  </>
                ) : (
                  'No PSD file included for this item.'
                )}
              </li>
            </ul>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-[18px]">
            <button
              type="button"
              onClick={() => setDlOpen(true)}
              className="btn-pill btn-hot"
            >
              ↓ Download {it.formats.join(' / ')}
            </button>
            <div className="flex flex-wrap gap-2">
              {[...new Set([it.cat, 'Branding', ...it.formats])].map((tag) => (
                <span key={tag} className="tag-pill">
                  {tag}
                </span>
              ))}
            </div>
          </footer>
        </section>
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
