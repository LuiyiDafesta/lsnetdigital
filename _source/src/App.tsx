import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomePage from '@/pages/HomePage';
import ArticlePage from '@/pages/ArticlePage';
import CategoryPage from '@/pages/CategoryPage';
import AuthPage from '@/pages/AuthPage';
import AdminPage from '@/pages/AdminPage';
import type { Article, BreakingTickerSetting, Category, LiveStreamSetting, VideoItem } from '@/types/portal';

function PortalShell() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [liveStream, setLiveStream] = useState<LiveStreamSetting | null>(null);
  const [ticker, setTicker] = useState<BreakingTickerSetting | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const dl = (window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer;
    if (dl) {
      dl.push({ event: 'page_view', page_path: location.pathname + location.search });
    }
  }, [location.pathname, location.search]);

  const loadData = useCallback(async () => {
    const [catsRes, artsRes, vidsRes, setRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase
        .from('articles')
        .select('*, category:categories(*)')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(30),
      supabase.from('videos').select('*').order('published_at', { ascending: false }).limit(10),
      supabase.from('site_settings').select('*'),
    ]);
    if (catsRes.data) setCategories(catsRes.data as Category[]);
    if (artsRes.data) setArticles(artsRes.data as Article[]);
    if (vidsRes.data) setVideos(vidsRes.data as VideoItem[]);
    if (setRes.data) {
      for (const row of setRes.data as { key: string; value: unknown }[]) {
        if (row.key === 'live_stream') setLiveStream(row.value as LiveStreamSetting);
        if (row.key === 'breaking_ticker') setTicker(row.value as BreakingTickerSetting);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#07111F] text-[#0F172A] dark:text-slate-100">
      <Navbar categories={categories} liveStream={liveStream} ticker={ticker} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage articles={articles} categories={categories} videos={videos} loading={loading} />} />
          <Route path="/nota/:slug" element={<ArticlePage allArticles={articles} />} />
          <Route path="/seccion/:slug" element={<CategoryPage articles={articles} categories={categories} />} />
          <Route path="/cuenta" element={<AuthPage allArticles={articles} />} />
          <Route path="/admin" element={<AdminPage categories={categories} liveStream={liveStream} onRefresh={loadData} />} />
        </Routes>
      </main>
      <Footer categories={categories} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PortalShell />
      </AuthProvider>
    </ThemeProvider>
  );
}
