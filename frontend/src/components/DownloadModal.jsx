import { useState } from 'react';
import Modal from './Modal.jsx';
import { api } from '../utils/api.js';
import { makeFile, triggerDownload } from '../utils/artwork.js';

export default function DownloadModal({ it, theme, telegramUrl, onClose, onDownloaded }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const handleDownload = async (format) => {
    if (format === 'PSD') {
      setMsg('psd');
      return;
    }

    setBusy(true);
    setMsg('Preparing your file…');
    try {
      const blob = await makeFile(it, format, theme);
      triggerDownload(`jabaa-${it.id}.${format.toLowerCase()}`, blob);
      try {
        const res = await api.recordDownload(it.id, format);
        onDownloaded?.(it.id, res.downloads);
      } catch {
        // Keep user download smooth even if stats endpoint is temporarily unavailable
      }
      setMsg(`${format} handed to your browser.`);
    } catch {
      setMsg('Not saved. The download was declined or isn’t available in this view.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h3 className="font-heading text-xl font-extrabold mb-3">{it.title}</h3>
      <p className="mb-4">
        <b>Choose a format: PNG or PSD</b>
      </p>
      <div className="flex gap-3 justify-center flex-wrap mt-4">
        {['PNG', 'PSD'].map((fmt) => {
          const available = it.formats.includes(fmt);
          return (
            <button
              key={fmt}
              type="button"
              className="btn-pill btn-hot min-w-[140px]"
              disabled={busy || !available}
              style={{ opacity: available ? 1 : 0.4 }}
              onClick={() => handleDownload(fmt)}
            >
              {fmt}
              {available ? '' : ' (not available)'}
            </button>
          );
        })}
      </div>

      {msg === 'psd' ? (
        <div role="status" className="mt-5 text-center">
          <p className="mb-4">
            <b>The PSD file is premium.</b> Ask us on Telegram to buy it. Nothing has been
            purchased yet.
          </p>
          <a
            className="btn-pill btn-hot"
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ask on Telegram
          </a>
        </div>
      ) : (
        msg && (
          <p role="status" className="mt-4 text-center text-muted font-medium">
            {msg}
          </p>
        )
      )}
    </Modal>
  );
}
