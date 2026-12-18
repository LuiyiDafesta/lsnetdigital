import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, LogOut, Shield, UserCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import type { Article } from '@/types/portal';

export default function AuthPage({ allArticles }: { allArticles: Article[] }) {
  const { user, profile, isStaff, bookmarks, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) {
        const low = error.toLowerCase();
        if (low.includes('email not confirmed')) {
          setFeedback({ type: 'err', text: 'Primero confirmá tu cuenta desde el correo de verificación que te enviamos.' });
        } else if (low.includes('invalid login')) {
          setFeedback({ type: 'err', text: 'Correo o contraseña incorrectos. Revisá tus datos e intentá nuevamente.' });
        } else {
          setFeedback({ type: 'err', text: 'No pudimos iniciar sesión. Revisá tus datos e intentá en unos segundos.' });
        }
      }
    } else {
      const { error } = await signUp(email, password, fullName);
      if (error) {
        setFeedback({ type: 'err', text: 'No pudimos crear tu cuenta. Verificá que el correo sea válido y que la contraseña tenga al menos 6 caracteres.' });
      } else {
        setFeedback({
          type: 'ok',
          text: '¡Listo! Revisá tu correo electrónico (y la carpeta de Spam) para confirmar tu cuenta y empezar a usar LsNet Digital.',
        });
      }
    }
    setBusy(false);
  };

  if (user) {
    const saved = allArticles.filter((a) => bookmarks.includes(a.id));
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-[#07111F] text-[#FFC800] flex items-center justify-center font-black text-xl">
              {(profile?.full_name || user.email || 'U')[0].toUpperCase()}
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-bold">{profile?.full_name || 'Lector'}</h1>
              <p className="text-sm text-slate-500">
                {user.email} ·{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  {profile?.role === 'admin' ? 'Administrador' : profile?.role === 'editor' ? 'Editor' : 'Lector'}
                </strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isStaff && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-xl bg-[#07111F] dark:bg-[#FFC800] px-4 py-2 text-xs font-extrabold text-white dark:text-[#07111F]"
              >
                <Shield className="h-4 w-4" /> Ir al Panel Admin
              </Link>
            )}
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-bold hover:border-red-500 hover:text-red-500 cursor-pointer"
            >
              <LogOut className="h-4 w-4" /> Salir
            </button>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-bold flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-[#FFC800]" /> Tus notas guardadas ({saved.length})
          </h2>
          {saved.length === 0 ? (
            <p className="text-sm text-slate-500">Todavía no guardaste ninguna nota. Usá el botón «Guardar» dentro de cualquier artículo.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {saved.map((a) => (
                <Link
                  key={a.id}
                  to={`/nota/${a.slug}`}
                  className="flex gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628] p-4 hover:border-[#00D2FF]"
                >
                  <img src={a.cover_image_url} alt={a.title} className="h-20 w-24 rounded-lg object-cover shrink-0" />
                  <div>
                    <h3 className="font-editorial text-base font-bold leading-snug">{a.title}</h3>
                    <span className="text-xs text-slate-500">{a.reading_time_min} min lectura</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1628] p-7 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#07111F] text-[#FFC800]">
            <UserCheck className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-3xl font-bold">
            {mode === 'login' ? 'Ingresá a LsNet Digital' : 'Creá tu cuenta gratis'}
          </h1>
          <p className="text-xs text-slate-500">
            Guardá tus notas favoritas y recibí alertas de tecnología y seguridad.
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-xl bg-slate-100 dark:bg-slate-900 p-1 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2 cursor-pointer ${mode === 'login' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'}`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2 cursor-pointer ${mode === 'register' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'}`}
          >
            Registrarme
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold mb-1">Nombre completo</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold mb-1">Correo electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Contraseña</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm"
            />
          </div>
          {feedback && (
            <div className={`rounded-xl p-3 text-xs font-semibold ${feedback.type === 'ok' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>
              {feedback.text}
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#07111F] dark:bg-[#FFC800] py-3 text-sm font-extrabold text-white dark:text-[#07111F] hover:opacity-90 cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Procesando...' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
}
