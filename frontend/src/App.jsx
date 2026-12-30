import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import MockupsPage from './pages/MockupsPage.jsx';
import DetailPage from './pages/DetailPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import { api } from './utils/api.js';

const DEFAULT_LINKS = {
  Telegram: 'https://t.me/',
  Instagram: 'https://www.instagram.com/',
  Facebook: 'https://www.facebook.com/',
  TikTok: 'https://www.tiktok.com/',
};

const DEFAULT_CATEGORIES = [
  'Logo',
  'Branding',
  'Business Card',
  'Packaging',
  'T-shirt',
  'Poster & Banner',
  'Social Media',
];

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [hash, setHash] = useState(() => window.location.hash.slice(1));
  const [menuOpen, setMenuOpen] = useState(false);

  const [links, setLinks] = useState(DEFAULT_LINKS);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [allMockups, setAllMockups] = useState([]);
  const [filteredMockups, setFilteredMockups] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [apiError, setApiError] = useState('');

  const [filters, setFilters] = useState({
    q: '',
    cat: 'All',
    price: 'All',
    sort: 'Latest',
  });

  // Sync theme to <html data-theme="...">
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Hash routing
  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash.slice(1));
      setMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Scroll to target section or top on route change
  useEffect(() => {
    const el = hash ? document.getElementById(hash) : null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [hash]);

  const refreshStats = useCallback(async () => {
    try {
      const data = await api.getStats();
      setStats(data);
    } catch {
      // ignore background stats refresh errors
    }
  }, []);

  // Initial load: config, full catalog, stats
  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [configRes, mockupsRes, statsRes] = await Promise.all([
          api.getConfig(),
          api.getMockups({ sort: 'Latest' }),
          api.getStats(),
        ]);
        if (!active) return;
        if (configRes.links) setLinks(configRes.links);
        if (configRes.categories) setCategories(configRes.categories);
        setAllMockups(mockupsRes.items || []);
        setFilteredMockups(mockupsRes.items || []);
        setStats(statsRes);
        setApiError('');
      } catch {
        if (!active) return;
        setApiError('Unable to reach the JABAA backend API. Make sure the Node.js server is running on port 5000.');
      } finally {
        if (active) setLoadingList(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  // Query backend whenever filters change on the marketplace
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoadingList(true);
      try {
        const res = await api.getMockups(filters);
        if (!active) return;
        setFilteredMockups(res.items || []);
        setApiError('');
      } catch {
        if (!active) return;
        // Fallback client-side filter against cached items if server is down
        const q = filters.q.trim().toLowerCase();
        const local = allMockups
          .filter(
            (i) =>
              (filters.cat === 'All' || i.cat === filters.cat) &&
              (filters.price === 'All' || (filters.price === 'Premium') === !!i.premium) &&
              (!q || `${i.title} ${i.cat}`.toLowerCase().includes(q))
          )
          .sort((a, b) => (filters.sort === 'Popular' ? (b.pop || 0) - (a.pop || 0) : b.id - a.id));
        setFilteredMockups(local);
      } finally {
        if (active) setLoadingList(false);
      }
    }, 100);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, allMockups]);

  const updateFilters = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ q: '', cat: 'All', price: 'All', sort: 'Latest' });
  }, []);

  const selectCategory = useCallback((cat) => {
    setFilters({ q: '', cat, price: 'All', sort: 'Latest' });
    window.location.hash = 'mockups';
  }, []);

  const handleSearchClick = useCallback(() => {
    window.location.hash = 'mockups';
    setTimeout(() => {
      document.querySelector('input[type="search"]')?.focus();
    }, 120);
  }, []);

  const handleDownloaded = useCallback(
    (id, downloads) => {
      setAllMockups((prev) =>
        prev.map((item) => (item.id === id ? { ...item, downloads } : item))
      );
      setFilteredMockups((prev) =>
        prev.map((item) => (item.id === id ? { ...item, downloads } : item))
      );
      refreshStats();
    },
    [refreshStats]
  );

  const publishedMockups = useMemo(
    () => allMockups.filter((m) => (m.status || 'Published') === 'Published'),
    [allMockups]
  );

  const publishedFilteredMockups = useMemo(
    () => filteredMockups.filter((m) => (m.status || 'Published') === 'Published'),
    [filteredMockups]
  );

  const activeDetailItem = useMemo(
    () => allMockups.find((m) => `m-${m.id}` === hash),
    [allMockups, hash]
  );

  const reloadCatalog = useCallback(async () => {
    try {
      const [configRes, mockupsRes, statsRes] = await Promise.all([
        api.getConfig(),
        api.getMockups({ sort: 'Latest' }),
        api.getStats(),
      ]);
      if (configRes.links) setLinks(configRes.links);
      if (configRes.categories) setCategories(configRes.categories);
      setAllMockups(mockupsRes.items || []);
      setFilteredMockups(mockupsRes.items || []);
      setStats(statsRes);
      setApiError('');
    } catch {
      // ignore refresh errors
    }
  }, []);

  const telegramUrl = links?.Telegram || 'https://t.me/';

  if (hash === 'admin') {
    return (
      <AdminPage
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        allMockups={allMockups}
        categories={categories}
        links={links}
        onDataChanged={reloadCatalog}
      />
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        route={hash}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        onSearchClick={handleSearchClick}
      />

      {apiError && (
        <div
          role="alert"
          className="mx-auto mt-4 max-w-[1200px] rounded-[12px] border border-[#d64533]/40 bg-[#d64533]/10 px-4 py-3 text-center text-[0.9rem] font-medium text-ink"
        >
          {apiError}
        </div>
      )}

      <main>
        {activeDetailItem ? (
          <DetailPage
            key={activeDetailItem.id}
            it={activeDetailItem}
            theme={theme}
            telegramUrl={telegramUrl}
            onDownloaded={handleDownloaded}
          />
        ) : hash === 'about' ? (
          <AboutPage
            stats={stats}
            totalCount={allMockups.length}
            categoriesCount={categories.length}
            links={links}
            theme={theme}
          />
        ) : hash === 'mockups' ? (
          <MockupsPage
            items={publishedFilteredMockups}
            totalCount={publishedMockups.length}
            loading={loadingList}
            categories={categories}
            filters={filters}
            onUpdateFilters={updateFilters}
            onResetFilters={resetFilters}
            theme={theme}
            telegramUrl={telegramUrl}
            onDownloaded={handleDownloaded}
          />
        ) : (
          <HomePage
            items={publishedMockups}
            totalCount={publishedMockups.length}
            categories={categories}
            links={links}
            theme={theme}
            onSelectCategory={selectCategory}
            onDownloaded={handleDownloaded}
            onContactSubmitted={refreshStats}
          />
        )}
      </main>

      <Footer
        theme={theme}
        links={links}
        categories={categories}
        onSelectCategory={(cat) => setFilters({ q: '', cat, price: 'All', sort: 'Latest' })}
      />
    </div>
  );
}
