import { useState } from 'react';
import type { AIReport } from '../types';
import { formatDateBR } from '../lib/format';
import { apiFetch } from '../lib/api';

interface Props {
  clientId: string;
  reports: AIReport[];
  onNewReport: (report: AIReport) => void;
}

export default function AIReportCard({ clientId, reports, onNewReport }: Props) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  async function handleGenerate() {
    if (!startDate || !endDate) { setError('Selecione o período'); return; }
    setGenerating(true);
    setError('');
    try {
      const report = await apiFetch<AIReport>('/api/ai/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, startDate, endDate }),
      });
      onNewReport(report);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Generate form */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)', marginBottom: '14px' }}>
          Gerar novo relatório
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px' }}>De</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
              style={{ background: 'var(--surface-alt)', border: '1px solid var(--border-light)', color: 'var(--text)', borderRadius: '8px', padding: '7px 10px', fontFamily: 'var(--mono)', fontSize: '12px', outline: 'none' }} />
          </div>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px' }}>Até</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
              style={{ background: 'var(--surface-alt)', border: '1px solid var(--border-light)', color: 'var(--text)', borderRadius: '8px', padding: '7px 10px', fontFamily: 'var(--mono)', fontSize: '12px', outline: 'none' }} />
          </div>
          <button onClick={handleGenerate} disabled={generating}
            style={{ padding: '8px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontFamily: 'var(--sans)', fontWeight: 600, cursor: generating ? 'wait' : 'pointer', opacity: generating ? 0.7 : 1 }}>
            {generating ? 'Gerando...' : 'Gerar relatório'}
          </button>
        </div>
        {error && <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}
      </div>

      {/* Reports list */}
      {reports.map((report) => (
        <div key={report.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: expanded === report.id ? '1px solid var(--border)' : 'none' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)' }}>
                {formatDateBR(report.period_start)} – {formatDateBR(report.period_end)}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '2px' }}>
                Gerado em {formatDateBR(report.created_at.slice(0, 10))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => navigator.clipboard.writeText(report.analysis)}
                style={{ padding: '5px 12px', background: 'var(--surface-alt)', border: '1px solid var(--border-light)', color: 'var(--text-dim)', borderRadius: '6px', fontSize: '12px', fontFamily: 'var(--sans)', cursor: 'pointer' }}>
                Copiar
              </button>
              <button
                onClick={() => setExpanded(expanded === report.id ? null : report.id)}
                style={{ padding: '5px 12px', background: 'var(--accent-dim)', border: '1px solid var(--accent)', color: 'var(--accent)', borderRadius: '6px', fontSize: '12px', fontFamily: 'var(--sans)', cursor: 'pointer' }}>
                {expanded === report.id ? 'Fechar' : 'Ver completo'}
              </button>
            </div>
          </div>
          {expanded === report.id && (
            <div style={{ padding: '20px', fontSize: '13px', color: 'var(--text)', fontFamily: 'var(--sans)', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>
              {report.analysis}
            </div>
          )}
        </div>
      ))}

      {reports.length === 0 && !generating && (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px', padding: '32px' }}>
          Nenhum relatório gerado ainda
        </div>
      )}
    </div>
  );
}
