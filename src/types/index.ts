export interface KPIData {
  valorUsado: number;
  alcance: number;
  ctr: number;
  cpm: number;
  frequencia: number;
  resultados?: number;
  custoPorResultado?: number;
}

export interface TimeSeriesPoint {
  date: string;
  valorUsado: number;
}

export interface CampaignRow {
  campaignId: string;
  campaignName: string;
  valorUsado: number;
  alcance: number;
  cpm: number;
  ctr: number;
  resultados: number;
  custoPorResultado: number;
}

export interface AdRow {
  adId: string;
  adName: string;
  valorUsado: number;
  alcance: number;
  cpm: number;
  ctr: number;
  impressions: number;
}

export interface AccountInfo {
  name: string;
  accountId: string;
  currency: string;
  timezone: string;
}

export interface FinanceiroMonth {
  monthStart: string;
  spend: number;
  tax: number;
  total: number;
}

export interface FinanceiroData {
  account: AccountInfo;
  months: FinanceiroMonth[];
  updatedAt: string;
}

// Central de Clientes
export interface Client {
  id: string;
  name: string;
  niche?: string;
  icp?: string;
  objective?: string;
  ad_account_id?: string;
  monthly_budget?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ClientFunnel {
  id: string;
  client_id: string;
  stage: 'topo' | 'meio' | 'fundo';
  name: string;
  objective?: string;
  copy_hook?: string;
  cta?: string;
  ad_format?: string;
  sort_order: number;
  created_at: string;
}

export interface AIReport {
  id: string;
  client_id: string;
  period_start: string;
  period_end: string;
  metrics_snapshot: string;
  analysis: string;
  status: 'generating' | 'ready' | 'error';
  created_at: string;
}

export interface SwipeItem {
  id: string;
  client_id?: string;
  source_url: string;
  platform?: 'instagram' | 'meta_library';
  transcription?: string;
  ai_suggestions?: string;
  thumbnail_url?: string;
  notes?: string;
  created_at: string;
}

export interface CreativeSuggestion {
  hook: string;
  script: string;
  headline: string;
  cta: string;
}

export interface AdCreated {
  id: string;
  client_id: string;
  campaign_id: string;
  adset_id: string;
  headline?: string;
  body?: string;
  asset_type?: string;
  meta_asset_id?: string;
  status: 'ACTIVE' | 'PAUSED';
  advantage_plus: boolean;
  created_at: string;
}

export interface CopyOption {
  headline: string;
  body: string;
}

export interface CampaignStructure {
  id: string;
  name: string;
  adsets: AdSetStructure[];
}

export interface AdSetStructure {
  id: string;
  name: string;
}

export type TimeWindow = 'hoje' | 'ontem' | '7d' | '14d' | '30d' | 'mes' | 'mes-passado';
