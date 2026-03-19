-- Meta Ads data
CREATE TABLE IF NOT EXISTS meta_account (
  account_id   TEXT PRIMARY KEY,
  name         TEXT,
  currency     TEXT,
  timezone     TEXT,
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meta_ad_metrics (
  ad_id         TEXT NOT NULL,
  date_ref      TEXT NOT NULL,
  ad_name       TEXT,
  adset_id      TEXT,
  adset_name    TEXT,
  campaign_id   TEXT,
  campaign_name TEXT,
  account_id    TEXT,
  spend         REAL DEFAULT 0,
  impressions   INTEGER DEFAULT 0,
  cpm           REAL DEFAULT 0,
  clicks        INTEGER DEFAULT 0,
  ctr           REAL DEFAULT 0,
  reach         INTEGER DEFAULT 0,
  frequency     REAL DEFAULT 0,
  results       INTEGER DEFAULT 0,
  cost_per_result REAL DEFAULT 0,
  inline_link_clicks INTEGER DEFAULT 0,
  inline_link_click_ctr REAL DEFAULT 0,
  updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (ad_id, date_ref)
);

CREATE TABLE IF NOT EXISTS meta_financeiro (
  month_start   TEXT PRIMARY KEY,
  spend         REAL DEFAULT 0,
  tax           REAL DEFAULT 0,
  total         REAL DEFAULT 0,
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Central de Clientes
CREATE TABLE IF NOT EXISTS clients (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  niche         TEXT,
  icp           TEXT,
  objective     TEXT,
  ad_account_id TEXT,
  monthly_budget REAL,
  notes         TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS client_funnels (
  id          TEXT PRIMARY KEY,
  client_id   TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  stage       TEXT NOT NULL,
  name        TEXT NOT NULL,
  objective   TEXT,
  copy_hook   TEXT,
  cta         TEXT,
  ad_format   TEXT,
  sort_order  INTEGER DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ai_reports (
  id              TEXT PRIMARY KEY,
  client_id       TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  period_start    TEXT NOT NULL,
  period_end      TEXT NOT NULL,
  metrics_snapshot TEXT NOT NULL,
  analysis        TEXT NOT NULL,
  status          TEXT DEFAULT 'ready',
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS swipe_items (
  id              TEXT PRIMARY KEY,
  client_id       TEXT REFERENCES clients(id) ON DELETE SET NULL,
  source_url      TEXT NOT NULL,
  platform        TEXT,
  transcription   TEXT,
  ai_suggestions  TEXT,
  thumbnail_url   TEXT,
  notes           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ads_created (
  id              TEXT PRIMARY KEY,
  client_id       TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  campaign_id     TEXT NOT NULL,
  adset_id        TEXT NOT NULL,
  headline        TEXT,
  body            TEXT,
  asset_type      TEXT,
  meta_asset_id   TEXT,
  status          TEXT DEFAULT 'PAUSED',
  advantage_plus  INTEGER DEFAULT 0,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
