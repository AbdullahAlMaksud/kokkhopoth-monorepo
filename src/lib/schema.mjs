export const schema = [
  "CREATE TABLE IF NOT EXISTS channel_videos (youtube_id TEXT PRIMARY KEY CHECK (youtube_id ~ '^[A-Za-z0-9_-]{11}$'), title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 180), published BOOLEAN NOT NULL DEFAULT false, updated TIMESTAMPTZ NOT NULL DEFAULT now())",
  "CREATE INDEX IF NOT EXISTS channel_videos_published ON channel_videos (updated DESC) WHERE published",

  "CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, description TEXT NOT NULL, image TEXT NOT NULL, price INTEGER NOT NULL CHECK(price >= 0), published INTEGER NOT NULL, updated TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS products_published_time ON products (published,updated DESC)",
  "CREATE TABLE IF NOT EXISTS page_views (target TEXT PRIMARY KEY, total INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS view_receipts (receipt TEXT PRIMARY KEY, expires BIGINT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS receipt_expiry ON view_receipts (expires)",
  "CREATE TABLE IF NOT EXISTS articles (id TEXT PRIMARY KEY, payload TEXT NOT NULL, published INTEGER NOT NULL, updated TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS daily_pins (day TEXT PRIMARY KEY, story_id TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS inbox (url TEXT PRIMARY KEY, title TEXT NOT NULL, source TEXT NOT NULL, added TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS articles_published_time ON articles (published,updated DESC)",
  "CREATE INDEX IF NOT EXISTS inbox_added ON inbox (added DESC)",
];
