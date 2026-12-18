import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types/portal';

interface AuthCtx {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  bookmarks: number[];
  isStaff: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  toggleBookmark: (articleId: number) => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({
  user: null,
  profile: null,
  loading: true,
  bookmarks: [],
  isStaff: false,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => {},
  toggleBookmark: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUserMeta = async (u: User | null) => {
    if (!u) {
      setProfile(null);
      setBookmarks([]);
      return;
    }
    const [{ data: prof }, { data: bms }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', u.id).maybeSingle(),
      supabase.from('bookmarks').select('article_id').eq('user_id', u.id),
    ]);
    if (prof) setProfile(prof as Profile);
    if (bms) setBookmarks(bms.map((b: { article_id: number }) => b.article_id));
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      loadUserMeta(u).finally(() => setLoading(false));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      const u = session?.user ?? null;
      setUser(u);
      loadUserMeta(u);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (!error) {
      // Sincronizar automáticamente al usuario registrado en la audiencia de Emailit CRM
      supabase.functions
        .invoke('newsletter-subscribe', {
          body: { email: email.trim().toLowerCase(), fullName: fullName.trim(), type: 'portal_user' },
        })
        .catch(() => {});
    }
    return { error: error ? error.message : null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const toggleBookmark = async (articleId: number) => {
    if (!user) return;
    const exists = bookmarks.includes(articleId);
    if (exists) {
      setBookmarks((prev) => prev.filter((id) => id !== articleId));
      await supabase.from('bookmarks').delete().eq('user_id', user.id).eq('article_id', articleId);
    } else {
      setBookmarks((prev) => [...prev, articleId]);
      await supabase.from('bookmarks').insert({ user_id: user.id, article_id: articleId });
    }
  };

  const isStaff = profile?.role === 'admin' || profile?.role === 'editor';

  return (
    <AuthContext.Provider value={{ user, profile, loading, bookmarks, isStaff, signIn, signUp, signOut, toggleBookmark }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
