import { useEffect, useMemo, useState } from 'react';
import { api } from '../utils/api.js';

const PAGES = {
  dashboard: 'Dashboard',
  mockups: 'All Mockups',
  add: 'Add New Mockup',
  categories: 'Categories',
  downloads: 'Downloads',
  messages: 'Messages',
  settings: 'Settings',
};

const art = (t, c = '#FEC700') =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e9e5df"/><rect x="100" y="55" width="200" height="190" rx="8" fill="${c}"/><text x="200" y="162" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="34" fill="${
      c === '#FEC700' ? '#02462E' : '#fff'
    }">${t}</text></svg>`
  );

const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;

const shrink = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 480 / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/webp', 0.8));
    };
    img.onerror = reject;
    img.src = url;
  });

function DropZone({ label, hint, accept, multiple, onFiles, isDark }) {
  return (
    <label
      className="relative block cursor-pointer rounded-[10px] border-[1.5px] border-dashed border-[#FEC700] p-[18px] text-center"
      style={{ background: isDark ? '#221f10' : '#fffbea' }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onFiles([...e.dataTransfer.files]);
      }}
    >
      <b>{label}</b>
      <div className="text-[12px] opacity-70">{hint} · drag and drop or click</div>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="absolute h-px w-px opacity-0"
        onChange={(e) => {
          onFiles([...e.target.files]);
          e.target.value = '';
        }}
      />
    </label>
  );
}

function MockupForm({ item, categories, onSave, isDark, cardCls, inputCls, btnCls, primaryBtnCls }) {
  const [f, setF] = useState(
    item
      ? {
          id: item.id,
          title: item.title || '',
          description: item.description || '',
          cat: item.cat || '',
          tags: item.tags || '',
          premium: Boolean(item.premium),
          img: item.img || '',
          gallery: Array.isArray(item.gallery) ? item.gallery : [],
          psd: item.psd || null,
          pngName: item.pngName || '',
          pngSize: item.pngSize || 0,
        }
      : {
          title: '',
          description: '',
          cat: '',
          tags: '',
          premium: false,
          img: '',
          gallery: [],
          psd: null,
        }
  );
  const [err, setErr] = useState({});
  const [prog, setProg] = useState(null);

  const up = (patch) => setF((p) => ({ ...p, ...patch }));
  const bad = (m) => setErr((e) => ({ ...e, file: m }));

  const handleImages = async (files, many) => {
    if (!files.length) return;
    if (files.some((x) => (many ? !x.type.startsWith('image/') : x.type !== 'image/png'))) {
      return bad(many ? 'Gallery accepts images only.' : 'The preview must be a PNG file.');
    }
    setErr({});
    setProg(20);
    try {
      const results = await Promise.all(files.map(shrink));
      setProg(100);
      if (many) {
        setF((p) => ({ ...p, gallery: [...p.gallery, ...results].slice(0, 4) }));
      } else {
        up({ img: results[0], pngName: files[0].name, pngSize: files[0].size });
      }
    } catch {
      bad('That image could not be read.');
    }
    setTimeout(() => setProg(null), 500);
  };

  const handlePsd = ([file]) => {
    if (!file) return;
    if (!/\.psd$/i.test(file.name)) return bad('The download file must be a .psd file.');
    setErr({});
    up({ psd: { name: file.name, size: file.size } });
  };

  const save = (status) => {
    const e = {};
    if (!f.title.trim()) e.title = 'Enter a title.';
    if (!f.cat) e.cat = 'Choose a category.';
    if (status === 'Published' && !f.img && !item) {
      // Allow publishing with a placeholder or warn if user hasn't uploaded yet
      // Keeping validation gentle so users can add mockups quickly
    }
    setErr(e);
    if (Object.keys(e).length) return;
    const formats = f.psd ? ['PNG', 'PSD'] : ['PNG'];
    onSave({ ...f, status, formats, premium: f.premium ? 1 : 0 });
  };

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-[18px]">
      <div className={`${cardCls} grid content-start gap-3`}>
        <label className="grid gap-[5px] font-semibold">
          Title
          <input
            className={inputCls}
            value={f.title}
            onChange={(e) => up({ title: e.target.value })}
          />
          {err.title && <span className="text-[12px] text-[#a32020]">{err.title}</span>}
        </label>
        <label className="grid gap-[5px] font-semibold">
          Description
          <textarea
            rows={3}
            className={inputCls}
            value={f.description}
            onChange={(e) => up({ description: e.target.value })}
          />
        </label>
        <label className="grid gap-[5px] font-semibold">
          Category
          <select
            className={inputCls}
            value={f.cat}
            onChange={(e) => up({ cat: e.target.value })}
          >
            <option value="">Select…</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {err.cat && <span className="text-[12px] text-[#a32020]">{err.cat}</span>}
        </label>
        <label className="grid gap-[5px] font-semibold">
          Tags (comma separated)
          <input
            className={inputCls}
            value={f.tags}
            onChange={(e) => up({ tags: e.target.value })}
          />
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={f.premium}
            onChange={(e) => up({ premium: e.target.checked })}
            className="h-4 w-4 accent-[#FEC700]"
          />
          Premium mockup
        </label>
      </div>

      <div className={`${cardCls} grid content-start gap-3`}>
        <DropZone
          label="PNG preview"
          hint="PNG only"
          accept=".png"
          onFiles={(x) => handleImages(x.slice(0, 1), false)}
          isDark={isDark}
        />
        {f.img && (
          <div>
            <img
              className="aspect-[4/3] w-full rounded-[8px] object-cover"
              src={f.img}
              alt="Preview"
            />
            <div className="mt-1 text-[12px] opacity-70">
              {f.pngName} {f.pngSize ? mb(f.pngSize) : ''}
            </div>
          </div>
        )}
        <DropZone
          label="PSD download file"
          hint="PSD only"
          accept=".psd"
          onFiles={handlePsd}
          isDark={isDark}
        />
        {f.psd && (
          <div className="flex items-center justify-between gap-2 text-[13px]">
            <span>
              <span className="mr-1 rounded-full bg-black/10 px-2 py-[2px] text-[11px]">PSD</span>
              {f.psd.name}
            </span>
            <span className="text-[12px] opacity-70">{mb(f.psd.size)}</span>
          </div>
        )}
        <DropZone
          label="Gallery images"
          hint="Up to 4"
          accept="image/*"
          multiple
          onFiles={(x) => handleImages(x, true)}
          isDark={isDark}
        />
        {f.gallery.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {f.gallery.map((g, i) => (
              <button
                key={i}
                type="button"
                className={btnCls}
                title="Remove image"
                onClick={() => up({ gallery: f.gallery.filter((_, j) => j !== i) })}
              >
                <img className="h-[36px] w-[48px] rounded object-cover" src={g} alt="" /> ✕
              </button>
            ))}
          </div>
        )}
        {prog !== null && <progress max={100} value={prog} className="w-full accent-[#FEC700]" />}
        {err.file && (
          <div className="text-[12px] text-[#a32020]" role="alert">
            {err.file}
          </div>
        )}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            className={primaryBtnCls}
            disabled={prog !== null}
            onClick={() => save('Published')}
          >
            Publish
          </button>
          <button
            type="button"
            className={btnCls}
            disabled={prog !== null}
            onClick={() => save('Draft')}
          >
            Save as draft
          </button>
        </div>
      </div>
    </div>
  );
}

function PreviewModalBody({ m }) {
  const [cur, setCur] = useState(m.img || art(m.title?.slice(0, 1) || 'J', '#FEC700'));
  const thumbs = [m.img, ...(m.gallery || [])].filter(Boolean);
  return (
    <div className="grid gap-3">
      <img className="aspect-[4/3] w-full rounded-[8px] object-cover bg-[#eee]" src={cur} alt={m.title} />
      {thumbs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {thumbs.map((g, i) => (
            <button key={i} type="button" onClick={() => setCur(g)}>
              <img className="h-[45px] w-[60px] rounded-[6px] object-cover" src={g} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="text-[14px]">{m.description}</div>
      <div className="text-[12px] opacity-70">
        {m.cat} {m.tags ? `· ${m.tags}` : ''} · {m.psd ? m.psd.name : (m.formats || []).join(', ')}
      </div>
    </div>
  );
}

export default function AdminPage({
  theme,
  onToggleTheme,
  allMockups,
  categories,
  links,
  onDataChanged,
}) {
  const isDark = theme === 'dark';
  const [page, setPage] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [log, setLog] = useState(['Loaded live catalog from JABAA API']);
  const [messages, setMessages] = useState([]);
  const [studioName, setStudioName] = useState('JABAA CREATIVITY');
  const [contactEmail, setContactEmail] = useState('');
  const [q, setQ] = useState({ s: '', cat: '', status: '', sort: 'date' });

  const cardCls = isDark
    ? 'rounded-[12px] border border-[#383838] bg-[#1b1b1b] p-[18px] min-w-0'
    : 'rounded-[12px] border border-[#e8e8e8] bg-white p-[18px] min-w-0';
  const inputCls = isDark
    ? 'w-full rounded-[8px] border border-[#383838] bg-[#1b1b1b] px-[11px] py-[9px] text-[#e8e6e3]'
    : 'w-full rounded-[8px] border border-[#ddd] bg-white px-[11px] py-[9px] text-[#252525]';
  const btnCls = isDark
    ? 'cursor-pointer rounded-[8px] border border-[#383838] bg-[#1b1b1b] px-[14px] py-[8px] text-[#e8e6e3] text-[13px]'
    : 'cursor-pointer rounded-[8px] border border-[#ddd] bg-white px-[14px] py-[8px] text-[#252525] text-[13px]';
  const primaryBtnCls = isDark
    ? 'cursor-pointer rounded-[8px] border border-[#FEC700] bg-[#FEC700] px-[14px] py-[8px] text-[#111] font-semibold text-[13px]'
    : 'cursor-pointer rounded-[8px] border border-[#02462E] bg-[#02462E] px-[14px] py-[8px] text-white font-semibold text-[13px]';
  const dangerText = isDark ? 'text-[#ff8a8a]' : 'text-[#a32020]';

  const pushLog = (msg) => {
    setLog((prev) => [msg, ...prev].slice(0, 6));
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Load admin messages & config
  useEffect(() => {
    let active = true;
    Promise.all([api.getMessages().catch(() => ({ messages: [] })), api.getConfig().catch(() => ({}))]).then(
      ([msgRes, cfgRes]) => {
        if (!active) return;
        setMessages(msgRes.messages || []);
        if (cfgRes.name) setStudioName(cfgRes.name);
        if (cfgRes.email) setContactEmail(cfgRes.email);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const totalDownloads = useMemo(
    () => allMockups.reduce((a, m) => a + (m.downloads || 0), 0),
    [allMockups]
  );
  const publishedCount = useMemo(
    () => allMockups.filter((m) => (m.status || 'Published') === 'Published').length,
    [allMockups]
  );
  const unreadCount = useMemo(() => messages.filter((m) => !m.read).length, [messages]);

  const months = useMemo(() => {
    return [...Array(6)].map((_, i) => {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - 5 + i);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleString('en', { month: 'short' });
      const count = allMockups.filter((m) => (m.date || '').startsWith(key)).length;
      return [label, count];
    });
  }, [allMockups]);
  const topMonth = Math.max(1, ...months.map((x) => x[1]));

  const shownMockups = useMemo(() => {
    const s = q.s.toLowerCase();
    return allMockups
      .filter((m) => {
        const matchS = !s || `${m.title} ${m.tags || ''} ${m.cat}`.toLowerCase().includes(s);
        const matchCat = !q.cat || m.cat === q.cat;
        const status = m.status || 'Published';
        const matchStatus = !q.status || status === q.status;
        return matchS && matchCat && matchStatus;
      })
      .sort((a, b) => {
        if (q.sort === 'dl') return (b.downloads || 0) - (a.downloads || 0);
        if (q.sort === 'title') return a.title.localeCompare(b.title);
        return (b.date || '').localeCompare(a.date || '') || b.id - a.id;
      });
  }, [allMockups, q]);

  const handleSaveMockup = async (form) => {
    try {
      if (form.id) {
        await api.updateMockup(form.id, form);
        pushLog(`Updated “${form.title}”`);
      } else {
        await api.createMockup(form);
        pushLog(`Added “${form.title}”`);
      }
      setModal(null);
      setPage('mockups');
      onDataChanged?.();
    } catch (err) {
      setToast(err.message || 'Failed to save mockup');
    }
  };

  const confirmDialog = (text, onConfirm) => {
    setModal({
      title: 'Please confirm',
      body: (
        <div className="grid gap-3">
          <p className="m-0">{text}</p>
          <div className="flex gap-2">
            <button type="button" className={`${btnCls} ${dangerText}`} onClick={onConfirm}>
              Delete
            </button>
            <button type="button" className={btnCls} onClick={() => setModal(null)}>
              Cancel
            </button>
          </div>
        </div>
      ),
    });
  };

  const handleDeleteMockup = (m) => {
    confirmDialog(`Delete “${m.title}”?`, async () => {
      try {
        await api.deleteMockup(m.id);
        pushLog(`Deleted “${m.title}”`);
        setModal(null);
        onDataChanged?.();
      } catch (err) {
        setToast(err.message || 'Failed to delete mockup');
      }
    });
  };

  const openCategoryModal = (oldName = '') => {
    let inputVal = oldName;
    setModal({
      title: oldName ? 'Edit category' : 'Create category',
      body: (
        <div className="grid gap-3">
          <label className="grid gap-[5px] font-semibold">
            Name
            <input
              className={inputCls}
              defaultValue={oldName}
              onChange={(e) => {
                inputVal = e.target.value;
              }}
            />
          </label>
          <button
            type="button"
            className={primaryBtnCls}
            onClick={async () => {
              const name = inputVal.trim();
              if (!name) return setToast('Enter a category name.');
              try {
                if (oldName) {
                  await api.renameCategory(oldName, name);
                  pushLog(`Renamed category to “${name}”`);
                } else {
                  await api.createCategory(name);
                  pushLog(`Created category “${name}”`);
                }
                setModal(null);
                onDataChanged?.();
              } catch (err) {
                setToast(err.message || 'Failed to save category');
              }
            }}
          >
            Save category
          </button>
        </div>
      ),
    });
  };

  const handleDeleteCategory = (name) => {
    const count = allMockups.filter((m) => m.cat === name).length;
    if (count > 0) return setToast('Move or delete its mockups first.');
    confirmDialog(`Delete “${name}”?`, async () => {
      try {
        await api.deleteCategory(name);
        pushLog(`Deleted category “${name}”`);
        setModal(null);
        onDataChanged?.();
      } catch (err) {
        setToast(err.message || 'Failed to delete category');
      }
    });
  };

  const openMessageModal = async (m) => {
    if (!m.read) {
      try {
        await api.markMessage(m.id, true);
        setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, read: true } : x)));
      } catch {
        // ignore
      }
    }
    setModal({
      title: m.name,
      body: (
        <div className="grid gap-3">
          <div className="text-[12px] opacity-70">
            {m.email} · {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : ''}
          </div>
          <p className="m-0 whitespace-pre-wrap break-words">{m.msg}</p>
          <div className="flex flex-wrap gap-2">
            <a
              className={`${btnCls} no-underline`}
              href={`mailto:${encodeURIComponent(m.email).replace('%40', '@')}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Reply by email
            </a>
            <button
              type="button"
              className={btnCls}
              onClick={async () => {
                try {
                  await api.markMessage(m.id, false);
                  setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, read: false } : x)));
                  setModal(null);
                } catch {
                  // ignore
                }
              }}
            >
              Mark unread
            </button>
            <button
              type="button"
              className={`${btnCls} ${dangerText}`}
              onClick={() =>
                confirmDialog(`Delete the message from ${m.name}?`, async () => {
                  try {
                    await api.deleteMessage(m.id);
                    setMessages((prev) => prev.filter((x) => x.id !== m.id));
                    pushLog('Message deleted');
                    setModal(null);
                  } catch {
                    setToast('Failed to delete message');
                  }
                })
              }
            >
              Delete
            </button>
          </div>
        </div>
      ),
    });
  };

  const handleSaveSettings = async () => {
    try {
      await api.updateConfig({ name: studioName, email: contactEmail, links });
      pushLog('Studio settings saved');
    } catch {
      setToast('Failed to save settings');
    }
  };

  const renderTable = (list, actions = false) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse whitespace-nowrap text-[14px]">
        <thead>
          <tr>
            {['Preview', 'Title', 'Category', 'Status', 'Downloads'].map((t) => (
              <th
                key={t}
                className={`border-b p-[10px] text-left font-medium opacity-70 ${
                  isDark ? 'border-[#333]' : 'border-[#eee]'
                }`}
              >
                {t}
              </th>
            ))}
            {actions && (
              <th
                className={`border-b p-[10px] text-left font-medium opacity-70 ${
                  isDark ? 'border-[#333]' : 'border-[#eee]'
                }`}
              >
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {list.map((m) => {
            const status = m.status || 'Published';
            const thumb = m.img || art(m.title?.slice(0, 1) || 'J', m.c || '#FEC700');
            return (
              <tr key={m.id}>
                <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                  <img
                    className="h-[45px] w-[60px] rounded-[6px] bg-[#eee] object-cover"
                    src={thumb}
                    alt=""
                  />
                </td>
                <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                  {m.title}
                </td>
                <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                  {m.cat}
                </td>
                <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                  <span
                    className="rounded-full px-[9px] py-[3px] text-[12px]"
                    style={{
                      background:
                        status === 'Published'
                          ? isDark
                            ? '#FEC700'
                            : '#fff0b8'
                          : isDark
                          ? '#333'
                          : '#eee',
                      color: status === 'Published' ? '#111' : undefined,
                    }}
                  >
                    {status}
                  </span>
                </td>
                <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                  {m.downloads || 0}
                </td>
                {actions && (
                  <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        className={btnCls}
                        onClick={() =>
                          setModal({ title: m.title, body: <PreviewModalBody m={m} /> })
                        }
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        className={btnCls}
                        onClick={() =>
                          setModal({
                            title: 'Edit mockup',
                            wide: true,
                            body: (
                              <MockupForm
                                item={m}
                                categories={categories}
                                onSave={handleSaveMockup}
                                isDark={isDark}
                                cardCls={cardCls}
                                inputCls={inputCls}
                                btnCls={btnCls}
                                primaryBtnCls={primaryBtnCls}
                              />
                            ),
                          })
                        }
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`${btnCls} ${dangerText}`}
                        onClick={() => handleDeleteMockup(m)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {!list.length && (
        <p className="mt-3 text-[12px] opacity-70">
          No mockups match. Change the filters or add a mockup.
        </p>
      )}
    </div>
  );

  let body;
  if (page === 'dashboard') {
    body = (
      <>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-[14px]">
          {[
            ['Total mockups', allMockups.length],
            ['Published', publishedCount],
            ['Drafts', allMockups.length - publishedCount],
            ['Categories', categories.length],
            ['Downloads', totalDownloads],
          ].map(([label, value]) => (
            <div className={cardCls} key={label}>
              <div className="text-[12px] opacity-70">{label}</div>
              <div
                className="text-[30px] font-bold"
                style={{ color: isDark ? '#fff' : '#02462E' }}
              >
                {value}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-[18px]">
          <div className={cardCls}>
            <h2
              className="mb-3 text-[16px] font-bold"
              style={{ color: isDark ? '#fff' : '#02462E' }}
            >
              Uploads, last 6 months
            </h2>
            <div className="flex h-[170px] items-end gap-[10px]">
              {months.map(([label, count], idx) => (
                <div key={label} className="flex-1 text-center">
                  <small className="block text-[11px]">{count}</small>
                  <span
                    className="block rounded-t-[5px]"
                    style={{
                      height: `${(count / topMonth) * 120 + 4}px`,
                      background:
                        idx === months.length - 1
                          ? isDark
                            ? '#fff'
                            : '#FEC700'
                          : isDark
                          ? '#FEC700'
                          : '#02462E',
                    }}
                  />
                  <small className="block text-[11px] opacity-70">{label}</small>
                </div>
              ))}
            </div>
          </div>

          <div className={cardCls}>
            <h2
              className="mb-3 text-[16px] font-bold"
              style={{ color: isDark ? '#fff' : '#02462E' }}
            >
              Recent activity
            </h2>
            <div className="grid gap-2 text-[13px]">
              {log.map((entry, idx) => (
                <p key={idx} className="m-0">
                  {entry}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className={cardCls}>
          <h2
            className="mb-3 text-[16px] font-bold"
            style={{ color: isDark ? '#fff' : '#02462E' }}
          >
            Recently added
          </h2>
          {renderTable([...allMockups].sort((a, b) => b.id - a.id).slice(0, 4), false)}
        </div>
      </>
    );
  } else if (page === 'mockups') {
    body = (
      <div className={cardCls}>
        <div className="mb-3 flex flex-wrap items-center gap-[10px]">
          <input
            className={`${inputCls} flex-1 min-w-[200px]`}
            style={{ width: 'auto' }}
            placeholder="Search title or tag"
            value={q.s}
            onChange={(e) => setQ((p) => ({ ...p, s: e.target.value }))}
          />
          <select
            className={inputCls}
            style={{ width: 'auto' }}
            value={q.cat}
            onChange={(e) => setQ((p) => ({ ...p, cat: e.target.value }))}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            className={inputCls}
            style={{ width: 'auto' }}
            value={q.status}
            onChange={(e) => setQ((p) => ({ ...p, status: e.target.value }))}
          >
            <option value="">All statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
          <select
            className={inputCls}
            style={{ width: 'auto' }}
            value={q.sort}
            onChange={(e) => setQ((p) => ({ ...p, sort: e.target.value }))}
          >
            <option value="date">Newest</option>
            <option value="dl">Most downloaded</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
        {renderTable(shownMockups, true)}
      </div>
    );
  } else if (page === 'add') {
    body = (
      <MockupForm
        categories={categories}
        onSave={handleSaveMockup}
        isDark={isDark}
        cardCls={cardCls}
        inputCls={inputCls}
        btnCls={btnCls}
        primaryBtnCls={primaryBtnCls}
      />
    );
  } else if (page === 'categories') {
    body = (
      <>
        <div>
          <button type="button" className={primaryBtnCls} onClick={() => openCategoryModal('')}>
            Create category
          </button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-[14px]">
          {categories.map((cat, idx) => {
            const count = allMockups.filter((m) => m.cat === cat).length;
            return (
              <div className={cardCls} key={cat}>
                <img
                  className="mb-3 aspect-[4/3] w-full rounded-[8px] object-cover"
                  src={art(cat.slice(0, 1), idx % 2 ? '#02462E' : '#FEC700')}
                  alt={cat}
                />
                <h2
                  className="text-[16px] font-bold"
                  style={{ color: isDark ? '#fff' : '#02462E' }}
                >
                  {cat}
                </h2>
                <div className="text-[12px] opacity-70">{cat} mockups</div>
                <p className="my-2 text-[13px]">
                  {count} mockup{count === 1 ? '' : 's'}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={btnCls}
                    onClick={() => openCategoryModal(cat)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={`${btnCls} ${dangerText}`}
                    onClick={() => handleDeleteCategory(cat)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  } else if (page === 'downloads') {
    body = (
      <div className={cardCls}>
        <h2
          className="mb-3 text-[16px] font-bold"
          style={{ color: isDark ? '#fff' : '#02462E' }}
        >
          {totalDownloads} total downloads
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-[14px]">
            <thead>
              <tr>
                {['Mockup', 'PSD file', 'Size', 'Downloads'].map((t) => (
                  <th
                    key={t}
                    className={`border-b p-[10px] text-left font-medium opacity-70 ${
                      isDark ? 'border-[#333]' : 'border-[#eee]'
                    }`}
                  >
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...allMockups]
                .sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
                .map((m) => (
                  <tr key={m.id}>
                    <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                      {m.title}
                    </td>
                    <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                      {m.psd ? m.psd.name : m.formats?.includes('PSD') ? `jabaa-${m.id}.psd` : 'No PSD yet'}
                    </td>
                    <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                      {m.psd?.size ? mb(m.psd.size) : '—'}
                    </td>
                    <td className={`border-b p-[10px] ${isDark ? 'border-[#333]' : 'border-[#eee]'}`}>
                      {m.downloads || 0}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  } else if (page === 'messages') {
    body = (
      <div className={cardCls}>
        {messages.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => openMessageModal(m)}
            className={`${btnCls} mb-2 block w-full text-left`}
            style={{
              fontWeight: m.read ? 400 : 700,
              borderLeft: m.read ? undefined : '5px solid #FEC700',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span>{m.name}</span>
              <span className="text-[12px] opacity-70">
                {m.read ? '' : 'New · '}
                {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : ''}
              </span>
            </div>
            <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px] opacity-80">
              {m.msg}
            </div>
          </button>
        ))}
        {!messages.length && <p className="m-0 text-[12px] opacity-70">No messages yet.</p>}
      </div>
    );
  } else if (page === 'settings') {
    body = (
      <div className={`${cardCls} grid max-w-[480px] gap-4`}>
        <label className="grid gap-[5px] font-semibold">
          Studio name
          <input
            className={inputCls}
            value={studioName}
            onChange={(e) => setStudioName(e.target.value)}
          />
        </label>
        <label className="grid gap-[5px] font-semibold">
          Contact email
          <input
            type="email"
            className={inputCls}
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
          />
        </label>
        <div className="flex gap-2">
          <button type="button" className={primaryBtnCls} onClick={handleSaveSettings}>
            Save settings
          </button>
          <a href="#" className={`${btnCls} no-underline`}>
            Back to site
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-[14px] leading-normal"
      style={{
        background: isDark ? '#111' : '#F5F5F5',
        color: isDark ? '#e8e6e3' : '#252525',
      }}
    >
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-[232px] px-[14px] py-6 transition-transform duration-200 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full min-[901px]:translate-x-0'
        }`}
        style={{ background: isDark ? '#02331f' : '#02462E' }}
      >
        <b className="block px-[10px] pb-[22px] tracking-[0.04em] text-white">
          JABAA <i className="not-italic text-[#FEC700]">CREATIVITY</i>
        </b>
        <nav className="grid gap-1">
          {Object.entries(PAGES).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPage(key);
                setMenuOpen(false);
              }}
              className="block w-full cursor-pointer rounded-[8px] px-3 py-[10px] text-left text-[14px]"
              style={{
                background: page === key ? '#FEC700' : 'transparent',
                color: page === key ? '#111' : '#bbb',
                fontWeight: page === key ? 600 : 400,
                border: 'none',
              }}
            >
              {label}
              {key === 'messages' && unreadCount > 0 ? ` (${unreadCount} new)` : ''}
            </button>
          ))}
          <a
            href="#"
            className="mt-4 block rounded-[8px] border border-white/20 px-3 py-[10px] text-[13px] text-white/80 no-underline hover:bg-white/10"
          >
            ← View live site
          </a>
        </nav>
      </aside>

      {menuOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 min-[901px]:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="min-[901px]:ml-[232px]">
        <header
          className="flex items-center justify-between gap-3 border-b px-4 py-[10px] min-[901px]:px-7 min-[901px]:py-3"
          style={{
            background: isDark ? '#1b1b1b' : '#fff',
            borderColor: isDark ? '#383838' : '#e6e6e6',
          }}
        >
          <button
            type="button"
            aria-label="Menu"
            className={`${btnCls} min-[901px]:hidden`}
            onClick={() => setMenuOpen(true)}
          >
            ☰
          </button>
          <h1
            className="m-0 text-[22px] font-bold tracking-[-0.02em] min-[901px]:text-[26px]"
            style={{ color: isDark ? '#fff' : '#02462E' }}
          >
            {PAGES[page]}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <a href="#home" className={`${btnCls} no-underline`}>
              ← View site
            </a>
            <button type="button" className={btnCls} onClick={onToggleTheme}>
              {isDark ? '☀ Light' : '☾ Dark'}
            </button>
            <select
              className={inputCls}
              style={{ width: 'auto' }}
              aria-label="Account"
              value=""
              onChange={(e) => {
                if (e.target.value) setPage(e.target.value);
              }}
            >
              <option value="" disabled>
                Admin
              </option>
              <option value="settings">Settings</option>
              <option value="add">New mockup</option>
            </select>
          </div>
        </header>

        <div className="grid gap-[18px] p-4 min-[901px]:p-7">{body}</div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/55 p-4">
          <div
            role="dialog"
            className={`${cardCls} grid max-h-[90vh] gap-3 overflow-auto`}
            style={{ width: modal.wide ? 'min(860px, 100%)' : 'min(480px, 100%)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                className="m-0 text-[16px] font-bold"
                style={{ color: isDark ? '#fff' : '#02462E' }}
              >
                {modal.title}
              </h2>
              <button
                type="button"
                aria-label="Close"
                className={btnCls}
                onClick={() => setModal(null)}
              >
                ✕
              </button>
            </div>
            {modal.body}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 rounded-[8px] border-l-4 border-[#FEC700] px-[18px] py-3 text-white shadow-lg"
          style={{ background: isDark ? '#2a2a2a' : '#02462E' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
