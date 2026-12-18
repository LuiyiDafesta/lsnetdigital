import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Clock, Play, TrendingUp, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import NewsletterBox from '@/components/NewsletterBox';
import type { Article, Category, VideoItem } from '@/types/portal';

interface Props {
  articles: Article[];
  categories: Category[];
  videos: VideoItem[];
  loading: boolean;
}

const PAGE_SIZE = 9;

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(new Date(iso));
}

export default function HomePage({ articles, categories, videos, loading }: Props) {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') || '').trim();
  const [activeCat, setActiveCat] = useState<string>('all');
  const [page, setPage] = useState<number>(1);
  const [pagedArticles, setPagedArticles] = useState<Article[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [gridLoading, setGridLoading] = useState<boolean>(false);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  // Reset to page 1 when filter or search changes
  useEffect(() => {
    setPage(1);
  }, [activeCat, q]);

  // Real Supabase paginated query for "Últimas Noticias" + search
  useEffect(() => {
    let cancelled = false;
    const fetchPage = async () => {
      setGridLoading(true);
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from('articles')
        .select('*, category:categories(*)', { count: 'exact' })
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .range(from, to);

      if (activeCat !== 'all') {
        const catObj = categories.find((c) => c.slug === activeCat);
        if (catObj) query = query.eq('category_id', catObj.id);
      }

      if (q) {
        const safe = q.replace(/[%_,]/g, '');
        query = query.or(`title.ilike.%${safe}%,subtitle.ilike.%${safe}%,excerpt.ilike.%${safe}%`);
      }

      const { data, count } = await query;
      if (!cancelled) {
        setPagedArticles((data as Article[]) || []);
        setTotalCount(count ?? 0);
        setGridLoading(false);
      }
    };
    fetchPage();
    return () => {
      cancelled = true;
    };
  }, [page, activeCat, q, categories]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const featured = articles.filter((a) => a.is_featured);
  const lead = featured[0] || articles[0];
  const sideLeads = (featured.length > 1 ? featured.slice(1, 4) : articles.slice(1, 4)).filter(
    (a) => a.id !== lead?.id
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 space-y-8 animate-pulse">
        <div className="h-[420px] rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-14">
      {q && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm">
          <span>
            Resultados en el archivo para <strong>“{q}”</strong> ({totalCount})
          </span>
          <button
            type="button"
            onClick={() => setParams({})}
            className="text-xs font-bold text-[#0284C7] dark:text-[#00D2FF] hover:underline cursor-pointer"
          >
            Limpiar búsqueda
          </button>
        </div>
      )}

      {/* HERO FRONT PAGE (Top 4 featured stories — always crisp & fixed) */}
      {!q && lead && (
        <section className="grid gap-8 lg:grid-cols-12 border-b border-slate-200 dark:border-slate-800 pb-10">
          <article className="lg:col-span-8 group">
            <Link to={`/nota/${lead.slug}`} className="block space-y-4">
              <div className="relative overflow-hidden rounded-2xl bg-slate-900 aspect-[16/9]">
                <img
                  src={lead.cover_image_url}
                  alt={lead.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07111F]/80 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  {lead.is_breaking && (
                    <span className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">
                      Urgente
                    </span>
                  )}
                  {lead.category && (
                    <span className="rounded-full bg-[#07111F]/90 border border-white/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FFC800]">
                      {lead.category.name}
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-2.5">
                <h1 className="font-editorial text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#07111F] dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-[#00D2FF] transition-colors">
                  {lead.title}
                </h1>
                <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
                  {lead.subtitle || lead.excerpt}
                </p>
                <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400 pt-1">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{lead.author_name}</span>
                  <span>·</span>
                  <span>{fmtDate(lead.published_at)}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {lead.reading_time_min} min
                  </span>
                </div>
              </div>
            </Link>
          </article>

          <aside className="lg:col-span-4 lg:border-l lg:border-slate-200 lg:dark:border-slate-800 lg:pl-7 flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800">
            <div className="pb-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#07111F] dark:text-[#FFC800]">
              <TrendingUp className="h-4 w-4 text-[#00D2FF]" />
              Destacadas de hoy
            </div>
            {sideLeads.map((art) => (
              <article key={art.id} className="py-5 first:pt-4 last:pb-0 group">
                <Link to={`/nota/${art.slug}`} className="flex gap-4 items-start">
                  <div className="flex-1 space-y-1.5">
                    {art.category && (
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#0284C7] dark:text-[#00D2FF]">
                        {art.category.name}
                      </span>
                    )}
                    <h2 className="font-editorial text-lg font-bold leading-snug text-[#07111F] dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-[#00D2FF] transition-colors">
                      {art.title}
                    </h2>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {fmtDate(art.published_at)} · {art.reading_time_min} min
                    </div>
                  </div>
                  <img
                    src={art.cover_image_url}
                    alt={art.title}
                    className="h-20 w-24 shrink-0 rounded-xl object-cover bg-slate-200 dark:bg-slate-800"
                    loading="lazy"
                  />
                </Link>
              </article>
            ))}
          </aside>
        </section>
      )}

      {/* VIDEOS & SHORTS SHOWCASE STRIP */}
      {!q && videos.length > 0 && (
        <section id="videos" className="rounded-2xl bg-[#07111F] text-white p-6 sm:p-8 border border-slate-800 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-black uppercase tracking-[0.2em] text-[#00D2FF]">
                Canal Oficial · @lsnetdigital
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold mt-0.5">
                Videos y Explicativos Recientes
              </h2>
            </div>
            <a
              href="https://www.youtube.com/@lsnetdigital"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-slate-700 px-4 py-1.5 text-xs font-bold text-slate-200 hover:border-[#FFC800] hover:text-[#FFC800] transition-colors"
            >
              Ver canal en YouTube →
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {videos.slice(0, 5).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setActiveVideo(v)}
                className="group text-left rounded-xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-[#00D2FF] transition-all cursor-pointer"
              >
                <div className="relative aspect-video bg-slate-800 overflow-hidden">
                  <img
                    src={`https://i.ytimg.com/vi/${v.youtube_id}/hqdefault.jpg`}
                    alt={v.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <span className="h-10 w-10 rounded-full bg-[#FFC800] text-[#07111F] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    </span>
                  </div>
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold">
                    {v.duration_label}
                  </span>
                  <span className="absolute top-2 left-2 rounded bg-[#07111F]/90 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#00D2FF]">
                    {v.format === 'long' ? 'Video' : 'Short'}
                  </span>
                </div>
                <div className="p-3">
                  <h3 className="text-xs font-bold leading-snug text-slate-100 line-clamp-2 group-hover:text-[#FFC800]">
                    {v.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* LATEST NEWS GRID WITH REAL SUPABASE PAGINATION (9 per page) */}
      <section id="ultimas-noticias" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-editorial text-2xl sm:text-3xl font-extrabold text-[#07111F] dark:text-white">
              Últimas Noticias
            </h2>
            <span className="text-xs font-semibold text-slate-400">({totalCount} notas)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                activeCat === 'all'
                  ? 'bg-[#07111F] text-white dark:bg-[#FFC800] dark:text-[#07111F]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Todas
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setActiveCat(c.slug)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  activeCat === c.slug
                    ? 'bg-[#07111F] text-white dark:bg-[#FFC800] dark:text-[#07111F]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {gridLoading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : pagedArticles.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">No se encontraron notas con ese filtro.</p>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {pagedArticles.map((art) => (
              <article
                key={art.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0B1628] hover:shadow-lg transition-shadow"
              >
                <Link to={`/nota/${art.slug}`} className="block overflow-hidden aspect-[16/10] bg-slate-200 dark:bg-slate-800">
                  <img
                    src={art.cover_image_url}
                    alt={art.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="uppercase tracking-widest text-[#0284C7] dark:text-[#00D2FF]">
                      {art.category?.name || 'Tecnología'}
                    </span>
                    <span className="text-slate-400">{fmtDate(art.published_at)}</span>
                  </div>
                  <Link to={`/nota/${art.slug}`}>
                    <h3 className="font-editorial text-xl font-bold leading-snug text-[#07111F] dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-[#00D2FF] transition-colors">
                      {art.title}
                    </h3>
                  </Link>
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 flex-1">
                    {art.excerpt}
                  </p>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span>{art.author_name}</span>
                    <span>{art.reading_time_min} min lectura</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <nav aria-label="Paginación de noticias" className="flex items-center justify-center gap-2 pt-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                document.getElementById('ultimas-noticias')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold disabled:opacity-40 hover:border-[#00D2FF] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" /> Anterior
            </button>
            <span className="px-3 text-xs font-bold text-slate-600 dark:text-slate-300">
              Página {page} de {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                document.getElementById('ultimas-noticias')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold disabled:opacity-40 hover:border-[#00D2FF] cursor-pointer"
            >
              Siguiente <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        )}
      </section>

      {/* NEWSLETTER */}
      <NewsletterBox source="portal_home" />

      {/* YOUTUBE MODAL PLAYER */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl overflow-hidden bg-[#07111F] border border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white truncate pr-4">{activeVideo.title}</h3>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.youtube_id}?autoplay=1`}
                title={activeVideo.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
