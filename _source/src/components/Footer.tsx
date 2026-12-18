import { Link } from 'react-router-dom';
import type { Category } from '@/types/portal';

export default function Footer({ categories }: { categories: Category[] }) {
  return (
    <footer className="mt-16 bg-[#07111F] text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="LsNet Digital" className="h-10 w-10 rounded-full ring-2 ring-[#00D2FF]/50" />
            <span className="font-editorial text-2xl font-extrabold text-white">
              LSNET <span className="text-[#FFC800]">DIGITAL</span>
            </span>
          </div>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            Diario y medio digital independiente sobre Inteligencia Artificial, Ciberseguridad, Inversiones Digitales y Tecnología en el mundo real.
          </p>
          <p className="text-xs text-slate-500">contacto@lsnetdigital.com · Buenos Aires, Argentina</p>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#00D2FF]">Secciones</h3>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/seccion/${c.slug}`} className="hover:text-white transition-colors">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#FFC800]">Seguinos en Redes</h3>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <a href="https://www.youtube.com/@lsnetdigital" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-700 px-3 py-1.5 hover:border-red-500 hover:text-white">YouTube</a>
            <a href="https://www.instagram.com/lsnetinformaticaok/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-700 px-3 py-1.5 hover:border-pink-500 hover:text-white">Instagram</a>
            <a href="https://www.tiktok.com/@lsnetinformaticaok" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-700 px-3 py-1.5 hover:border-[#00D2FF] hover:text-white">TikTok</a>
            <a href="https://x.com/LuiyiDaFesta" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-700 px-3 py-1.5 hover:border-slate-400 hover:text-white">X (@LuiyiDaFesta)</a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800/80 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} LsNet Digital. Todos los derechos reservados.
      </div>
    </footer>
  );
}
