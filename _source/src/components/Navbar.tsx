import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Moon, Radio, Search, Shield, Sun, User, X } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import type { BreakingTickerSetting, Category, LiveStreamSetting } from '@/types/portal';

interface Props {
  categories: Category[];
  liveStream: LiveStreamSetting | null;
  ticker: BreakingTickerSetting | null;
}

export default function Navbar({ categories, liveStream, ticker }: Props) {
  const { dark, toggle } = useTheme();
  const { user, isStaff } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const todayLabel = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?q=${encodeURIComponent(query.trim())}`);
      setMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Dynamic Live Streaming Banner (2027 ready) */}
      {liveStream?.enabled && (
        <a
          href={liveStream.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2.5 bg-red-600 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-red-700 transition-colors"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
          </span>
          <Radio className="h-3.5 w-3.5" />
          <span>EN VIVO AHORA ({liveStream.platform}): {liveStream.title} — Mirar transmisión →</span>
        </a>
      )}

      {/* Top Edition Bar */}
      <div className="bg-[#07111F] text-slate-300 border-b border-slate-800/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-10 text-xs">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="capitalize font-semibold text-slate-200 shrink-0">{todayLabel}</span>
            {ticker?.enabled && ticker.items?.length > 0 && (
              <span className="hidden md:inline-flex items-center gap-2 truncate text-slate-400 border-l border-slate-700 pl-3">
                <span className="rounded bg-[#FFC800] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#07111F] shrink-0">
                  Última hora
                </span>
                <span className="truncate">{ticker.items[0]}</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggle}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
              aria-label="Cambiar tema"
              title={dark ? 'Modo claro' : 'Modo oscuro'}
            >
              {dark ? <Sun className="h-4 w-4 text-[#FFC800]" /> : <Moon className="h-4 w-4" />}
            </button>
            {isStaff && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 rounded-lg bg-[#00D2FF]/15 border border-[#00D2FF]/40 px-2.5 py-1 text-[11px] font-bold text-[#00D2FF] hover:bg-[#00D2FF]/25"
              >
                <Shield className="h-3 w-3" />
                Admin
              </Link>
            )}
            <Link
              to="/cuenta"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] font-bold text-slate-100 hover:border-[#FFC800] hover:text-[#FFC800] transition-colors"
            >
              <User className="h-3.5 w-3.5" />
              {user ? 'Mi cuenta' : 'Ingresar'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Newspaper Masthead */}
      <div className="bg-white/95 dark:bg-[#0B1628]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden rounded-lg p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Abrir menú"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src="/logo.png"
                alt="LsNet Digital"
                className="h-10 w-10 rounded-full object-cover ring-2 ring-[#00D2FF]/60"
              />
              <div>
                <div className="font-editorial text-2xl sm:text-3xl font-extrabold tracking-tight leading-none text-[#07111F] dark:text-white">
                  LSNET <span className="text-amber-500 dark:text-[#FFC800]">DIGITAL</span>
                </div>
                <div className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-slate-500 dark:text-[#00D2FF] mt-0.5">
                  Tecnología Real Sin Humo
                </div>
              </div>
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <form onSubmit={handleSearch} className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar noticias, IA, estafas..."
                className="w-64 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-4 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:border-[#00D2FF] focus:outline-none"
              />
            </form>
            <a
              href="#newsletter"
              className="rounded-full bg-[#07111F] dark:bg-[#FFC800] px-4 py-2 text-xs font-extrabold text-white dark:text-[#07111F] hover:opacity-90 transition-opacity"
            >
              Newsletter Gratis
            </a>
          </div>
        </div>

        {/* Classic Editorial Section Strip */}
        <nav className="hidden lg:block border-t border-slate-200/80 dark:border-slate-800/80 bg-[#FAF9F6] dark:bg-[#07111F]">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-8 px-6 h-11 text-xs font-extrabold uppercase tracking-wider">
            <Link to="/" className="text-slate-800 dark:text-slate-100 hover:text-[#0284C7] dark:hover:text-[#00D2FF] transition-colors">
              Portada
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/seccion/${cat.slug}`}
                className="text-slate-600 dark:text-slate-300 hover:text-[#07111F] dark:hover:text-[#FFC800] transition-colors"
              >
                {cat.name}
              </Link>
            ))}
            <a
              href="/#videos"
              className="text-slate-600 dark:text-slate-300 hover:text-red-500 transition-colors"
            >
              Videos &amp; Shorts
            </a>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628] px-4 py-4 space-y-3">
            <form onSubmit={handleSearch} className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar noticias..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-4 py-2 text-sm"
              />
            </form>
            <div className="flex flex-col gap-2 text-sm font-bold">
              <Link to="/" onClick={() => setMenuOpen(false)} className="py-1.5">Portada</Link>
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/seccion/${cat.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="py-1.5 text-slate-600 dark:text-slate-300"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
