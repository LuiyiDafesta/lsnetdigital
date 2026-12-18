import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Eye } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import ShareBar from '@/components/ShareBar';
import NewsletterBox from '@/components/NewsletterBox';
import type { Article } from '@/types/portal';

function getYoutubeId(url: string | null): string | null {
  if (!url) return null;
  const m = url.match(/(?:v=|\/shorts\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

export default function ArticlePage({ allArticles }: { allArticles: Article[] }) {
  const { slug } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    supabase
      .from('articles')
      .select('*, category:categories(*)')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data }) => {
        setArticle((data as Article) || null);
        setLoading(false);
        if (data) {
          supabase.rpc('increment_article_views', { article_slug: slug });
        }
      });
  }, [slug]);

  useEffect(() => {
    if (!article) return;
    document.title = `${article.title} | LsNet Digital`;
    // Inject JSON-LD NewsArticle for Google Discover / SEO
    const scriptId = 'lsnet-jsonld';
    let el = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!el) {
      el = document.createElement('script');
      el.id = scriptId;
      el.type = 'application/ld+json';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article.title,
      description: article.excerpt,
      image: [article.cover_image_url],
      datePublished: article.published_at,
      author: { '@type': 'Person', name: article.author_name },
      publisher: {
        '@type': 'Organization',
        name: 'LsNet Digital',
        logo: { '@type': 'ImageObject', url: 'https://lsnetdigital.com/logo.png' },
      },
    });
    return () => {
      document.title = 'LsNet Digital — Diario de Tecnología, Ciberseguridad, Inversiones y Mundo Digital';
    };
  }, [article]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 space-y-6 animate-pulse">
        <div className="h-10 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-bold">Nota no encontrada</h1>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#0284C7]">
          <ArrowLeft className="h-4 w-4" /> Volver a portada
        </Link>
      </div>
    );
  }

  const shareUrl = `https://lsnetdigital.com/nota/${article.slug}`;
  const ytId = getYoutubeId(article.youtube_url);
  const related = allArticles
    .filter((a) => a.id !== article.id && a.category_id === article.category_id)
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-4">
        <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-widest">
          <Link to="/" className="text-slate-500 hover:text-[#07111F] dark:hover:text-white inline-flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Portada
          </Link>
          {article.category && (
            <>
              <span className="text-slate-300">/</span>
              <Link to={`/seccion/${article.category.slug}`} className="text-[#0284C7] dark:text-[#00D2FF]">
                {article.category.name}
              </Link>
            </>
          )}
        </div>

        <h1 className="font-editorial text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#07111F] dark:text-white">
          {article.title}
        </h1>

        {article.subtitle && (
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed">
            {article.subtitle}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 dark:border-slate-800 py-4">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt={article.author_name} className="h-10 w-10 rounded-full object-cover ring-2 ring-[#00D2FF]/50" />
            <div>
              <div className="text-sm font-bold text-[#07111F] dark:text-white">{article.author_name}</div>
              <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }).format(
                    new Date(article.published_at)
                  )}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {article.reading_time_min} min
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" /> {article.views_count}
                </span>
              </div>
            </div>
          </div>
          <ShareBar title={article.title} url={shareUrl} articleId={article.id} />
        </div>
      </div>

      {/* Cover Image */}
      <figure className="overflow-hidden rounded-2xl bg-slate-900">
        <img
          src={article.cover_image_url}
          alt={article.title}
          className="w-full max-h-[520px] object-cover"
        />
      </figure>

      {/* Embedded YouTube video if linked */}
      {ytId && (
        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black aspect-video shadow-lg">
          <iframe
            src={`https://www.youtube.com/embed/${ytId}`}
            title={article.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {/* Article Body */}
      <div
        className="article-prose mx-auto max-w-3xl text-slate-800 dark:text-slate-200"
        dangerouslySetInnerHTML={{ __html: article.content_html }}
      />

      {/* Tags & Bottom Share */}
      <div className="mx-auto max-w-3xl space-y-6 border-t border-slate-200 dark:border-slate-800 pt-6">
        {article.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {article.tags.map((t) => (
              <Link
                key={t}
                to={`/?q=${encodeURIComponent(t)}`}
                className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-[#FFC800] hover:text-[#07111F] transition-colors"
              >
                #{t}
              </Link>
            ))}
          </div>
        )}
        <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-bold text-[#07111F] dark:text-white">
            ¿Te sirvió esta nota? Compartila:
          </span>
          <ShareBar title={article.title} url={shareUrl} articleId={article.id} compact />
        </div>
      </div>

      {/* Related Stories */}
      {related.length > 0 && (
        <section className="pt-6 space-y-4">
          <h2 className="font-editorial text-2xl font-bold">Seguí leyendo</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/nota/${r.slug}`}
                className="group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628]"
              >
                <img src={r.cover_image_url} alt={r.title} className="h-36 w-full object-cover group-hover:scale-105 transition-transform" />
                <div className="p-4">
                  <h3 className="font-editorial text-base font-bold leading-snug group-hover:text-[#0284C7] dark:group-hover:text-[#00D2FF]">
                    {r.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <NewsletterBox source={`article_${article.slug}`} />
    </article>
  );
}
