import { useState } from 'react';
import type { TimeWindow } from '../types';
import { useMetaAdsData } from '../hooks/useMetaAdsData';
import TimeWindowPicker from '../components/TimeWindowPicker';
import KPICards from '../components/KPICards';
import SpendChart from '../components/SpendChart';
import CampaignTable from '../components/CampaignTable';
import AdTable from '../components/AdTable';

const heading: React.CSSProperties = {
  fontSize: '22px', fontWeight: 700, color: 'var(--text)',
  fontFamily: 'var(--sans)', letterSpacing: '-0.4px',
};

export default function MetaAds() {
  const [window, setWindow] = useState<TimeWindow>('30d');
  const { kpis, timeseries, campaigns, ads, loading, error } = useMetaAdsData(window);

  return (
    <div style={{ maxWidth: '1100px' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={heading}>Meta Ads</div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '4px' }}>
          Relatório geral da conta
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <TimeWindowPicker value={window} onChange={setWindow} />
      </div>

      {error && (
        <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px', padding: '40px 0', textAlign: 'center' }}>
          Carregando...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {kpis && <KPICards data={kpis} />}
          {timeseries.length > 0 && <SpendChart data={timeseries} />}
          <CampaignTable data={campaigns} />
          <AdTable data={ads} />
        </div>
      )}
    </div>
  );
}
