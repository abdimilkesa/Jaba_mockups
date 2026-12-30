import { SearchIcon, MenuIcon } from './Icons.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { getLogoSrc } from '../utils/artwork.js';

const NAV_ITEMS = ['Home', 'Mockups', 'Categories', 'About', 'Contact', 'Admin'];

export default function Header({ route, theme, onToggleTheme, menuOpen, setMenuOpen, onSearchClick }) {
  const current = route || 'home';

  return (
    <header className="sticky top-[env(safe-area-inset-top,0px)] z-10 px-3 pt-3">
      <nav
        aria-label="Primary"
        className="relative mx-auto flex min-h-[66px] max-w-[1240px] items-center gap-[22px] max-[560px]:gap-[10px] rounded-[14px] border border-line bg-surface px-[18px] shadow-[0_6px_20px_#00000012]"
      >
        <a
          href="#home"
          aria-label="JABAA CREATIVITY home"
          className="mr-auto flex items-center gap-[10px] no-underline"
        >
          <img
            src={getLogoSrc(theme)}
            alt=""
            className="w-[46px] rounded-[8px] bg-white p-1"
          />
          <span className="font-display text-[1.5rem] font-normal tracking-[0.02em] leading-none max-[560px]:hidden">
            JABAA <b className="font-normal text-accent">CREATIVITY</b>
          </span>
        </a>

        <div
          className={`${
            menuOpen ? 'flex' : 'hidden'
          } min-[861px]:flex min-[861px]:static min-[861px]:flex-row min-[861px]:border-0 min-[861px]:bg-transparent min-[861px]:p-0 absolute left-0 right-0 top-[calc(100%+6px)] flex-col gap-[22px] rounded-[14px] min-[861px]:rounded-none border-b-[3px] border-accent bg-canvas p-5 shadow-lg min-[861px]:shadow-none`}
        >
          {NAV_ITEMS.map((name) => {
            const slug = name.toLowerCase();
            const isActive = current === slug;
            return (
              <a
                key={name}
                href={`#${slug}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`no-underline font-medium transition-colors hover:text-accent ${
                  isActive ? 'text-accent shadow-[0_2px_0_var(--o)]' : 'text-ink'
                }`}
              >
                {name}
              </a>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Search"
          onClick={onSearchClick}
          className="grid h-[44px] w-[44px] flex-none cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <SearchIcon />
        </button>

        <ThemeToggle theme={theme} onToggle={onToggleTheme} />

        <button
          type="button"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="hidden max-[860px]:grid h-[44px] w-[44px] flex-none cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <MenuIcon />
        </button>
      </nav>
    </header>
  );
}
