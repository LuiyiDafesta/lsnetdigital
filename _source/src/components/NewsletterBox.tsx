import { useState, type FormEvent } from 'react';
import { Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function NewsletterBox({ source = 'portal_home' }: { source?: string }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    const cleanEmail = email.trim().toLowerCase();
    const { error } = await supabase.from('subscribers').insert({ email: cleanEmail, source });
    if (error && !error.message.includes('duplicate')) {
      setStatus('err');
      setMsg('No pudimos registrar tu correo. Intentá nuevamente.');
      return;
    }
    // Enviar correo de bienvenida con plantilla oficial de LsNet Digital vía Emailit
    await supabase.functions.invoke('newsletter-subscribe', {
      body: { email: cleanEmail, source },
    }).catch(() => {});

    setStatus('ok');
    setMsg('¡Suscripción confirmada! Te enviamos un correo de bienvenida desde noticias@lsnetdigital.com (revisá tu bandeja de entrada).');
    setEmail('');
  };

  return (
    <section
      id="newsletter"
      className="relative overflow-hidden rounded-2xl bg-[#07111F] text-white border border-slate-800 px-6 py-10 sm:px-10 sm:py-12"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#00D2FF]/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-[#FFC800]/10 blur-3xl" />
      <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00D2FF]/40 bg-slate-900/90 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#00D2FF]">
            <Mail className="h-3.5 w-3.5" />
            Newsletter Semanal Gratuito
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Lo clave del mundo digital, cada domingo en tu correo.
          </h2>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl">
            Alertas reales de ciberseguridad, herramientas prácticas de IA, movimientos en inversiones digitales y tecnología en deportes. Sin spam ni relleno.
          </p>
        </div>

        <div className="lg:col-span-6 min-w-0">
          {status === 'ok' ? (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-emerald-300 text-sm font-semibold">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{msg}</span>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-3">
              <div className="flex flex-wrap sm:flex-nowrap gap-2.5 w-full">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="min-w-[180px] flex-1 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-[#00D2FF] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFC800] px-5 py-3 text-sm font-extrabold text-[#07111F] hover:bg-amber-300 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {status === 'loading' ? 'Guardando...' : 'Suscribirme'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {status === 'err' && <p className="text-xs text-rose-400">{msg}</p>}
              <p className="text-[11px] text-slate-400">
                100% gratis · Enviado desde noticias@lsnetdigital.com · Baja en 1 clic.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
