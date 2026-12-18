import { Link, useParams } from 'react-router-dom';
import type { Article, Category } from '@/types/portal';

export default function CategoryPage({ articles, categories }: { articles: Article[]; categories: Category[] }) {
  const { slug } = useParams();
  const cat = categories.find((c) => c.slug === slug);
  const items = articles.filter((a) => a.category?.slug === slug);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
        <span className="text-xs font-black uppercase tracking-widest text-[#0284C7] dark:text-[#00D2FF]">
          Sección · LsNet Digital
        </span>
        <h1 className="font-editorial text-4xl font-extrabold text-[#07111F] dark:text-white">
          {cat?.name || slug}
        </h1>
        {cat?.description && (
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl">{cat.description}</p>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-slate-500">Todavía no hay notas publicadas en esta sección.</p>
      ) : (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((art) => (
            <article
              key={art.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628]"
            >
              <Link to={`/nota/${art.slug}`} className="aspect-[16/10] overflow-hidden bg-slate-200 dark:bg-slate-800">
                <img src={art.cover_image_url} alt={art.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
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
      )}
    </div>
  );
}
