import { useState } from 'react';
import { Bookmark, Check, Link2, Share2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface Props {
  title: string;
  url: string;
  articleId?: number;
  compact?: boolean;
}

export default function ShareBar({ title, url, articleId, compact = false }: Props) {
  const [copied, setCopied] = useState(false);
  const { user, bookmarks, toggleBookmark } = useAuth();
  const navigate = useNavigate();

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const isSaved = articleId ? bookmarks.includes(articleId) : false;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* fallback */
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* cancelled */
      }
    } else {
      copyLink();
    }
  };

  const handleBookmark = () => {
    if (!articleId) return;
    if (!user) {
      navigate('/cuenta');
      return;
    }
    toggleBookmark(articleId);
  };

  const btnCls =
    'inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#00D2FF] hover:text-[#07111F] dark:hover:text-[#00D2FF] transition-colors';

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact && (
        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mr-1">
          Compartir
        </span>
      )}
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btnCls}
        aria-label="Compartir en WhatsApp"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        WhatsApp
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btnCls}
        aria-label="Compartir en X"
      >
        𝕏
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btnCls}
        aria-label="Compartir en Facebook"
      >
        Facebook
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btnCls}
        aria-label="Compartir en LinkedIn"
      >
        LinkedIn
      </a>
      <a
        href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btnCls}
        aria-label="Compartir en Telegram"
      >
        Telegram
      </a>
      <button type="button" onClick={copyLink} className={btnCls}>
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Link2 className="h-3.5 w-3.5" />}
        {copied ? 'Copiado' : 'Copiar'}
      </button>
      {typeof navigator !== 'undefined' && 'share' in navigator && (
        <button type="button" onClick={nativeShare} className={btnCls}>
          <Share2 className="h-3.5 w-3.5" />
          Más
        </button>
      )}
      {articleId && (
        <button
          type="button"
          onClick={handleBookmark}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            isSaved
              ? 'border-[#FFC800] bg-[#FFC800] text-[#07111F]'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#FFC800]'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
          {isSaved ? 'Guardada' : 'Guardar'}
        </button>
      )}
    </div>
  );
}
