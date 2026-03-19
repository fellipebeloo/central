# CLAUDE.md — Meta Ads Dashboard + Central de Clientes (Cloudflare Pages + D1)

## O que é este projeto

Plataforma operacional de agência construída com React + TypeScript + Vite, hospedada 100% no
Cloudflare (Pages + D1 + Functions). Combina dois produtos:

1. **Meta Ads Dashboard** — relatórios de tráfego pago, KPIs e financeiro.
2. **Central de Clientes** — cérebro operacional: ficha, funil, dashboard por cliente, relatórios
   com IA, Swipe File de criativos e Criador Rápido de Anúncios.

Sem login, sem banco externo, sem servidor próprio. Meta API e Claude API são consumidas
server-side. Nenhum segredo toca o frontend.

---

## Stack

```
Frontend:  React 19 + TypeScript + Vite 7
Styling:   Tailwind CSS v4 + CSS custom properties
Charts:    Recharts (requer dep react-is)
Routing:   React Router v7
Datas:     date-fns + date-fns-tz
Backend:   Cloudflare Pages Functions (file-based routing)
Database:  Cloudflare D1 (SQLite)
APIs:      Meta Marketing API v21.0 · Claude API (Anthropic)
```

### Observações de compatibilidade

- **Vite 7 (não 8):** `@tailwindcss/vite` suporta apenas `^5.2 || ^6 || ^7`.
- **react-is:** Recharts depende mas não lista. Deve estar no `package.json` explicitamente.
- **.npmrc:** `legacy-peer-deps=true` — obrigatório para build no Cloudflare Pages.

---

## Estrutura do Projeto

```
/
├── index.html
├── package.json
├── vite.config.ts
├── .npmrc                              # legacy-peer-deps=true
├── schema.sql                          # Schema D1 completo
│
├── src/
│   ├── main.tsx
│   ├── App.tsx                         # Router principal
│   ├── index.css                       # Design system dark mode
│   │
│   ├── pages/
│   │   ├── MetaAds.tsx                 # Relatório Meta Ads geral
│   │   ├── Financeiro.tsx              # Gasto mensal + impostos
│   │   ├── ClientList.tsx              # /clientes — lista de clientes
│   │   ├── ClientDashboard.tsx         # /clientes/:id/dashboard
│   │   ├── ClientProfile.tsx           # /clientes/:id — ficha completa
│   │   ├── ClientReports.tsx           # /clientes/:id/relatorios
│   │   ├── ClientSwipe.tsx             # /clientes/:id/swipe
│   │   └── AdCreator.tsx               # /clientes/:id/criar-anuncio
│   │
│   ├── components/
│   │   ├── Sidebar.tsx                 # Sidebar com seletor de cliente
│   │   ├── Layout.tsx
│   │   ├── KPICards.tsx
│   │   ├── SpendChart.tsx
│   │   ├── CampaignTable.tsx
│   │   ├── AdTable.tsx
│   │   ├── TimeWindowPicker.tsx
│   │   ├── ClientSelector.tsx          # Dropdown de cliente no topo da sidebar
│   │   ├── FunnelEditor.tsx            # Editor visual de funil
│   │   ├── AIReportCard.tsx            # Card de relatório gerado por IA
│   │   ├── SwipeCard.tsx               # Card do item de swipe file
│   │   ├── SwipeIngestForm.tsx         # Form de ingesta de URL
│   │   ├── AdDropZone.tsx              # Drag-and-drop de criativo
│   │   ├── CopyEditor.tsx              # Editor de título + legenda
│   │   ├── AdStatusToggle.tsx          # Toggle ATIVO / PAUSADO
│   │   └── AdvantagePlusToggle.tsx     # Toggle Advantage+
│   │
│   ├── hooks/
│   │   ├── useMetaAdsData.ts
│   │   ├── useClientMetrics.ts         # KPIs filtrados por cliente
│   │   ├── useClients.ts               # CRUD de clientes
│   │   └── useAdCreator.ts             # Estado do criador de anúncios
│   │
│   ├── lib/
│   │   ├── api.ts                      # fetch() wrapper para /api/*
│   │   └── format.ts
│   │
│   └── types/
│       └── index.ts
│
└── functions/
    ├── api/
    │   ├── metrics/
    │   │   ├── kpis.ts
    │   │   ├── timeseries.ts
    │   │   ├── campaigns.ts
    │   │   ├── ads.ts
    │   │   └── financeiro.ts
    │   ├── sync/
    │   │   └── trigger.ts
    │   │
    │   ├── clients/
    │   │   ├── index.ts                # GET (lista) · POST (criar)
    │   │   ├── [id].ts                 # GET · PUT · DELETE ficha
    │   │   ├── [id]/
    │   │   │   ├── metrics.ts          # GET — KPIs filtrados por ad account vinculada
    │   │   │   ├── funnel.ts           # GET · PUT — funil estratégico
    │   │   │   └── reports.ts          # GET (lista) · POST (gerar novo)
    │   │
    │   ├── swipe/
    │   │   ├── index.ts                # GET lista · DELETE item
    │   │   └── ingest.ts               # POST — URL → transcrição → ideias IA
    │   │
    │   ├── ads/
    │   │   ├── upload-asset.ts         # POST — multipart → Meta Resumable Video/Images API
    │   │   ├── generate-copy.ts        # POST — contexto cliente → Claude API → título + legenda
    │   │   ├── create.ts               # POST — cria Ad completo na Meta API
    │   │   ├── structure.ts            # GET — lista campanhas + conjuntos do cliente
    │   │   └── [adId]/
    │   │       └── status.ts           # PATCH — ACTIVE ↔ PAUSED
    │   │
    │   └── ai/
    │       └── report.ts               # POST — snapshot métricas → Claude API → relatório
    │
    └── lib/
        ├── d1.ts
        ├── meta-api.ts
        ├── claude-api.ts               # NOVO: wrapper para Anthropic API (server-side)
        ├── transcription.ts            # NOVO: integração Apify/RapidAPI para vídeo → texto
        ├── date-utils.ts
        └── types.ts
```

---

## Schema D1 — Tabelas Novas

Adicionar ao `schema.sql` existente:

```sql
-- Clientes da agência
CREATE TABLE IF NOT EXISTS clients (
  id          TEXT PRIMARY KEY,           -- UUID gerado no backend
  name        TEXT NOT NULL,
  niche       TEXT,                       -- ex: 'odontologia', 'imobiliário'
  icp         TEXT,                       -- descrição do cliente ideal
  objective   TEXT,                       -- objetivo principal do cliente
  ad_account_id TEXT,                     -- act_XXXXXXX vinculada
  monthly_budget REAL,
  notes       TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Funil estratégico por cliente
CREATE TABLE IF NOT EXISTS client_funnels (
  id          TEXT PRIMARY KEY,
  client_id   TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  stage       TEXT NOT NULL,              -- 'topo' | 'meio' | 'fundo'
  name        TEXT NOT NULL,             -- ex: 'Consciência', 'Consideração'
  objective   TEXT,
  copy_hook   TEXT,                      -- gancho principal
  cta         TEXT,                      -- ex: 'Saiba mais', 'Agendar'
  ad_format   TEXT,                      -- ex: 'Vídeo 15s', 'Carrossel'
  sort_order  INTEGER DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Relatórios gerados por IA
CREATE TABLE IF NOT EXISTS ai_reports (
  id          TEXT PRIMARY KEY,
  client_id   TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  period_start TEXT NOT NULL,
  period_end   TEXT NOT NULL,
  metrics_snapshot TEXT NOT NULL,        -- JSON com os dados do período
  analysis    TEXT NOT NULL,             -- texto gerado pela Claude API
  status      TEXT DEFAULT 'ready',      -- 'generating' | 'ready' | 'error'
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Swipe File de criativos
CREATE TABLE IF NOT EXISTS swipe_items (
  id            TEXT PRIMARY KEY,
  client_id     TEXT REFERENCES clients(id) ON DELETE SET NULL,
  source_url    TEXT NOT NULL,            -- URL original (Instagram/Meta Library)
  platform      TEXT,                    -- 'instagram' | 'meta_library'
  transcription TEXT,                    -- transcrição do áudio/texto do vídeo
  ai_suggestions TEXT,                   -- JSON com array de sugestões de criativos
  thumbnail_url  TEXT,
  notes         TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Log de anúncios criados pelo Criador Rápido
CREATE TABLE IF NOT EXISTS ads_created (
  id            TEXT PRIMARY KEY,        -- ad_id retornado pela Meta API
  client_id     TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  campaign_id   TEXT NOT NULL,
  adset_id      TEXT NOT NULL,
  headline      TEXT,                    -- título do anúncio
  body          TEXT,                    -- legenda
  asset_type    TEXT,                    -- 'video' | 'image'
  meta_asset_id TEXT,                    -- video_id ou image_hash da Meta
  status        TEXT DEFAULT 'PAUSED',   -- 'ACTIVE' | 'PAUSED'
  advantage_plus INTEGER DEFAULT 0,      -- 0 | 1
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
```

---

## Variáveis de Ambiente

```
META_ACCESS_TOKEN       Token Meta long-lived
META_AD_ACCOUNT_ID      ID padrão da conta (act_XXXXXXX)
SYNC_SECRET             Bearer para /api/sync
ANTHROPIC_API_KEY       Chave Claude API (server-side apenas — NUNCA no frontend)
APIFY_TOKEN             Token Apify para extração de vídeos (opcional)
RAPIDAPI_KEY            Chave RapidAPI para fallback de transcrição (opcional)
```

Interface Env atualizada (`functions/lib/types.ts`):

```typescript
export interface Env {
  META_ACCESS_TOKEN: string;
  META_AD_ACCOUNT_ID: string;
  SYNC_SECRET: string;
  ANTHROPIC_API_KEY: string;
  APIFY_TOKEN?: string;
  RAPIDAPI_KEY?: string;
  DB: D1Database;
}
```

---

## Módulo: Ficha do Cliente (`/clientes/:id`)

### O que é

Página central de cada cliente. Funciona como o "dossiê" do cliente — concentra tudo que a
equipe precisa saber antes de abrir qualquer outra aba.

### Campos da ficha

| Campo           | Tipo     | Descrição                                       |
|-----------------|----------|-------------------------------------------------|
| Nome            | texto    | Nome do cliente / empresa                       |
| Nicho           | select   | odontologia, imobiliário, educação, etc.        |
| ICP             | textarea | Descrição do cliente ideal                      |
| Objetivo        | textarea | Objetivo principal da campanha (ex: leads)      |
| Conta de anúncio| texto    | act_XXXXXXX vinculada                           |
| Budget mensal   | número   | Em BRL                                          |
| Observações     | textarea | Qualquer contexto relevante                     |

### Comportamento

- Ao salvar, `updated_at` é atualizado via `PUT /api/clients/:id`.
- O `ad_account_id` desta ficha é o que filtra os dados de métricas em `/clientes/:id/dashboard`.
- Se o cliente não tiver `ad_account_id` preenchido, o dashboard exibe estado vazio com CTA para
  preencher a ficha.

---

## Módulo: Dashboard do Cliente (`/clientes/:id/dashboard`)

### O que é

Versão filtrada do Meta Ads Dashboard, mas escoped para a conta vinculada ao cliente. Mesmo
componente `KPICards`, `SpendChart`, `CampaignTable` e `AdTable`, mas consumindo
`GET /api/clients/:id/metrics` em vez de `/api/metrics/*`.

### Backend: `functions/api/clients/[id]/metrics.ts`

Recebe `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` igual aos outros endpoints.

```typescript
// Query filtrada por ad_account_id do cliente
const client = await db.prepare(
  'SELECT ad_account_id FROM clients WHERE id = ?'
).bind(clientId).first();

const rows = await db.prepare(`
  SELECT ... FROM meta_ad_metrics
  WHERE account_id = ? AND date BETWEEN ? AND ?
`).bind(client.ad_account_id, startDate, endDate).all();
```

---

## Módulo: Relatórios com IA (`/clientes/:id/relatorios`)

### O que é

Gerador de relatórios narrativos. O usuário seleciona um período, clica em "Gerar relatório" e a
IA analisa os dados daquele período e escreve uma análise completa em português.

### Fluxo

```
Frontend seleciona período
    │
    POST /api/ai/report  { clientId, startDate, endDate }
    │
    ├── Busca métricas do cliente no D1 (snapshot)
    ├── Busca ficha + objetivo do cliente no D1
    │
    POST https://api.anthropic.com/v1/messages
    │   model: claude-opus-4-5
    │   system: prompt de analista de tráfego pago
    │   user: métricas + contexto do cliente
    │
    ├── Salva resultado em ai_reports (D1)
    └── Retorna { id, analysis, createdAt }
```

### Prompt do relatório (`functions/lib/claude-api.ts`)

```typescript
export async function generateReport(
  env: Env,
  client: Client,
  metrics: MetricsSnapshot,
  period: { start: string; end: string }
): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 2000,
      system: `Você é um especialista em tráfego pago com foco em resultado para clínicas odontológicas
e outros negócios locais. Analise os dados fornecidos e gere um relatório claro, objetivo e
orientado a decisão. Use linguagem profissional mas acessível. Estruture com: Resumo Executivo,
Pontos Fortes, Pontos de Atenção e Recomendações para o próximo período.`,
      messages: [{
        role: 'user',
        content: `Cliente: ${client.name}
Nicho: ${client.niche}
Objetivo: ${client.objective}
Período: ${period.start} a ${period.end}

Métricas:
- Valor investido: R$ ${metrics.spend.toFixed(2)}
- Alcance: ${metrics.reach.toLocaleString('pt-BR')}
- Impressões: ${metrics.impressions.toLocaleString('pt-BR')}
- CTR: ${metrics.ctr.toFixed(2)}%
- CPM: R$ ${metrics.cpm.toFixed(2)}
- Frequência: ${metrics.frequency.toFixed(2)}
- Resultados (leads/conversões): ${metrics.results}
- Custo por resultado: R$ ${metrics.costPerResult.toFixed(2)}

Campanhas ativas: ${JSON.stringify(metrics.campaigns, null, 2)}

Gere o relatório completo.`,
      }],
    }),
  });

  const data = await response.json();
  return data.content[0].text;
}
```

### Frontend: `AIReportCard.tsx`

- Lista os relatórios anteriores com data e período.
- Botão "Gerar novo relatório" abre seletor de período → chama o endpoint → exibe loading →
  mostra o texto.
- Cada relatório tem botão "Copiar" e "Ver completo".
- Status `generating` mostra spinner — o endpoint é síncrono mas pode demorar ~5s.

---

## Módulo: Swipe File de Criativos (`/clientes/:id/swipe`)

### O que é

Pasta de referências criativas. O usuário cola o link de um vídeo do Instagram ou da Biblioteca
de Anúncios da Meta, a IA extrai a transcrição e gera sugestões de novos criativos adaptados
ao cliente.

### Fluxo de ingesta

```
Usuário cola URL  →  POST /api/swipe/ingest  { url, clientId }
    │
    ├── Detecta plataforma (Instagram ou Meta Ads Library)
    │
    ├── [Instagram] Apify Instagram Reel Scraper
    │     → retorna { caption, videoUrl, thumbnailUrl }
    │     → download do áudio via videoUrl
    │     → transcrição via Whisper API ou AssemblyAI
    │
    ├── [Meta Library] RapidAPI Meta Ads Library endpoint
    │     → retorna { body_text, video_hd_url }
    │     → transcrição via áudio (se vídeo) ou extrai body_text direto
    │
    ├── Claude API → gera 3 sugestões de criativos adaptados ao ICP do cliente
    │
    └── Salva em swipe_items (D1) → retorna item completo
```

### Backend: `functions/api/swipe/ingest.ts`

```typescript
// Estrutura básica do endpoint
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const { url, clientId } = await request.json();

  // 1. Busca dados do cliente para contextualizar as sugestões
  const client = await db.prepare(
    'SELECT * FROM clients WHERE id = ?'
  ).bind(clientId).first();

  // 2. Extrai conteúdo da URL
  const { transcription, thumbnailUrl } = await extractFromUrl(env, url);

  // 3. Gera sugestões com IA
  const suggestions = await generateCreativeSuggestions(env, client, transcription);

  // 4. Salva no D1
  await db.prepare(`
    INSERT INTO swipe_items (id, client_id, source_url, transcription, ai_suggestions, thumbnail_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(), clientId, url, transcription,
    JSON.stringify(suggestions), thumbnailUrl
  ).run();
};
```

### Prompt de sugestões de criativos

```typescript
async function generateCreativeSuggestions(
  env: Env,
  client: Client,
  transcription: string
): Promise<CreativeSuggestion[]> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    // ...headers
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 1500,
      system: `Você é um especialista em criação de anúncios para redes sociais, especialmente
para negócios locais e clínicas. Analise criativos de referência e gere adaptações originais.
Responda APENAS com um JSON válido no formato especificado, sem texto extra.`,
      messages: [{
        role: 'user',
        content: `Criativo de referência (transcrição):
"${transcription}"

Cliente: ${client.name}
Nicho: ${client.niche}
ICP: ${client.icp}
Objetivo da campanha: ${client.objective}

Gere 3 sugestões de criativos adaptados a este cliente. Responda com JSON:
{
  "suggestions": [
    {
      "hook": "gancho dos primeiros 3 segundos",
      "script": "roteiro completo do vídeo ou texto do anúncio",
      "headline": "título do anúncio",
      "cta": "chamada para ação"
    }
  ]
}`,
      }],
    }),
  });

  const data = await response.json();
  const parsed = JSON.parse(data.content[0].text);
  return parsed.suggestions;
}
```

### Frontend: `SwipeCard.tsx`

Cada item exibe:
- Thumbnail (se disponível) ou placeholder com ícone de vídeo
- Transcrição colapsável
- 3 cards de sugestão com hook, roteiro, headline e CTA
- Botão "Copiar roteiro" em cada sugestão
- Badge de origem (Instagram / Meta Library)
- Botão de exclusão

---

## Módulo: Criador Rápido de Anúncios (`/clientes/:id/criar-anuncio`)

### O que é

Interface para criar anúncios diretamente via Meta API sem abrir o Ads Manager. Drag-and-drop
do criativo, editor de copy com geração por IA, seleção de campanha/conjunto e controle de
status + Advantage+.

### Fluxo completo

```
1. Usuário arrasta vídeo ou imagem para o AdDropZone
      │
      POST /api/ads/upload-asset (multipart/form-data)
      │   ├── Vídeo → Meta Resumable Video Upload API (reels_upload_params)
      │   └── Imagem → POST /{ad-account}/adimages  { filename: base64 }
      │   Retorna { assetId, assetType }
      │
2. Usuário escreve título e legenda
   OU clica "✦ Gerar copy com IA"
      │
      POST /api/ads/generate-copy
      │   { clientId, assetType, transcription? }
      │   → Claude API → { headline, body } (3 variações)
      │   Usuário escolhe ou edita
      │
3. Usuário seleciona campanha + conjunto
      │
      GET /api/ads/structure?clientId=X
      │   → Meta API: lista campanhas ativas da conta
      │   → Meta API: lista ad sets da campanha selecionada
      │
4. Configura Advantage+ e status inicial
      │
      POST /api/ads/create
      │   { clientId, campaignId, adsetId, assetId, assetType,
      │     headline, body, status, advantagePlus }
      │
      Backend:
      ├── POST /{ad-account}/adcreatives (cria o criativo)
      ├── POST /{ad-account}/ads (vincula ao ad set)
      └── INSERT INTO ads_created (D1) — log local
      │
      Retorna { adId, status }
      │
5. Anúncio aparece na lista "Criados aqui"
   com toggle ATIVO / PAUSADO
      │
      PATCH /api/ads/:adId/status
      │   → POST /{ad-account}/ads/{adId}  { status: 'ACTIVE' | 'PAUSED' }
      └── UPDATE ads_created SET status = ? WHERE id = ? (D1)
```

### Backend: `functions/api/ads/upload-asset.ts`

```typescript
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const formData = await request.formData();
  const file = formData.get('file') as File;
  const assetType = formData.get('assetType') as 'video' | 'image';
  const accountId = formData.get('accountId') as string;

  if (assetType === 'video') {
    // Meta Resumable Video Upload
    // 1. Iniciar sessão de upload
    const initRes = await fetch(
      `https://graph.facebook.com/v21.0/${accountId}/advideos`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.META_ACCESS_TOKEN}` },
        body: JSON.stringify({
          upload_phase: 'start',
          file_size: file.size,
        }),
      }
    );
    const { upload_session_id, video_id, start_offset, end_offset } =
      await initRes.json();

    // 2. Upload dos chunks (simplificado — chunk único para vídeos < 1GB)
    const buffer = await file.arrayBuffer();
    await fetch(`https://rupload.facebook.com/ads-video/${video_id}`, {
      method: 'POST',
      headers: {
        Authorization: `OAuth ${env.META_ACCESS_TOKEN}`,
        offset: '0',
        file_size: String(file.size),
      },
      body: buffer,
    });

    // 3. Finalizar
    await fetch(`https://graph.facebook.com/v21.0/${accountId}/advideos`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.META_ACCESS_TOKEN}` },
      body: JSON.stringify({ upload_phase: 'finish', upload_session_id }),
    });

    return Response.json({ assetId: video_id, assetType: 'video' });
  }

  if (assetType === 'image') {
    const buffer = await file.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${accountId}/adimages`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.META_ACCESS_TOKEN}` },
        body: JSON.stringify({ [file.name]: base64 }),
      }
    );
    const data = await res.json();
    const imageHash = Object.values(data.images)[0].hash;
    return Response.json({ assetId: imageHash, assetType: 'image' });
  }
};
```

### Backend: `functions/api/ads/generate-copy.ts`

```typescript
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const { clientId, assetType, context } = await request.json();

  const client = await env.DB.prepare(
    'SELECT * FROM clients WHERE id = ?'
  ).bind(clientId).first();

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 800,
      system: `Você é especialista em copywriting para anúncios no Meta Ads. Crie copies diretos,
que geram cliques e conversões. Foco em clareza, benefício e urgência.
Responda APENAS com JSON válido, sem texto extra.`,
      messages: [{
        role: 'user',
        content: `Cliente: ${client.name}
Nicho: ${client.niche}
ICP: ${client.icp}
Objetivo: ${client.objective}
Formato do criativo: ${assetType === 'video' ? 'Vídeo' : 'Imagem estática'}
${context ? `Contexto adicional: ${context}` : ''}

Gere 3 opções de copy para este anúncio. JSON:
{
  "options": [
    { "headline": "título (máx 40 caracteres)", "body": "legenda (máx 125 caracteres)" }
  ]
}`,
      }],
    }),
  });

  const data = await response.json();
  const parsed = JSON.parse(data.content[0].text);
  return Response.json(parsed);
};
```

### Backend: `functions/api/ads/create.ts`

```typescript
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const {
    clientId, adsetId, assetId, assetType,
    headline, body, status, advantagePlus,
  } = await request.json();

  const client = await env.DB.prepare(
    'SELECT ad_account_id FROM clients WHERE id = ?'
  ).bind(clientId).first();

  const accountId = client.ad_account_id;
  const token = env.META_ACCESS_TOKEN;

  // 1. Criar o Ad Creative
  const creativePayload: Record<string, unknown> = {
    name: `Creative – ${headline.slice(0, 30)}`,
    title: headline,
    body,
    ...(assetType === 'video'
      ? { video_data: { video_id: assetId, title: headline, message: body } }
      : { image_hash: assetId }),
    ...(advantagePlus ? { is_dsa_eligible: true } : {}),
  };

  const creativeRes = await fetch(
    `https://graph.facebook.com/v21.0/${accountId}/adcreatives`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(creativePayload),
    }
  );
  const { id: creativeId } = await creativeRes.json();

  // 2. Criar o Ad
  const adRes = await fetch(
    `https://graph.facebook.com/v21.0/${accountId}/ads`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: headline.slice(0, 50),
        adset_id: adsetId,
        creative: { creative_id: creativeId },
        status,
      }),
    }
  );
  const { id: adId } = await adRes.json();

  // 3. Log no D1
  await env.DB.prepare(`
    INSERT INTO ads_created
      (id, client_id, adset_id, headline, body, asset_type, meta_asset_id, status, advantage_plus)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    adId, clientId, adsetId, headline, body, assetType, assetId,
    status, advantagePlus ? 1 : 0
  ).run();

  return Response.json({ adId, status });
};
```

### Backend: `functions/api/ads/[adId]/status.ts`

```typescript
export const onRequestPatch: PagesFunction<Env> = async ({ params, request, env }) => {
  const { adId } = params;
  const { status, accountId } = await request.json(); // 'ACTIVE' | 'PAUSED'

  // Atualiza na Meta API
  await fetch(`https://graph.facebook.com/v21.0/${adId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.META_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

  // Atualiza log local
  await env.DB.prepare(
    'UPDATE ads_created SET status = ? WHERE id = ?'
  ).bind(status, adId).run();

  return Response.json({ adId, status });
};
```

### Frontend: `AdCreator.tsx` — estrutura de componentes

```
AdCreator
├── AdDropZone           → drag-and-drop + preview do criativo
│     state: file, assetId, assetType, uploadProgress
│
├── CopyEditor           → inputs de título e legenda
│     state: headline, body, generatedOptions
│     ├── Botão "✦ Gerar com IA" → POST /api/ads/generate-copy
│     └── Cards de opções geradas → clique substitui os campos
│
├── CampaignSelector     → GET /api/ads/structure → select campanha → select conjunto
│
├── AdvantagePlusToggle  → toggle boolean
│
├── AdStatusToggle       → ATIVO (verde) / PAUSADO (cinza) — estado inicial
│
└── Botão "Criar anúncio"
      → POST /api/ads/create
      → sucesso: adiciona na lista abaixo com toggle de status
```

### Frontend: Lista "Criados aqui"

Tabela abaixo do formulário listando anúncios criados via esta interface:

| Criativo | Headline | Conjunto | Status | Advantage+ | Data |
|----------|----------|----------|--------|------------|------|
| preview  | texto    | nome     | toggle | badge      | data |

- O toggle de status chama `PATCH /api/ads/:adId/status` instantaneamente.
- Anúncios criados no Ads Manager não aparecem aqui (apenas os do log D1).

---

## Roteamento (`src/App.tsx`)

```tsx
<BrowserRouter>
  <Routes>
    <Route element={<Layout />}>
      {/* Meta Ads Dashboard (existente) */}
      <Route path="/" element={<Navigate to="/meta-ads" />} />
      <Route path="/meta-ads" element={<MetaAds />} />
      <Route path="/financeiro" element={<Financeiro />} />

      {/* Central de Clientes (novo) */}
      <Route path="/clientes" element={<ClientList />} />
      <Route path="/clientes/:id" element={<ClientProfile />} />
      <Route path="/clientes/:id/dashboard" element={<ClientDashboard />} />
      <Route path="/clientes/:id/relatorios" element={<ClientReports />} />
      <Route path="/clientes/:id/swipe" element={<ClientSwipe />} />
      <Route path="/clientes/:id/criar-anuncio" element={<AdCreator />} />
    </Route>
  </Routes>
</BrowserRouter>
```

---

## Sidebar Atualizada

```
[B] Agência
─────────────────
RELATÓRIOS
  ▶ Meta Ads
  $ Financeiro

CLIENTES
  ○ Lista de clientes

[seletor de cliente ativo]
─────────────────
  ↳ Ficha
  ↳ Dashboard
  ↳ Relatórios IA
  ↳ Swipe File
  ↳ Criar Anúncio
─────────────────
Meta Marketing API · Claude API
```

O `ClientSelector` no topo da seção CLIENTES mantém o cliente ativo no estado global
(`useClients` hook) e propaga o contexto para todas as sub-rotas.

---

## Regras de Segurança (ABSOLUTAS)

- NUNCA expor `ANTHROPIC_API_KEY` no frontend — toda chamada à Claude API é server-side.
- NUNCA expor `META_ACCESS_TOKEN` no frontend — toda chamada à Meta API é server-side.
- Uploads de arquivo sempre passam pelo Functions (multipart → Meta API). O frontend NUNCA
  chama a Meta API diretamente.
- Todo endpoint de escrita (POST, PUT, PATCH, DELETE) deve validar se o `clientId` existe no D1
  antes de qualquer chamada a API externa.
- Respostas de erro sempre em JSON com status HTTP correto — nunca deixar erros 1101 opacos.

---

## Regras de Código

- Sempre TypeScript — nunca JS puro.
- Todos os valores monetários em BRL, formatados com `pt-BR` locale.
- Todas as datas em `America/Sao_Paulo` timezone.
- Font mono (JetBrains Mono) para TODOS os valores numéricos.
- Font sans (DM Sans) para TODOS os textos de interface.
- Seguir o design system dark mode — nunca usar cores claras.
- Componentizar tudo — cada card, tabela, toggle é seu próprio componente.
- Backend: Cloudflare Pages Functions com `PagesFunction<Env>` tipado.
- Banco: queries D1 com prepared statements e `.bind()`.
- Upsert com `ON CONFLICT DO UPDATE` para idempotência.
- Claude API: sempre `model: 'claude-opus-4-5'`, sempre try/catch, sempre retornar erro em JSON.
- Upload de vídeo: usar Meta Resumable Upload — nunca base64 para vídeos.
- Imagens: aceitar JPG e PNG, máximo 30MB (limite Meta API).
- Vídeos: aceitar MP4, máximo 4GB, mínimo 1 segundo.
- Manter Vite na v7 até Tailwind suportar v8.
- Manter `.npmrc` com `legacy-peer-deps=true`.

---

## Limitações Conhecidas

### Transcrição de vídeo do Instagram
O Instagram não tem API pública de download. Para extrair transcrição:
- **Apify** (pago, ~$0.005/run): usa o ator `apify/instagram-reel-scraper`.
- **RapidAPI** (fallback): endpoint `instagram-downloader` retorna `video_url` para download
  posterior.
- Se nenhum estiver configurado, exibir campo de textarea para transcrição manual.

### Meta Ads Library
A Biblioteca de Anúncios tem API pública gratuita com rate limit de 100 req/hora:
```
GET https://graph.facebook.com/v21.0/ads_archive
  ?access_token={token}&search_terms={}&ad_reached_countries=['BR']
  &ad_active_status=ALL&fields=ad_creative_body,ad_creative_link_title,ad_snapshot_url
```
- Extrai o `ad_creative_body` (texto) direto — sem necessidade de transcrição de áudio.
- Para vídeos da biblioteca, usar o `ad_snapshot_url` e tentar extrair via Apify.

### Advantage+
- O campo `is_dsa_eligible` ativa o Advantage+ Shopping Campaigns.
- Para Advantage+ Creative, usar `asset_feed_spec` no creative (documentação Meta v21.0).
- O toggle no frontend ativa a versão mais simples (Shopping) por padrão.
