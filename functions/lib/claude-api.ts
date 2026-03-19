import type { Env } from './types';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-opus-4-5';

interface Client {
  name: string;
  niche?: string;
  icp?: string;
  objective?: string;
}

interface MetricsSnapshot {
  spend: number;
  reach: number;
  impressions: number;
  ctr: number;
  cpm: number;
  frequency: number;
  results: number;
  costPerResult: number;
  campaigns: unknown[];
}

export async function generateReport(
  env: Env,
  client: Client,
  metrics: MetricsSnapshot,
  period: { start: string; end: string }
): Promise<string> {
  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2000,
      system: `Você é um especialista em tráfego pago com foco em resultado para clínicas odontológicas e outros negócios locais. Analise os dados fornecidos e gere um relatório claro, objetivo e orientado a decisão. Use linguagem profissional mas acessível. Estruture com: Resumo Executivo, Pontos Fortes, Pontos de Atenção e Recomendações para o próximo período.`,
      messages: [{
        role: 'user',
        content: `Cliente: ${client.name}
Nicho: ${client.niche || 'N/A'}
Objetivo: ${client.objective || 'N/A'}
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

  const data = await response.json() as { content: Array<{ text: string }> };
  return data.content[0].text;
}

export async function generateCreativeSuggestions(
  env: Env,
  client: Client,
  transcription: string
): Promise<Array<{ hook: string; script: string; headline: string; cta: string }>> {
  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1500,
      system: `Você é um especialista em criação de anúncios para redes sociais, especialmente para negócios locais e clínicas. Analise criativos de referência e gere adaptações originais. Responda APENAS com um JSON válido no formato especificado, sem texto extra.`,
      messages: [{
        role: 'user',
        content: `Criativo de referência (transcrição):
"${transcription}"

Cliente: ${client.name}
Nicho: ${client.niche || 'N/A'}
ICP: ${client.icp || 'N/A'}
Objetivo da campanha: ${client.objective || 'N/A'}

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

  const data = await response.json() as { content: Array<{ text: string }> };
  const parsed = JSON.parse(data.content[0].text) as { suggestions: Array<{ hook: string; script: string; headline: string; cta: string }> };
  return parsed.suggestions;
}

export async function generateAdCopy(
  env: Env,
  client: Client,
  assetType: string,
  context?: string
): Promise<Array<{ headline: string; body: string }>> {
  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 800,
      system: `Você é especialista em copywriting para anúncios no Meta Ads. Crie copies diretos, que geram cliques e conversões. Foco em clareza, benefício e urgência. Responda APENAS com JSON válido, sem texto extra.`,
      messages: [{
        role: 'user',
        content: `Cliente: ${client.name}
Nicho: ${client.niche || 'N/A'}
ICP: ${client.icp || 'N/A'}
Objetivo: ${client.objective || 'N/A'}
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

  const data = await response.json() as { content: Array<{ text: string }> };
  const parsed = JSON.parse(data.content[0].text) as { options: Array<{ headline: string; body: string }> };
  return parsed.options;
}
