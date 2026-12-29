import { HalfCircleIcon } from './Icons.jsx';

export default function ThemeToggle({ theme, onToggle }) {
  return (
    <button
      type="button"
      className="grid place-items-center w-[44px] min-h-[44px] p-0 border-0 rounded-full bg-transparent cursor-pointer flex-none transition-transform duration-200 hover:-translate-y-0.5"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={onToggle}
    >
      <HalfCircleIcon />
    </button>
  );
}
