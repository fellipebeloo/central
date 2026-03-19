import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { TimeWindow } from '../types';
import { useClientMetrics } from '../hooks/useClientMetrics';
import TimeWindowPicker from '../components/TimeWindowPicker';
import KPICards from '../components/KPICards';
import SpendChart from '../components/SpendChart';
import CampaignTable from '../components/CampaignTable';
import AdTable from '../components/AdTable';

export default function ClientDashboard() {
  const { id } = useParams<{ id: string }>();
  const [window, setWindow] = useState<TimeWindow>('30d');
  const { kpis, timeseries, campaigns, ads, loading, error } = useClientMetrics(id || '', window);

  return (
    <div style={{ maxWidth: '1100px' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--sans)', letterSpacing: '-0.4px' }}>Dashboard</div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '4px' }}>
          Métricas filtradas por conta vinculada ·{' '}
          <Link to={`/clientes/${id}`} style={{ color: 'var(--accent)', textDecoration: 'none' }}>editar ficha</Link>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <TimeWindowPicker value={window} onChange={setWindow} />
      </div>

      {error && (
        <div style={{ background: 'var(--amber-dim)', border: '1px solid var(--amber)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: 'var(--amber)', fontFamily: 'var(--sans)' }}>
          {error === 'Cliente sem conta de anúncio vinculada'
            ? (<>Este cliente não tem conta de anúncio configurada. <Link to={`/clientes/${id}`} style={{ color: 'var(--amber)', fontWeight: 600 }}>Preencher ficha</Link></>)
            : error}
        </div>
      )}

      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px', padding: '40px 0', textAlign: 'center' }}>Carregando...</div>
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
