import { useState, useEffect } from 'react';
import type { KPIData, TimeSeriesPoint, CampaignRow, AdRow, TimeWindow } from '../types';
import { apiFetch } from '../lib/api';

function getDateRange(window: TimeWindow): { startDate: string; endDate: string } {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  function daysAgo(n: number) {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }

  switch (window) {
    case 'hoje': return { startDate: today, endDate: today };
    case 'ontem': return { startDate: daysAgo(1), endDate: daysAgo(1) };
    case '7d': return { startDate: daysAgo(6), endDate: today };
    case '14d': return { startDate: daysAgo(13), endDate: today };
    case '30d': return { startDate: daysAgo(29), endDate: today };
    case 'mes': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
      return { startDate: start, endDate: today };
    }
    case 'mes-passado': {
      const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastOfLastMonth = new Date(firstOfThisMonth.getTime() - 86400000);
      const firstOfLastMonth = new Date(lastOfLastMonth.getFullYear(), lastOfLastMonth.getMonth(), 1);
      return {
        startDate: firstOfLastMonth.toISOString().slice(0, 10),
        endDate: lastOfLastMonth.toISOString().slice(0, 10),
      };
    }
  }
}

export function useMetaAdsData(window: TimeWindow) {
  const [kpis, setKpis] = useState<KPIData | null>(null);
  const [timeseries, setTimeseries] = useState<TimeSeriesPoint[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [ads, setAds] = useState<AdRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const { startDate, endDate } = getDateRange(window);
    const qs = `?startDate=${startDate}&endDate=${endDate}`;
    setLoading(true);
    setError('');

    Promise.all([
      apiFetch<KPIData>(`/api/metrics/kpis${qs}`),
      apiFetch<TimeSeriesPoint[]>(`/api/metrics/timeseries${qs}`),
      apiFetch<CampaignRow[]>(`/api/metrics/campaigns${qs}`),
      apiFetch<AdRow[]>(`/api/metrics/ads${qs}`),
    ])
      .then(([k, t, c, a]) => { setKpis(k); setTimeseries(t); setCampaigns(c); setAds(a); })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [window]);

  return { kpis, timeseries, campaigns, ads, loading, error };
}
