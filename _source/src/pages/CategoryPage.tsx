import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Article, Category } from '@/types/portal';

const PAGE_SIZE = 12;

export default function CategoryPage({ categories }: { articles: Article[]; categories: Category[] }) {
  const { slug } = useParams();
  const cat = categories.find((c) => c.slug === slug);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [slug]);

  useEffect(() => {
    if (!cat) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    supabase
      .from('articles')
      .select('*, category:categories(*)', { count: 'exact' })
      .eq('status', 'published')
      .eq('category_id', cat.id)
      .order('published_at', { ascending: false })
      .range(from, to)
      .then(({ data, count }) => {
        if (!cancelled) {
          setItems((data as Article[]) || []);
          setTotal(count ?? 0);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [cat, page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
        <span className="text-xs font-black uppercase tracking-widest text-[#0284C7] dark:text-[#00D2FF]">
          Sección · LsNet Digital ({total} notas)
        </span>
        <h1 className="font-editorial text-4xl font-extrabold text-[#07111F] dark:text-white">
          {cat?.name || slug}
        </h1>
        {cat?.description && (
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl">{cat.description}</p>
        )}
      </div>

      {loading ? (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-slate-500">Todavía no hay notas publicadas en esta sección.</p>
      ) : (
        <>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((art) => (
              <article
                key={art.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628]"
              >
                <Link to={`/nota/${art.slug}`} className="aspect-[16/10] overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img src={art.cover_image_url} alt={art.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                </Link>
                <div className="p-5 flex-1 flex flex-col space-y-2">
                  <Link to={`/nota/${art.slug}`}>
                    <h2 className="font-editorial text-xl font-bold leading-snug group-hover:text-[#0284C7] dark:group-hover:text-[#00D2FF]">
                      {art.title}
                    </h2>
                  </Link>
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 flex-1">{art.excerpt}</p>
                  <div className="pt-2 text-xs text-slate-500">{art.author_name} · {art.reading_time_min} min</div>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav aria-label="Paginación de sección" className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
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
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold disabled:opacity-40 hover:border-[#00D2FF] cursor-pointer"
              >
                Siguiente <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
