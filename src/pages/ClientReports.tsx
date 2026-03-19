import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import type { AIReport } from '../types';
import { apiFetch } from '../lib/api';
import AIReportCard from '../components/AIReportCard';

export default function ClientReports() {
  const { id } = useParams<{ id: string }>();
  const [reports, setReports] = useState<AIReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    apiFetch<AIReport[]>(`/api/clients/${id}/reports`)
      .then(setReports)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--sans)', letterSpacing: '-0.4px' }}>
          Relatórios com IA
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '4px' }}>
          Análises geradas pela Claude API com base nos dados do período
        </div>
      </div>

      {error && <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}

      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px', padding: '40px 0', textAlign: 'center' }}>Carregando...</div>
      ) : (
        <AIReportCard
          clientId={id || ''}
          reports={reports}
          onNewReport={(report) => setReports([report, ...reports])}
        />
      )}
    </div>
  );
}
