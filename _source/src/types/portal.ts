export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  accent_color: string;
  sort_order: number;
}

export interface Article {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content_html: string;
  cover_image_url: string;
  youtube_url: string | null;
  category_id: number | null;
  author_id: string | null;
  author_name: string;
  reading_time_min: number;
  tags: string[];
  is_featured: boolean;
  is_breaking: boolean;
  status: 'draft' | 'published' | 'scheduled';
  published_at: string;
  views_count: number;
  category?: Category | null;
}

export interface VideoItem {
  id: number;
  title: string;
  youtube_id: string;
  format: 'short' | 'long';
  category_slug: string;
  duration_label: string;
  is_featured: boolean;
  published_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  avatar_url: string | null;
  role: 'reader' | 'editor' | 'admin';
}

export interface LiveStreamSetting {
  enabled: boolean;
  title: string;
  url: string;
  platform: string;
}

export interface BreakingTickerSetting {
  enabled: boolean;
  items: string[];
}
