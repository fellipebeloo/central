import { useState, useEffect } from 'react';
import type { FinanceiroData } from '../types';
import { apiFetch } from '../lib/api';
import { formatBRL, formatMonthBR } from '../lib/format';

export default function Financeiro() {
  const [data, setData] = useState<FinanceiroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('Tudo');

  useEffect(() => {
    apiFetch<FinanceiroData>('/api/metrics/financeiro')
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const years = data ? [...new Set(data.months.map((m) => m.monthStart.slice(0, 4)))].sort() : [];
  const filtered = data?.months.filter((m) => yearFilter === 'Tudo' || m.monthStart.slice(0, 4) === yearFilter) ?? [];
  const maxSpend = Math.max(...filtered.map((m) => m.spend), 1);
  const totals = filtered.reduce((acc, m) => ({ spend: acc.spend + m.spend, tax: acc.tax + m.tax, total: acc.total + m.total }), { spend: 0, tax: 0, total: 0 });

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--sans)', letterSpacing: '-0.4px' }}>
          Financeiro
        </div>
        {data?.account && (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '4px' }}>
            {data.account.name}
          </div>
        )}
      </div>

      {error && (
        <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px', padding: '40px 0', textAlign: 'center' }}>Carregando...</div>
      ) : data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            {[
              { label: 'Gasto Total', value: formatBRL(totals.spend), color: 'var(--accent)', dim: 'var(--accent-dim)' },
              { label: 'Impostos', value: formatBRL(totals.tax), color: 'var(--amber)', dim: 'var(--amber-dim)' },
              { label: 'Total Cobrado', value: formatBRL(totals.total), color: 'var(--red)', dim: 'var(--red-dim)' },
            ].map((card) => (
              <div key={card.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px 24px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: card.color }} />
                <div style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginBottom: '10px' }}>{card.label}</div>
                <div style={{ fontSize: '24px', fontWeight: 700, fontFamily: 'var(--mono)', color: 'var(--text)', background: card.dim, borderRadius: '8px', padding: '4px 10px', display: 'inline-block' }}>{card.value}</div>
              </div>
            ))}
          </div>

          {/* Year filter */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {['Tudo', ...years].map((y) => (
              <button key={y} onClick={() => setYearFilter(y)}
                style={{ padding: '5px 12px', borderRadius: '6px', fontSize: '12px', fontFamily: 'var(--mono)', fontWeight: 500, cursor: 'pointer', border: '1px solid', transition: 'all 0.15s', background: yearFilter === y ? 'var(--surface-alt)' : 'transparent', borderColor: yearFilter === y ? 'var(--border-light)' : 'transparent', color: yearFilter === y ? 'var(--text)' : 'var(--text-muted)' }}>
                {y}
              </button>
            ))}
          </div>

          {/* Table */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Mês', 'Gasto', 'Impostos', 'Total'].map((h) => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: h === 'Mês' ? 'left' : 'right', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', fontFamily: 'var(--sans)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => (
                    <tr key={m.monthStart} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '11px 16px', fontSize: '13px', fontFamily: 'var(--sans)', color: 'var(--text)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {formatMonthBR(m.monthStart)}
                          <div style={{ height: '4px', background: 'var(--accent)', borderRadius: '2px', width: `${(m.spend / maxSpend) * 80}px`, opacity: 0.6 }} />
                        </div>
                      </td>
                      <td style={{ padding: '11px 16px', textAlign: 'right', fontSize: '13px', fontFamily: 'var(--mono)', color: 'var(--amber)' }}>{formatBRL(m.spend)}</td>
                      <td style={{ padding: '11px 16px', textAlign: 'right', fontSize: '13px', fontFamily: 'var(--mono)', color: 'var(--red)' }}>{formatBRL(m.tax)}</td>
                      <td style={{ padding: '11px 16px', textAlign: 'right', fontSize: '13px', fontFamily: 'var(--mono)', color: 'var(--text)', fontWeight: 600 }}>{formatBRL(m.total)}</td>
                    </tr>
                  ))}
                  <tr style={{ background: 'var(--surface-alt)' }}>
                    <td style={{ padding: '11px 16px', fontSize: '12px', fontFamily: 'var(--sans)', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total</td>
                    <td style={{ padding: '11px 16px', textAlign: 'right', fontSize: '13px', fontFamily: 'var(--mono)', color: 'var(--amber)', fontWeight: 700 }}>{formatBRL(totals.spend)}</td>
                    <td style={{ padding: '11px 16px', textAlign: 'right', fontSize: '13px', fontFamily: 'var(--mono)', color: 'var(--red)', fontWeight: 700 }}>{formatBRL(totals.tax)}</td>
                    <td style={{ padding: '11px 16px', textAlign: 'right', fontSize: '13px', fontFamily: 'var(--mono)', color: 'var(--text)', fontWeight: 700 }}>{formatBRL(totals.total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          {data.updatedAt && (
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--mono)', textAlign: 'right' }}>
              Atualizado em {data.updatedAt}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
