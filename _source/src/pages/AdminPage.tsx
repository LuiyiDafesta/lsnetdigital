import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import LinkExt from '@tiptap/extension-link';
import { Plus, Radio, Save, Trash2, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Article, Category, LiveStreamSetting } from '@/types/portal';

interface Props {
  categories: Category[];
  liveStream: LiveStreamSetting | null;
  onRefresh: () => Promise<void>;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

export default function AdminPage({ categories, liveStream, onRefresh }: Props) {
  const { user, isStaff, loading } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [coverUrl, setCoverUrl] = useState('/og-image.png');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id || 1);
  const [tagsText, setTagsText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [liveEnabled, setLiveEnabled] = useState(liveStream?.enabled ?? false);
  const [liveTitle, setLiveTitle] = useState(liveStream?.title ?? 'LsNet Digital EN VIVO');
  const [liveUrl, setLiveUrl] = useState(liveStream?.url ?? 'https://www.youtube.com/@lsnetdigital/live');

  const editor = useEditor({
    extensions: [StarterKit, LinkExt.configure({ openOnClick: false })],
    content: '<p>Escribí el cuerpo de la nota acá...</p>',
  });

  const loadAll = async () => {
    const { data } = await supabase
      .from('articles')
      .select('*, category:categories(*)')
      .order('published_at', { ascending: false });
    if (data) setArticles(data as Article[]);
  };

  useEffect(() => {
    if (isStaff) loadAll();
  }, [isStaff]);

  useEffect(() => {
    if (liveStream) {
      setLiveEnabled(liveStream.enabled);
      setLiveTitle(liveStream.title);
      setLiveUrl(liveStream.url);
    }
  }, [liveStream]);

  if (loading) return <div className="p-12 text-center">Cargando...</div>;
  if (!user || !isStaff) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-bold">Acceso restringido</h1>
        <p className="text-sm text-slate-500">Necesitás una cuenta con rol Admin o Editor en Supabase para gestionar las notas.</p>
        <Link to="/cuenta" className="inline-block rounded-xl bg-[#07111F] text-white px-5 py-2.5 text-sm font-bold">
          Ir a Mi Cuenta
        </Link>
      </div>
    );
  }

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setExcerpt('');
    setCoverUrl('/og-image.png');
    setYoutubeUrl('');
    setCategoryId(categories[0]?.id || 1);
    setTagsText('');
    setIsFeatured(false);
    setIsBreaking(false);
    setStatus('published');
    editor?.commands.setContent('<p></p>');
  };

  const selectArticle = (a: Article) => {
    setEditingId(a.id);
    setTitle(a.title);
    setSubtitle(a.subtitle);
    setExcerpt(a.excerpt);
    setCoverUrl(a.cover_image_url);
    setYoutubeUrl(a.youtube_url || '');
    setCategoryId(a.category_id || categories[0]?.id || 1);
    setTagsText((a.tags || []).join(', '));
    setIsFeatured(a.is_featured);
    setIsBreaking(a.is_breaking);
    setStatus(a.status === 'draft' ? 'draft' : 'published');
    editor?.commands.setContent(a.content_html || '<p></p>');
  };

  const uploadCover = async (file: File) => {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `covers/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('media').upload(path, file, { upsert: true });
    if (error) {
      setMsg('Error subiendo imagen: ' + error.message);
      return;
    }
    const { data } = supabase.storage.from('media').getPublicUrl(path);
    setCoverUrl(data.publicUrl);
    setMsg('Portada subida a Supabase Storage.');
  };

  const saveArticle = async () => {
    if (!title.trim()) return;
    setSaving(true);
    setMsg('');
    const html = editor?.getHTML() || '';
    const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
    const payload = {
      slug: editingId ? undefined : slugify(title),
      title: title.trim(),
      subtitle: subtitle.trim(),
      excerpt: excerpt.trim() || subtitle.trim(),
      content_html: html,
      cover_image_url: coverUrl.trim() || '/og-image.png',
      youtube_url: youtubeUrl.trim() || null,
      category_id: categoryId,
      tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
      is_featured: isFeatured,
      is_breaking: isBreaking,
      status,
      reading_time_min: Math.max(1, Math.round(words / 200)),
      updated_at: new Date().toISOString(),
    };
    const res = editingId
      ? await supabase.from('articles').update(payload).eq('id', editingId)
      : await supabase.from('articles').insert(payload);

    if (res.error) setMsg('Error: ' + res.error.message);
    else {
      setMsg('¡Nota guardada en Supabase!');
      await loadAll();
      await onRefresh();
    }
    setSaving(false);
  };

  const deleteArticle = async (id: number) => {
    if (!confirm('¿Eliminar esta nota?')) return;
    await supabase.from('articles').delete().eq('id', id);
    await loadAll();
    await onRefresh();
    if (editingId === id) resetForm();
  };

  const saveLive = async () => {
    await supabase.from('site_settings').upsert({
      key: 'live_stream',
      value: { enabled: liveEnabled, title: liveTitle, url: liveUrl, platform: 'YouTube' },
      updated_at: new Date().toISOString(),
    });
    await onRefresh();
    setMsg('Banner EN VIVO actualizado.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="font-editorial text-3xl font-extrabold">Redacción &amp; Admin · LsNet Digital</h1>
        <button
          type="button"
          onClick={resetForm}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FFC800] px-4 py-2 text-xs font-extrabold text-[#07111F] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Nueva Nota
        </button>
      </div>

      {/* Live Stream Switch */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628] p-5 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 text-sm font-extrabold">
          <Radio className="h-4 w-4 text-red-500" /> Streaming EN VIVO:
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
          <input type="checkbox" checked={liveEnabled} onChange={(e) => setLiveEnabled(e.target.checked)} />
          Activo
        </label>
        <input value={liveTitle} onChange={(e) => setLiveTitle(e.target.value)} className="flex-1 min-w-[200px] rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-1.5 text-xs" placeholder="Título del vivo" />
        <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} className="flex-1 min-w-[220px] rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-1.5 text-xs" placeholder="URL YouTube/Twitch/Kick" />
        <button type="button" onClick={saveLive} className="rounded-lg bg-[#07111F] dark:bg-[#00D2FF] px-3.5 py-1.5 text-xs font-extrabold text-white dark:text-[#07111F] cursor-pointer">
          Guardar Vivo
        </button>
      </div>

      {msg && <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-300">{msg}</div>}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Articles List */}
        <div className="lg:col-span-4 space-y-2.5">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Notas ({articles.length})</h2>
          {articles.map((a) => (
            <div
              key={a.id}
              className={`rounded-xl border p-3.5 flex items-start justify-between gap-2 ${
                editingId === a.id
                  ? 'border-[#00D2FF] bg-[#00D2FF]/5'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628]'
              }`}
            >
              <button type="button" onClick={() => selectArticle(a)} className="text-left flex-1 cursor-pointer">
                <div className="text-[10px] font-black uppercase text-[#0284C7]">{a.status} · {a.category?.name}</div>
                <div className="text-sm font-bold leading-snug mt-0.5">{a.title}</div>
              </button>
              <button type="button" onClick={() => deleteArticle(a.id)} className="text-slate-400 hover:text-red-500 p-1 cursor-pointer">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* TipTap Editor Form */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628] p-6 space-y-4">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titular principal de la nota..." className="w-full font-editorial text-2xl font-bold bg-transparent border-b border-slate-200 dark:border-slate-700 pb-2 focus:outline-none" />
          <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Bajada / subtítulo periodístico..." className="w-full text-sm bg-transparent border-b border-slate-200 dark:border-slate-700 pb-2 focus:outline-none" />

          <div className="grid sm:grid-cols-2 gap-3">
            <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-bold">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'published' | 'draft')} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-bold">
              <option value="published">Publicada</option>
              <option value="draft">Borrador</option>
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="flex gap-2">
              <input value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="URL de portada" className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-xs" />
              <label className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> Subir
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0])} />
              </label>
            </div>
            <input value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} placeholder="Link YouTube opcional (embed)" className="rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-2 text-xs" />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Destacada en portada</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isBreaking} onChange={(e) => setIsBreaking(e.target.checked)} /> Etiqueta Urgente</label>
            <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="Tags separados por coma" className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent px-3 py-1.5 text-xs font-normal" />
          </div>

          {/* TipTap Toolbar */}
          {editor && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-2 text-xs font-bold">
                <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className="rounded px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer">B</button>
                <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className="rounded px-2 py-1 italic hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer">I</button>
                <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className="rounded px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer">H2</button>
                <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className="rounded px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer">• Lista</button>
                <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className="rounded px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer">1. Pasos</button>
                <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className="rounded px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer">“Cita”</button>
              </div>
              <div className="p-4 text-sm">
                <EditorContent editor={editor} />
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={saveArticle}
            className="inline-flex items-center gap-2 rounded-xl bg-[#07111F] dark:bg-[#FFC800] px-6 py-3 text-sm font-extrabold text-white dark:text-[#07111F] hover:opacity-90 cursor-pointer disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {saving ? 'Guardando...' : editingId ? 'Actualizar Nota' : 'Publicar Nota'}
          </button>
        </div>
      </div>
    </div>
  );
}
