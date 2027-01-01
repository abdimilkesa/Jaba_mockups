import { useEffect, useMemo, useState } from 'react';
import { api } from '../utils/api.js';

const PAGE_META = {
  overview: ['Overview', 'Dashboard / Overview'],
  studio: ['JABAA Studio', 'Independent Graphic-Design Projects'],
  categories: ['Mockup Categories', 'Hierarchical Parent & Subcategory Manager'],
  mockups: ['Mockup Gallery', 'Browse, Filter & Manage Mockups'],
  'scene-kit': ['Scene Creator Kit', 'Individual Reusable Scene Assets'],
  assets: ['Digital Assets', 'Centralized File Repository'],
  downloads: ['Downloads', 'Download Statistics & History'],
  users: ['Users', 'Registered Accounts & Activity'],
  analytics: ['Analytics', 'Performance & Trends'],
  messages: ['Messages', 'Client & User Inquiries'],
  website: ['Website Management', 'Homepage, Banners & Navigation'],
  settings: ['Settings', 'Admin Profile, Theme & Security'],
};

const NAV_GROUPS = [
  {
    title: 'Main',
    items: [['overview', 'Overview', 'layout']],
  },
  {
    title: 'Independent Studio',
    items: [['studio', 'JABAA Studio', 'sparkles']],
  },
  {
    title: 'Mockups & Assets',
    items: [
      ['categories', 'Mockup Categories', 'folderTree'],
      ['mockups', 'Mockup Gallery', 'images'],
      ['scene-kit', 'Scene Creator Kit', 'box'],
      ['assets', 'Digital Assets', 'hardDrive'],
    ],
  },
  {
    title: 'Operations',
    items: [
      ['downloads', 'Downloads', 'download'],
      ['users', 'Users', 'users'],
      ['analytics', 'Analytics', 'barChart'],
      ['messages', 'Messages', 'message'],
    ],
  },
  {
    title: 'System',
    items: [
      ['website', 'Website Management', 'globe'],
      ['settings', 'Settings', 'settings'],
    ],
  },
];

const INITIAL_STUDIO_PROJECTS = [
  { id: 'sp-1', title: 'Apex Coffee Rebrand', category: 'Logos & Branding', status: 'Published', featured: true, png: true, psd: true, downloads: 1240, date: '2026-12-18', color: 'from-amber-500 to-orange-600' },
  { id: 'sp-2', title: 'Minimalist Annual Report', category: 'Books & Posters', status: 'Published', featured: true, png: true, psd: true, downloads: 890, date: '2026-12-11', color: 'from-emerald-500 to-teal-600' },
  { id: 'sp-3', title: 'Vanguard Music Festival Flyer', category: 'Flyers & Brochures', status: 'Published', featured: false, png: true, psd: true, downloads: 642, date: '2026-12-04', color: 'from-indigo-500 to-purple-600' },
  { id: 'sp-4', title: 'Monolith Luxury Business Cards', category: 'Business Cards', status: 'Draft', featured: false, png: true, psd: false, downloads: 0, date: '2026-12-27', color: 'from-zinc-600 to-zinc-800' },
  { id: 'sp-5', title: 'Solstice Outdoor Signage System', category: 'Outdoor Signs', status: 'Published', featured: false, png: true, psd: true, downloads: 418, date: '2026-11-29', color: 'from-rose-500 to-pink-600' },
  { id: 'sp-6', title: 'Kora Botanical Stationery Kit', category: 'Stationery', status: 'Published', featured: true, png: true, psd: true, downloads: 1105, date: '2026-11-22', color: 'from-lime-500 to-green-600' },
];

const INITIAL_HIERARCHY = [
  {
    id: 'cat-1',
    name: 'Packaging',
    desc: 'Product packaging, bottles, boxes, and pouches.',
    subcategories: [
      { id: 'sub-1', name: 'Bottles' },
      { id: 'sub-2', name: 'Jars' },
      { id: 'sub-3', name: 'Boxes' },
      { id: 'sub-4', name: 'Bags & Pouches' },
      { id: 'sub-5', name: 'Cans' },
      { id: 'sub-6', name: 'Tubes' },
      { id: 'sub-7', name: 'Candles' },
    ],
  },
  {
    id: 'cat-2',
    name: 'JABAA Urban',
    desc: 'Outdoor advertising, billboards, and street displays.',
    subcategories: [
      { id: 'sub-8', name: 'Billboards' },
      { id: 'sub-9', name: 'Banners' },
      { id: 'sub-10', name: 'Posters' },
      { id: 'sub-11', name: 'Flags' },
      { id: 'sub-12', name: 'Signboards' },
      { id: 'sub-13', name: 'Stickers' },
      { id: 'sub-14', name: 'A-stands' },
      { id: 'sub-15', name: 'Displays' },
    ],
  },
  {
    id: 'cat-3',
    name: 'JABAA Simple',
    desc: 'Clean minimalist and photo-based compositions.',
    subcategories: [
      { id: 'sub-16', name: 'Minimal Compositions' },
      { id: 'sub-17', name: 'Photo-based Mockups' },
      { id: 'sub-18', name: 'Other creative compositions' },
    ],
  },
  {
    id: 'cat-4',
    name: 'Scene Creator Kit',
    desc: 'Individual reusable objects for custom studio scenes.',
    subcategories: [
      { id: 'sub-19', name: '3D Podiums' },
      { id: 'sub-20', name: 'Plants' },
      { id: 'sub-21', name: 'Geometric Objects' },
      { id: 'sub-22', name: 'Decorative Props' },
      { id: 'sub-23', name: 'Background Textures' },
      { id: 'sub-24', name: 'Other Scene Elements' },
    ],
  },
];

const INITIAL_SCENE_ASSETS = [
  { id: 'sc-1', name: 'Marble Arch Podium', type: '3D Podiums', png: true, psd: true, zip: true, downloads: 1420, size: '18.4 MB' },
  { id: 'sc-2', name: 'Monstera Leaf Shadow Pack', type: 'Plants', png: true, psd: false, zip: true, downloads: 2310, size: '24.1 MB' },
  { id: 'sc-3', name: 'Brushed Brass Sphere', type: 'Geometric Objects', png: true, psd: true, zip: false, downloads: 860, size: '9.8 MB' },
  { id: 'sc-4', name: 'Travertine Stone Texture', type: 'Background Textures', png: true, psd: true, zip: true, downloads: 1750, size: '42.0 MB' },
];

const INITIAL_USERS = [
  { id: 'u-1', name: 'Abebe Kebede', email: 'abebe@studioeth.com', joined: '2026-08-12', downloads: 64, status: 'Active' },
  { id: 'u-2', name: 'Sara Tadesse', email: 'sara.t@designhub.io', joined: '2026-09-24', downloads: 42, status: 'Active' },
  { id: 'u-3', name: 'Liam Vance', email: 'liam@vancecreative.com', joined: '2026-10-03', downloads: 19, status: 'Active' },
  { id: 'u-4', name: 'Mina Park', email: 'mina@parkbranding.kr', joined: '2026-11-15', downloads: 3, status: 'Inactive' },
];

const GRADIENTS = [
  'from-amber-600 to-yellow-500',
  'from-slate-600 to-slate-800',
  'from-stone-500 to-amber-700',
  'from-zinc-500 to-neutral-700',
  'from-emerald-600 to-teal-700',
  'from-sky-500 to-blue-700',
];

function Icon({ name, className = 'w-4 h-4' }) {
  const paths = {
    layout: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    sparkles: <><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" /></>,
    folderTree: <><path d="M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z" /><path d="M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z" /><path d="M3 5v14a2 2 0 0 0 2 2h3M3 12h5" /></>,
    folder: <><path d="M3 7h6l2 2h10v10H3Z" /></>,
    folderPlus: <><path d="M3 7h6l2 2h10v10H3Z" /><path d="M12 12v4M10 14h4" /></>,
    images: <><rect x="3" y="4" width="18" height="14" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m21 14-5-5-6 6-2-2-5 5" /></>,
    box: <><path d="M21 8 12 3 3 8l9 5 9-5Z" /><path d="m3 8 9 5 9-5v8l-9 5-9-5Z" /><path d="M12 13v8" /></>,
    hardDrive: <><rect x="3" y="12" width="18" height="8" rx="2" /><path d="M5 12 7 5h10l2 7" /><path d="M7 16h.01M11 16h.01" /></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    barChart: <><path d="M3 3v18h18" /><path d="M8 17v-5M13 17V8M18 17v-9" /></>,
    message: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9A1.7 1.7 0 0 0 21 10h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5M12 3v12" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2m-7.07-14.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2m-14.07 7.07 1.41-1.41M17.66 6.34l1.41-1.41" /></>,
    moon: <><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    x: <><path d="M18 6 6 18M6 6l12 12" /></>,
    collapse: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18m7-12-3 3 3 3" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    trash: <><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
    checkCircle: <><circle cx="12" cy="12" r="9" /><path d="m9 12 2 2 4-4" /></>,
    chevronDown: <><path d="m6 9 6 6 6-6" /></>,
    chevronRight: <><path d="m9 18 6-6-6-6" /></>,
    imagePlus: <><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7" /><path d="M16 5h6M19 2v6" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name] || paths.layout}
    </svg>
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

  const palette = isDark
    ? {
        bgApp: '#0A0A0A',
        bgSurface: '#141414',
        bgSurface2: '#1E1E1E',
        border: '#2A2A2A',
        textPrimary: '#F8FAFC',
        textMuted: '#A1A1AA',
        accent: '#FACC15',
        accentSoft: 'rgba(250, 204, 21, 0.14)',
        accentText: '#0A0A0A',
      }
    : {
        bgApp: '#F8FAFC',
        bgSurface: '#FFFFFF',
        bgSurface2: '#F1F5F9',
        border: '#E2E8F0',
        textPrimary: '#0F172A',
        textMuted: '#64748B',
        accent: '#22C55E',
        accentSoft: 'rgba(34, 197, 94, 0.12)',
        accentText: '#FFFFFF',
      };

  const [page, setPage] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [studioFilter, setStudioFilter] = useState('All');
  const [mockupParentFilter, setMockupParentFilter] = useState('All');
  const [expandedCategories, setExpandedCategories] = useState(['cat-1', 'cat-2', 'cat-3', 'cat-4']);
  const [studioProjects, setStudioProjects] = useState(INITIAL_STUDIO_PROJECTS);
  const [hierarchy, setHierarchy] = useState(INITIAL_HIERARCHY);
  const [sceneAssets] = useState(INITIAL_SCENE_ASSETS);
  const [users] = useState(INITIAL_USERS);
  const [messages, setMessages] = useState([]);
  const [studioName, setStudioName] = useState('JABAA CREATIVITY');
  const [contactEmail, setContactEmail] = useState('');
  const [activity, setActivity] = useState([
    { action: 'Published mockup "Frosted Amber Dropper Bottle"', time: '14 mins ago' },
    { action: 'Added subcategory "Candles" under Packaging', time: '2 hours ago' },
    { action: 'Updated JABAA Studio project "Apex Coffee Rebrand"', time: '5 hours ago' },
    { action: 'Uploaded 4K Travertine Stone Texture to Scene Creator Kit', time: 'Yesterday' },
  ]);
  const [toasts, setToasts] = useState([]);
  const [genericModal, setGenericModal] = useState(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizard, setWizard] = useState({
    step: 1,
    parentId: 'cat-1',
    subName: '',
    title: '',
    desc: '',
    files: ['preview-main.png', 'mockup-source.psd'],
  });
  const [quickSubInput, setQuickSubInput] = useState('');

  const showToast = (msg) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getMessages().catch(() => ({ messages: [] })),
      api.getConfig().catch(() => ({})),
    ]).then(([msgRes, cfgRes]) => {
      if (!active) return;
      setMessages(msgRes.messages || []);
      if (cfgRes.name) setStudioName(cfgRes.name);
      if (cfgRes.email) setContactEmail(cfgRes.email);
    });
    return () => {
      active = false;
    };
  }, []);

  const surfaceStyle = { backgroundColor: palette.bgSurface, border: `1px solid ${palette.border}` };
  const surface2Style = { backgroundColor: palette.bgSurface2, border: `1px solid ${palette.border}` };
  const accentBtnStyle = { backgroundColor: palette.accent, color: palette.accentText, fontWeight: 600 };
  const accentSoftStyle = { backgroundColor: palette.accentSoft, color: palette.accent };

  const totalDownloads = useMemo(() => {
    const s = studioProjects.reduce((acc, p) => acc + p.downloads, 0);
    const m = allMockups.reduce((acc, x) => acc + (x.downloads || 0), 0);
    const a = sceneAssets.reduce((acc, x) => acc + x.downloads, 0);
    return s + m + a;
  }, [studioProjects, allMockups, sceneAssets]);

  const publishedCount = useMemo(() => {
    const s = studioProjects.filter((p) => p.status === 'Published').length;
    const m = allMockups.filter((x) => (x.status || 'Published') === 'Published').length;
    return s + m;
  }, [studioProjects, allMockups]);

  const unreadCount = useMemo(() => messages.filter((m) => !m.read).length, [messages]);

  const kpiCard = (label, value, icon, sub) => (
    <div key={label} className="flex flex-col justify-between rounded-2xl p-5" style={surfaceStyle}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium" style={{ color: palette.textMuted }}>{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={accentSoftStyle}>
          <Icon name={icon} className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-3">
        <div className="text-2xl font-extrabold tracking-tight">{value}</div>
        <div className="mt-0.5 text-[11px]" style={{ color: palette.textMuted }}>{sub}</div>
      </div>
    </div>
  );

  const navigate = (nextPage) => {
    setPage(nextPage);
    setMobileOpen(false);
  };

  const openWizard = () => {
    setWizard({
      step: 1,
      parentId: hierarchy[0]?.id || '',
      subName: '',
      title: '',
      desc: '',
      files: ['preview-main.png', 'mockup-source.psd'],
    });
    setQuickSubInput('');
    setWizardOpen(true);
  };

  const finishWizard = async (status) => {
    const parent = hierarchy.find((c) => c.id === wizard.parentId);
    const catName = parent ? parent.name : categories[0] || 'Logo';
    const title = wizard.title.trim() || 'New Studio Mockup';
    try {
      await api.createMockup({
        title,
        description: wizard.desc || `High-resolution ${wizard.subName || catName} mockup.`,
        cat: categories.includes(catName) ? catName : categories[0] || 'Logo',
        tags: wizard.subName || catName,
        status,
        formats: ['PNG', 'PSD'],
        premium: 0,
      });
      setActivity((prev) => [{ action: `Published mockup "${title}"`, time: 'Just now' }, ...prev.slice(0, 5)]);
      showToast(`Mockup saved as ${status}!`);
      onDataChanged?.();
      setWizardOpen(false);
      navigate('mockups');
    } catch {
      showToast(`Mockup saved as ${status} (preview).`);
      setWizardOpen(false);
      navigate('mockups');
    }
  };

  const handleSaveSettings = async () => {
    try {
      await api.updateConfig({ name: studioName, email: contactEmail, links });
      showToast('Settings saved.');
    } catch {
      showToast('Failed to save settings.');
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl p-6 md:flex-row md:items-center" style={surfaceStyle}>
        <div>
          <h2 className="text-xl font-bold">Welcome back, Creative Director</h2>
          <p className="mt-1 text-sm" style={{ color: palette.textMuted }}>
            Manage JABAA Studio originals, hierarchical mockup categories, and Scene Creator Kit assets in one workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setGenericModal({ type: 'studio' })}
            className="rounded-lg px-4 py-2 text-sm font-medium"
            style={surface2Style}
          >
            + Studio Project
          </button>
          <button
            type="button"
            onClick={openWizard}
            className="rounded-lg px-4 py-2 text-sm transition hover:-translate-y-0.5"
            style={accentBtnStyle}
          >
            + Upload Mockup
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCard('Studio Projects', studioProjects.length, 'sparkles', '+2 this month')}
        {kpiCard('Total Mockups', allMockups.length, 'images', `Across ${hierarchy.length} categories`)}
        {kpiCard('Published Items', publishedCount, 'checkCircle', 'Live on platform')}
        {kpiCard('Total Downloads', totalDownloads.toLocaleString(), 'download', '+18.4% vs last mo')}
        {kpiCard('Registered Users', (users.length * 340).toLocaleString(), 'users', '+42 this week')}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl p-6 lg:col-span-2" style={surfaceStyle}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold">Download Analytics</h3>
              <p className="text-xs" style={{ color: palette.textMuted }}>
                Monthly downloads across Studio, Mockups &amp; Scene Kit
              </p>
            </div>
            <span className="rounded-full px-2.5 py-1 text-xs font-semibold" style={accentSoftStyle}>
              Last 6 Months
            </span>
          </div>
          <div className="flex h-56 w-full items-end gap-4 px-2 pt-6">
            {[
              { label: 'Jul', val: 48 },
              { label: 'Aug', val: 62 },
              { label: 'Sep', val: 58 },
              { label: 'Oct', val: 76 },
              { label: 'Nov', val: 88 },
              { label: 'Dec', val: 100 },
            ].map((b) => (
              <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div
                  className="w-full rounded-t-lg transition-all hover:opacity-80"
                  style={{ height: `${b.val}%`, background: palette.accent }}
                />
                <span className="text-xs font-medium" style={{ color: palette.textMuted }}>
                  {b.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl p-6" style={surfaceStyle}>
          <h3 className="mb-4 font-bold">Recent Admin Activity</h3>
          <div className="space-y-4">
            {activity.map((a, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: palette.accent }} />
                <div>
                  <p className="text-sm leading-snug">{a.action}</p>
                  <span className="text-[11px]" style={{ color: palette.textMuted }}>{a.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl p-6" style={surfaceStyle}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold">Recent JABAA Studio Projects</h3>
          <button
            type="button"
            onClick={() => navigate('studio')}
            className="text-xs font-semibold"
            style={{ color: palette.accent }}
          >
            View all →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {studioProjects.slice(0, 3).map((p) => (
            <div key={p.id} className="overflow-hidden rounded-xl" style={surface2Style}>
              <div className={`flex h-32 items-end justify-between bg-gradient-to-br p-4 ${p.color}`}>
                <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                  {p.category}
                </span>
                <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                  {p.status}
                </span>
              </div>
              <div className="p-4">
                <div className="text-sm font-semibold">{p.title}</div>
                <div className="mt-1 flex items-center justify-between text-xs" style={{ color: palette.textMuted }}>
                  <span>{p.downloads.toLocaleString()} downloads</span>
                  <span>{p.png ? 'PNG' : ''} {p.psd ? '• PSD' : ''}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStudio = () => {
    const filtered = studioProjects.filter((p) => {
      const matchSearch =
        !search || `${p.title} ${p.category}`.toLowerCase().includes(search.toLowerCase());
      const matchStatus = studioFilter === 'All' || p.status === studioFilter;
      return matchSearch && matchStatus;
    });
    return (
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <span>JABAA Studio</span>
              <span className="rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider" style={accentSoftStyle}>
                Independent
              </span>
            </h2>
            <p className="text-sm" style={{ color: palette.textMuted }}>
              Original completed graphic-design projects (Logos, Flyers, Books, Stationery, Outdoor Signs).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGenericModal({ type: 'studio' })}
            className="flex items-center gap-1.5 self-start rounded-lg px-4 py-2 text-sm"
            style={accentBtnStyle}
          >
            <Icon name="plus" className="h-4 w-4" /> Create Project
          </button>
        </div>

        <div className="flex gap-2">
          {['All', 'Published', 'Draft'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStudioFilter(st)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold"
              style={studioFilter === st ? accentBtnStyle : surface2Style}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <div key={p.id} className="flex flex-col overflow-hidden rounded-2xl" style={surfaceStyle}>
              <div className={`flex h-44 flex-col justify-between bg-gradient-to-br p-4 ${p.color}`}>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                    {p.category}
                  </span>
                  {p.featured && (
                    <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-black">
                      Featured
                    </span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  {p.png && <span className="rounded bg-white/90 px-2 py-0.5 text-[10px] font-bold text-black">PNG</span>}
                  {p.psd && <span className="rounded bg-white/90 px-2 py-0.5 text-[10px] font-bold text-black">PSD</span>}
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold">{p.title}</h3>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={p.status === 'Published' ? accentSoftStyle : surface2Style}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs" style={{ color: palette.textMuted }}>
                    {p.downloads.toLocaleString()} downloads • Added {p.date}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t pt-3" style={{ borderColor: palette.border }}>
                  <button
                    type="button"
                    onClick={() => {
                      setStudioProjects((prev) =>
                        prev.map((x) =>
                          x.id === p.id ? { ...x, status: x.status === 'Published' ? 'Draft' : 'Published' } : x
                        )
                      );
                      showToast(`Project marked as ${p.status === 'Published' ? 'Draft' : 'Published'}`);
                    }}
                    className="text-xs font-medium hover:underline"
                  >
                    {p.status === 'Published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudioProjects((prev) => prev.filter((x) => x.id !== p.id));
                      showToast('Project deleted.');
                    }}
                    className="text-xs font-medium text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCategories = () => (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold">Mockup Categories</h2>
          <p className="text-sm" style={{ color: palette.textMuted }}>
            Dynamic parent categories and nested subcategories. Expand any parent to manage its children.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setGenericModal({ type: 'parentCat' })}
          className="flex items-center gap-1.5 self-start rounded-lg px-4 py-2 text-sm"
          style={accentBtnStyle}
        >
          <Icon name="folderPlus" className="h-4 w-4" /> New Parent Category
        </button>
      </div>

      <div className="space-y-3">
        {hierarchy.map((cat) => {
          const isOpen = expandedCategories.includes(cat.id);
          return (
            <div key={cat.id} className="overflow-hidden rounded-2xl" style={surfaceStyle}>
              <div className="flex items-center justify-between gap-4 p-4">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedCategories((prev) =>
                      prev.includes(cat.id) ? prev.filter((x) => x !== cat.id) : [...prev, cat.id]
                    )
                  }
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <Icon name={isOpen ? 'chevronDown' : 'chevronRight'} className="h-4 w-4" />
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={accentSoftStyle}>
                    <Icon name="folder" className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {cat.name}
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-medium" style={surface2Style}>
                        {cat.subcategories.length} subcategories
                      </span>
                    </div>
                    <div className="text-xs" style={{ color: palette.textMuted }}>{cat.desc}</div>
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGenericModal({ type: 'subCat', parentId: cat.id, parentName: cat.name })}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium"
                    style={surface2Style}
                  >
                    + Subcategory
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHierarchy((prev) => prev.filter((c) => c.id !== cat.id));
                      showToast('Parent category removed.');
                    }}
                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10"
                    title="Delete category"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {isOpen && (
                <div className="flex flex-wrap gap-2 border-t px-6 pb-4 pt-3" style={{ borderColor: palette.border }}>
                  {cat.subcategories.length ? (
                    cat.subcategories.map((sub) => (
                      <div key={sub.id} className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium" style={surface2Style}>
                        <span>{sub.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setHierarchy((prev) =>
                              prev.map((c) =>
                                c.id === cat.id
                                  ? { ...c, subcategories: c.subcategories.filter((s) => s.id !== sub.id) }
                                  : c
                              )
                            );
                            showToast('Subcategory deleted.');
                          }}
                          className="hover:text-red-500"
                          style={{ color: palette.textMuted }}
                        >
                          ×
                        </button>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs" style={{ color: palette.textMuted }}>No subcategories yet.</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderMockups = () => {
    const filtered = allMockups.filter((m) => {
      const matchSearch =
        !search || `${m.title} ${m.cat || ''} ${m.tags || ''}`.toLowerCase().includes(search.toLowerCase());
      const matchCat = mockupParentFilter === 'All' || m.cat === mockupParentFilter;
      return matchSearch && matchCat;
    });
    return (
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold">Mockup Gallery</h2>
            <p className="text-sm" style={{ color: palette.textMuted }}>
              Filter mockups by category and manage your live catalog.
            </p>
          </div>
          <button
            type="button"
            onClick={openWizard}
            className="flex items-center gap-1.5 self-start rounded-lg px-4 py-2 text-sm"
            style={accentBtnStyle}
          >
            <Icon name="upload" className="h-4 w-4" /> Upload Mockup
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMockupParentFilter('All')}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold"
            style={mockupParentFilter === 'All' ? accentBtnStyle : surface2Style}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setMockupParentFilter(cat)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold"
              style={mockupParentFilter === cat ? accentBtnStyle : surface2Style}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m, idx) => (
            <div key={m.id} className="overflow-hidden rounded-2xl" style={surfaceStyle}>
              {m.img ? (
                <div className="relative h-44 w-full overflow-hidden">
                  <img src={m.img} alt={m.title} className="h-full w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                    {m.cat}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                    {m.status || 'Published'}
                  </span>
                </div>
              ) : (
                <div className={`flex h-44 flex-col justify-between bg-gradient-to-br p-4 ${GRADIENTS[idx % GRADIENTS.length]}`}>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                      {m.cat}
                    </span>
                  </div>
                  <span className="self-end rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {m.status || 'Published'}
                  </span>
                </div>
              )}
              <div className="p-4">
                <h3 className="text-sm font-bold">{m.title}</h3>
                <div className="mt-1 flex items-center justify-between text-xs" style={{ color: palette.textMuted }}>
                  <span>{(m.downloads || 0).toLocaleString()} downloads</span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await api.deleteMockup(m.id);
                        showToast('Mockup deleted.');
                        onDataChanged?.();
                      } catch {
                        showToast('Failed to delete mockup.');
                      }
                    }}
                    className="text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSceneKit = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Scene Creator Kit</h2>
          <p className="text-sm" style={{ color: palette.textMuted }}>
            Individual reusable scene-building resources (Transparent PNG, Editable PSD, ZIP).
          </p>
        </div>
        <button
          type="button"
          onClick={() => showToast('Asset uploader opened (demo).')}
          className="rounded-lg px-4 py-2 text-sm"
          style={accentBtnStyle}
        >
          + Add Scene Asset
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {sceneAssets.map((a) => (
          <div key={a.id} className="space-y-3 rounded-2xl p-5" style={surfaceStyle}>
            <div className="flex h-28 items-center justify-center rounded-xl" style={surface2Style}>
              <Icon name="box" className="h-10 w-10" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: palette.textMuted }}>
                {a.type}
              </span>
              <h3 className="mt-0.5 text-sm font-bold">{a.name}</h3>
            </div>
            <div className="flex gap-1.5">
              {a.png && <span className="rounded px-2 py-0.5 text-[10px] font-bold" style={accentSoftStyle}>PNG</span>}
              {a.psd && <span className="rounded px-2 py-0.5 text-[10px] font-bold" style={accentSoftStyle}>PSD</span>}
              {a.zip && <span className="rounded px-2 py-0.5 text-[10px] font-bold" style={accentSoftStyle}>ZIP</span>}
            </div>
            <div className="flex justify-between border-t pt-2 text-xs" style={{ borderColor: palette.border, color: palette.textMuted }}>
              <span>{a.size}</span>
              <span>{a.downloads.toLocaleString()} dl</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAssets = () => {
    const files = [
      { name: 'apex-coffee-brand-kit.psd', type: 'PSD', size: '142 MB', linked: 'Apex Coffee Rebrand', dl: 890 },
      { name: 'frosted-amber-bottle.zip', type: 'ZIP', size: '86 MB', linked: 'Frosted Amber Dropper Bottle', dl: 2140 },
      { name: 'monstera-shadows-pack.png', type: 'PNG', size: '24 MB', linked: 'Monstera Leaf Shadow Pack', dl: 2310 },
      { name: 'annual-report-layout.pdf', type: 'PDF', size: '19 MB', linked: 'Minimalist Annual Report', dl: 412 },
    ];
    return (
      <div className="overflow-hidden rounded-2xl" style={surfaceStyle}>
        <div className="border-b p-5" style={{ borderColor: palette.border }}>
          <h2 className="font-bold">Centralized Digital Assets</h2>
          <p className="text-xs" style={{ color: palette.textMuted }}>
            PSD, PNG, ZIP, PDF, AI &amp; EPS files across the platform.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase" style={{ ...surface2Style, color: palette.textMuted }}>
              <tr>
                <th className="p-4">File Name</th>
                <th className="p-4">Format</th>
                <th className="p-4">Size</th>
                <th className="p-4">Linked To</th>
                <th className="p-4">Downloads</th>
              </tr>
            </thead>
            <tbody>
              {files.map((f) => (
                <tr key={f.name} className="border-t" style={{ borderColor: palette.border }}>
                  <td className="p-4 font-medium">{f.name}</td>
                  <td className="p-4">
                    <span className="rounded px-2 py-0.5 text-[10px] font-bold" style={accentSoftStyle}>
                      {f.type}
                    </span>
                  </td>
                  <td className="p-4" style={{ color: palette.textMuted }}>{f.size}</td>
                  <td className="p-4">{f.linked}</td>
                  <td className="p-4 font-semibold">{f.dl.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderDownloads = () => (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {kpiCard('Studio Downloads', '4,295', 'sparkles', 'Top: Apex Coffee Rebrand')}
      {kpiCard('Mockup Downloads', allMockups.reduce((a, m) => a + (m.downloads || 0), 0).toLocaleString(), 'images', 'Live catalog total')}
      {kpiCard('Scene Kit Downloads', '6,340', 'box', 'Top: Monstera Shadow Pack')}
    </div>
  );

  const renderUsers = () => (
    <div className="overflow-hidden rounded-2xl" style={surfaceStyle}>
      <div className="border-b p-5" style={{ borderColor: palette.border }}>
        <h2 className="font-bold">Registered Users</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase" style={{ ...surface2Style, color: palette.textMuted }}>
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Downloads</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t" style={{ borderColor: palette.border }}>
                <td className="p-4 font-medium">{u.name}</td>
                <td className="p-4" style={{ color: palette.textMuted }}>{u.email}</td>
                <td className="p-4" style={{ color: palette.textMuted }}>{u.joined}</td>
                <td className="p-4 font-semibold">{u.downloads}</td>
                <td className="p-4">
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    style={u.status === 'Active' ? accentSoftStyle : surface2Style}
                  >
                    {u.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6 rounded-2xl p-6" style={surfaceStyle}>
      <div>
        <h2 className="text-lg font-bold">Popular Parent Categories</h2>
        <p className="text-xs" style={{ color: palette.textMuted }}>Share of total mockup downloads in 2026</p>
      </div>
      <div className="space-y-4">
        {[
          { name: 'Packaging', pct: 44 },
          { name: 'JABAA Urban', pct: 28 },
          { name: 'Scene Creator Kit', pct: 18 },
          { name: 'JABAA Simple', pct: 10 },
        ].map((row) => (
          <div key={row.name}>
            <div className="mb-1.5 flex justify-between text-sm font-medium">
              <span>{row.name}</span>
              <span>{row.pct}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full" style={surface2Style}>
              <div className="h-full rounded-full" style={{ width: `${row.pct}%`, background: palette.accent }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMessages = () => (
    <div className="space-y-3 rounded-2xl p-6" style={surfaceStyle}>
      <h2 className="font-bold">Messages</h2>
      {messages.length ? (
        messages.map((m) => (
          <div
            key={m.id}
            className="rounded-xl p-4"
            style={{
              ...surface2Style,
              borderLeft: !m.read ? `3px solid ${palette.accent}` : `1px solid ${palette.border}`,
            }}
          >
            <div className="flex justify-between text-sm font-semibold">
              <span>{m.name} — {m.email}</span>
              <span className="text-xs" style={{ color: palette.textMuted }}>
                {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : ''}
              </span>
            </div>
            <p className="mt-1 text-xs" style={{ color: palette.textMuted }}>{m.msg}</p>
          </div>
        ))
      ) : (
        <div className="rounded-xl p-4" style={surface2Style}>
          <div className="flex justify-between text-sm font-semibold">
            <span>David Chen — Custom Packaging Request</span>
            <span className="text-xs" style={{ color: palette.textMuted }}>2h ago</span>
          </div>
          <p className="mt-1 text-xs" style={{ color: palette.textMuted }}>
            Hi JABAA team, do you have a PSD version of the frosted matte serum bottle with customizable cap color?
          </p>
        </div>
      )}
    </div>
  );

  const renderWebsite = () => (
    <div className="space-y-4 rounded-2xl p-6" style={surfaceStyle}>
      <h2 className="font-bold">Website Management</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl p-4" style={surface2Style}>
          <div className="text-sm font-semibold">Homepage Hero Banner</div>
          <div className="mt-1 text-xs" style={{ color: palette.textMuted }}>
            Active — &ldquo;Make your brand look real.&rdquo;
          </div>
        </div>
        <div className="rounded-xl p-4" style={surface2Style}>
          <div className="text-sm font-semibold">Featured Studio Showcase</div>
          <div className="mt-1 text-xs" style={{ color: palette.textMuted }}>
            3 projects pinned to homepage
          </div>
        </div>
      </div>
      <a
        href="#home"
        className="inline-flex rounded-lg px-4 py-2 text-sm font-semibold no-underline"
        style={accentBtnStyle}
      >
        Open Live Website ↗
      </a>
    </div>
  );

  const renderSettings = () => (
    <div className="max-w-2xl space-y-5 rounded-2xl p-6" style={surfaceStyle}>
      <h2 className="text-lg font-bold">Admin Settings</h2>
      <div className="flex items-center justify-between border-b py-3" style={{ borderColor: palette.border }}>
        <div>
          <div className="text-sm font-semibold">Color Theme</div>
          <div className="text-xs" style={{ color: palette.textMuted }}>
            Dark Mode (Yellow) / Light Mode (Fresh Green)
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          className="rounded-lg px-4 py-2 text-xs"
          style={accentBtnStyle}
        >
          Switch Theme
        </button>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold">Platform Name</label>
        <input
          value={studioName}
          onChange={(e) => setStudioName(e.target.value)}
          className="w-full rounded-lg px-3 py-2 text-sm outline-none"
          style={surface2Style}
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold">Contact Email</label>
        <input
          type="email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          className="w-full rounded-lg px-3 py-2 text-sm outline-none"
          style={surface2Style}
        />
      </div>
      <button
        type="button"
        onClick={handleSaveSettings}
        className="rounded-lg px-5 py-2 text-sm"
        style={accentBtnStyle}
      >
        Save Changes
      </button>
    </div>
  );

  let mainContent = renderOverview();
  if (page === 'studio') mainContent = renderStudio();
  else if (page === 'categories') mainContent = renderCategories();
  else if (page === 'mockups') mainContent = renderMockups();
  else if (page === 'scene-kit') mainContent = renderSceneKit();
  else if (page === 'assets') mainContent = renderAssets();
  else if (page === 'downloads') mainContent = renderDownloads();
  else if (page === 'users') mainContent = renderUsers();
  else if (page === 'analytics') mainContent = renderAnalytics();
  else if (page === 'messages') mainContent = renderMessages();
  else if (page === 'website') mainContent = renderWebsite();
  else if (page === 'settings') mainContent = renderSettings();

  const wizardTitles = [
    'Step 1 of 6 — Select Parent Category',
    'Step 2 of 6 — Select Subcategory',
    'Step 3 of 6 — Enter Mockup Information',
    'Step 4 of 6 — Upload Mockup Presentation',
    'Step 5 of 6 — Upload Downloadable Files',
    'Step 6 of 6 — Preview & Publish',
  ];

  const wizardParent = hierarchy.find((c) => c.id === wizard.parentId);

  return (
    <div
      className="flex min-h-screen overflow-x-hidden antialiased"
      style={{ backgroundColor: palette.bgApp, color: palette.textPrimary, fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen shrink-0 flex-col transition-all duration-300 lg:sticky lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarCollapsed ? 'w-[76px]' : 'w-64'}`}
        style={{ backgroundColor: palette.bgSurface, borderRight: `1px solid ${palette.border}` }}
      >
        <div className="flex h-16 items-center justify-between border-b px-4" style={{ borderColor: palette.border }}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold" style={accentBtnStyle}>
              J
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <div className="text-sm font-extrabold leading-tight tracking-tight">JABAA</div>
                <div className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: palette.textMuted }}>
                  Creativity
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 lg:flex"
            style={{ color: palette.textMuted }}
            title="Collapse sidebar"
          >
            <Icon name="collapse" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 lg:hidden"
            style={{ color: palette.textMuted }}
          >
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
          {NAV_GROUPS.map((group, gIdx) => (
            <div key={group.title}>
              {!sidebarCollapsed && (
                <div
                  className={`px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider ${gIdx > 0 ? 'pt-4' : ''}`}
                  style={{ color: palette.textMuted }}
                >
                  {group.title}
                </div>
              )}
              {group.items.map(([key, label, icon]) => {
                const isActive = page === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => navigate(key)}
                    title={sidebarCollapsed ? label : undefined}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      sidebarCollapsed ? 'justify-center px-0' : ''
                    }`}
                    style={{
                      backgroundColor: isActive ? palette.accentSoft : 'transparent',
                      color: isActive ? palette.accent : palette.textPrimary,
                      borderRight: isActive ? `3px solid ${palette.accent}` : '3px solid transparent',
                    }}
                  >
                    <Icon name={icon} className="h-4 w-4 shrink-0" />
                    {!sidebarCollapsed && <span className="flex-1 truncate text-left">{label}</span>}
                    {!sidebarCollapsed && key === 'messages' && unreadCount > 0 && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                        style={{ backgroundColor: palette.accent, color: palette.accentText }}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {!sidebarCollapsed && (
          <div className="space-y-2 border-t p-3" style={{ borderColor: palette.border }}>
            <a
              href="#home"
              className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold no-underline transition hover:opacity-85"
              style={surface2Style}
            >
              <Icon name="globe" className="h-3.5 w-3.5" />
              View Main Website ↗
            </a>
            <div className="rounded-lg p-2.5 text-[11px]" style={{ ...surface2Style, color: palette.textMuted }}>
              <div className="mb-0.5 font-semibold" style={{ color: palette.textPrimary }}>Live Admin Workspace</div>
              Connected to JABAA backend API.
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 lg:px-6"
          style={{ backgroundColor: palette.bgSurface, borderColor: palette.border }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 lg:hidden"
              style={surface2Style}
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold lg:text-lg">{PAGE_META[page][0]}</h1>
              <p className="hidden text-[11px] sm:block" style={{ color: palette.textMuted }}>
                JABAA Creativity / {PAGE_META[page][1]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden w-56 items-center gap-2 rounded-lg px-3 py-1.5 md:flex lg:w-72" style={surface2Style}>
              <Icon name="search" className="h-4 w-4" />
              <input
                type="text"
                placeholder="Search projects, mockups..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <a
              href="#home"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold no-underline transition hover:opacity-80 sm:inline-flex sm:text-sm"
              style={surface2Style}
            >
              <Icon name="globe" className="h-4 w-4" />
              Main Website ↗
            </a>

            <button
              type="button"
              onClick={openWizard}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm"
              style={accentBtnStyle}
            >
              <Icon name="upload" className="h-4 w-4" />
              <span className="hidden sm:inline">Upload Mockup</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="rounded-lg p-2 transition hover:opacity-80"
              style={surface2Style}
              title="Toggle Dark/Light Theme"
            >
              <Icon name={isDark ? 'sun' : 'moon'} className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => showToast(`All caught up! ${unreadCount || 0} unread messages.`)}
              className="relative rounded-lg p-2"
              style={surface2Style}
            >
              <Icon name="bell" className="h-4 w-4" />
              <span
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full"
                style={{ background: palette.accent }}
              />
            </button>

            <button
              type="button"
              onClick={() => navigate('settings')}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-xs font-bold"
              style={surface2Style}
              title="Admin Profile"
            >
              JC
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 lg:p-6">{mainContent}</main>
      </div>

      {/* 6-Step Upload Mockup Wizard Modal */}
      {wizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl" style={surfaceStyle}>
            <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: palette.border }}>
              <div>
                <h2 className="text-lg font-bold">Upload Mockup</h2>
                <p className="text-xs" style={{ color: palette.textMuted }}>{wizardTitles[wizard.step - 1]}</p>
              </div>
              <button type="button" onClick={() => setWizardOpen(false)} className="rounded-lg p-1.5">
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 pt-4">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5, 6].map((s) => (
                  <div
                    key={s}
                    className="h-1.5 flex-1 rounded-full"
                    style={{ background: s <= wizard.step ? palette.accent : palette.bgSurface2 }}
                  />
                ))}
              </div>
            </div>

            <div className="min-h-[260px] p-6">
              {wizard.step === 1 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {hierarchy.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setWizard((w) => ({ ...w, parentId: c.id, subName: '' }))}
                      className="rounded-xl p-4 text-left transition"
                      style={{
                        backgroundColor: wizard.parentId === c.id ? palette.accentSoft : palette.bgSurface2,
                        border: `1px solid ${wizard.parentId === c.id ? palette.accent : palette.border}`,
                      }}
                    >
                      <div className="text-sm font-bold">{c.name}</div>
                      <div className="mt-1 text-xs" style={{ color: palette.textMuted }}>
                        {c.subcategories.length} subcategories
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {wizard.step === 2 && (
                <div>
                  <div className="mb-3 text-xs" style={{ color: palette.textMuted }}>
                    Showing subcategories for <strong>{wizardParent?.name}</strong>:
                  </div>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {wizardParent?.subcategories.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setWizard((w) => ({ ...w, subName: s.name }))}
                        className="rounded-lg px-4 py-2 text-sm font-medium"
                        style={wizard.subName === s.name ? accentBtnStyle : surface2Style}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 border-t pt-4" style={{ borderColor: palette.border }}>
                    <input
                      placeholder="Or create a new subcategory..."
                      value={quickSubInput}
                      onChange={(e) => setQuickSubInput(e.target.value)}
                      className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
                      style={surface2Style}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = quickSubInput.trim();
                        if (!val || !wizardParent) return;
                        setHierarchy((prev) =>
                          prev.map((c) =>
                            c.id === wizardParent.id
                              ? { ...c, subcategories: [...c.subcategories, { id: `sub-${Date.now()}`, name: val }] }
                              : c
                          )
                        );
                        setWizard((w) => ({ ...w, subName: val }));
                        setQuickSubInput('');
                        showToast(`Created subcategory "${val}"`);
                      }}
                      className="rounded-lg px-4 py-2 text-sm font-semibold"
                      style={surface2Style}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              )}

              {wizard.step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Mockup Title</label>
                    <input
                      value={wizard.title}
                      onChange={(e) => setWizard((w) => ({ ...w, title: e.target.value }))}
                      placeholder="e.g. Minimalist Skincare Box"
                      className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                      style={surface2Style}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Description</label>
                    <textarea
                      rows={3}
                      value={wizard.desc}
                      onChange={(e) => setWizard((w) => ({ ...w, desc: e.target.value }))}
                      placeholder="High-resolution layered PSD mockup..."
                      className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                      style={surface2Style}
                    />
                  </div>
                  <div className="text-xs" style={{ color: palette.textMuted }}>
                    Category: <strong>{wizardParent?.name}</strong> / <strong>{wizard.subName || 'Not selected'}</strong>
                  </div>
                </div>
              )}

              {wizard.step === 4 && (
                <div className="rounded-2xl border-2 border-dashed p-10 text-center" style={{ borderColor: palette.border }}>
                  <Icon name="imagePlus" className="mx-auto mb-3 h-10 w-10" />
                  <div className="text-sm font-semibold">Drag &amp; drop presentation images here</div>
                  <div className="mt-1 text-xs" style={{ color: palette.textMuted }}>
                    Main preview + gallery images
                  </div>
                </div>
              )}

              {wizard.step === 5 && (
                <div className="space-y-2.5">
                  {wizard.files.map((f) => (
                    <div key={f} className="flex items-center justify-between rounded-lg p-3 text-sm" style={surface2Style}>
                      <span className="font-medium">{f}</span>
                      <span className="rounded px-2 py-0.5 text-[10px] font-bold" style={accentSoftStyle}>Ready</span>
                    </div>
                  ))}
                </div>
              )}

              {wizard.step === 6 && (
                <div className="space-y-2 rounded-xl p-5 text-sm" style={surface2Style}>
                  <div><span style={{ color: palette.textMuted }}>Title:</span> <strong>{wizard.title || 'Untitled Mockup'}</strong></div>
                  <div><span style={{ color: palette.textMuted }}>Parent Category:</span> <strong>{wizardParent?.name}</strong></div>
                  <div><span style={{ color: palette.textMuted }}>Subcategory:</span> <strong>{wizard.subName || 'General'}</strong></div>
                  <div><span style={{ color: palette.textMuted }}>Files:</span> {wizard.files.join(', ')}</div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t px-6 py-4" style={{ borderColor: palette.border }}>
              <button
                type="button"
                onClick={() => setWizard((w) => ({ ...w, step: Math.max(1, w.step - 1) }))}
                className="rounded-lg px-4 py-2 text-sm font-medium"
                style={{ ...surface2Style, visibility: wizard.step === 1 ? 'hidden' : 'visible' }}
              >
                Back
              </button>
              <div className="flex gap-2">
                {wizard.step === 6 && (
                  <button
                    type="button"
                    onClick={() => finishWizard('Draft')}
                    className="rounded-lg px-4 py-2 text-sm font-medium"
                    style={surface2Style}
                  >
                    Save as Draft
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (wizard.step < 6) setWizard((w) => ({ ...w, step: w.step + 1 }));
                    else finishWizard('Published');
                  }}
                  className="rounded-lg px-5 py-2 text-sm"
                  style={accentBtnStyle}
                >
                  {wizard.step === 6 ? 'Publish Mockup' : 'Continue'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generic Modal */}
      {genericModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl" style={surfaceStyle}>
            <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: palette.border }}>
              <h2 className="text-base font-bold">
                {genericModal.type === 'studio'
                  ? 'New JABAA Studio Project'
                  : genericModal.type === 'parentCat'
                  ? 'Create Parent Category'
                  : `Add Subcategory to ${genericModal.parentName}`}
              </h2>
              <button type="button" onClick={() => setGenericModal(null)} className="rounded-lg p-1.5">
                <Icon name="x" className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6">
              {genericModal.type === 'studio' && (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    setStudioProjects((prev) => [
                      {
                        id: `sp-${Date.now()}`,
                        title: fd.get('title'),
                        category: fd.get('category'),
                        status: 'Published',
                        featured: fd.get('featured') === 'on',
                        png: fd.get('png') === 'on',
                        psd: fd.get('psd') === 'on',
                        downloads: 0,
                        date: new Date().toISOString().slice(0, 10),
                        color: 'from-yellow-500 to-amber-600',
                      },
                      ...prev,
                    ]);
                    setGenericModal(null);
                    showToast('JABAA Studio project created!');
                  }}
                >
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Project Title</label>
                    <input name="title" required placeholder="e.g. Horizon Brand Identity" className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={surface2Style} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Project Type</label>
                    <select name="category" className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={surface2Style}>
                      <option>Logos &amp; Branding</option>
                      <option>Flyers &amp; Brochures</option>
                      <option>Business Cards</option>
                      <option>Books &amp; Posters</option>
                      <option>Stationery</option>
                      <option>Outdoor Signs</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <label className="flex items-center gap-2"><input type="checkbox" name="png" defaultChecked /> PNG File</label>
                    <label className="flex items-center gap-2"><input type="checkbox" name="psd" defaultChecked /> PSD File</label>
                    <label className="flex items-center gap-2"><input type="checkbox" name="featured" /> Featured</label>
                  </div>
                  <button type="submit" className="w-full rounded-lg py-2.5 text-sm" style={accentBtnStyle}>
                    Save Project
                  </button>
                </form>
              )}

              {genericModal.type === 'parentCat' && (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const id = `cat-${Date.now()}`;
                    setHierarchy((prev) => [
                      ...prev,
                      { id, name: fd.get('name'), desc: fd.get('desc') || 'Custom mockup category', subcategories: [] },
                    ]);
                    setExpandedCategories((prev) => [...prev, id]);
                    setGenericModal(null);
                    showToast('Parent category added.');
                  }}
                >
                  <input name="name" required placeholder="Category Name" className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={surface2Style} />
                  <input name="desc" placeholder="Short description" className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={surface2Style} />
                  <button type="submit" className="w-full rounded-lg py-2.5 text-sm" style={accentBtnStyle}>
                    Create Category
                  </button>
                </form>
              )}

              {genericModal.type === 'subCat' && (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const name = new FormData(e.currentTarget).get('name');
                    setHierarchy((prev) =>
                      prev.map((c) =>
                        c.id === genericModal.parentId
                          ? { ...c, subcategories: [...c.subcategories, { id: `sub-${Date.now()}`, name }] }
                          : c
                      )
                    );
                    setGenericModal(null);
                    showToast(`Added subcategory "${name}".`);
                  }}
                >
                  <input name="name" required placeholder="Subcategory Name" className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={surface2Style} />
                  <button type="submit" className="w-full rounded-lg py-2.5 text-sm" style={accentBtnStyle}>
                    Add Subcategory
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-xl"
            style={surfaceStyle}
          >
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: palette.accent }} />
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
