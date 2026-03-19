import type { CampaignRow } from '../types';
import { formatBRL, formatPercent, formatNumber } from '../lib/format';

interface Props {
  data: CampaignRow[];
}

export default function CampaignTable({ data }: Props) {
  const cols = [
    { label: 'Campanha', key: 'campaignName', mono: false, align: 'left' as const },
    { label: 'Valor Usado', key: 'valorUsado', mono: true, align: 'right' as const, fmt: formatBRL },
    { label: 'Alcance', key: 'alcance', mono: true, align: 'right' as const, fmt: formatNumber },
    { label: 'CPM', key: 'cpm', mono: true, align: 'right' as const, fmt: formatBRL },
    { label: 'CTR', key: 'ctr', mono: true, align: 'right' as const, fmt: formatPercent },
    { label: 'Resultados', key: 'resultados', mono: true, align: 'right' as const, fmt: formatNumber },
    { label: 'Custo/Result.', key: 'custoPorResultado', mono: true, align: 'right' as const, fmt: formatBRL },
  ];

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--sans)' }}>
        Campanhas
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {cols.map((col) => (
                <th key={col.key} style={{ padding: '10px 16px', textAlign: col.align, fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', fontFamily: 'var(--sans)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.campaignId} style={{ borderBottom: '1px solid var(--border)' }}>
                {cols.map((col) => {
                  const raw = row[col.key as keyof CampaignRow];
                  const val = col.fmt ? col.fmt(raw as number) : String(raw);
                  return (
                    <td key={col.key} style={{ padding: '10px 16px', textAlign: col.align, fontSize: '13px', fontFamily: col.mono ? 'var(--mono)' : 'var(--sans)', color: 'var(--text)', whiteSpace: 'nowrap' }}>
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {data.length === 0 && (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px' }}>
            Nenhuma campanha no período
          </div>
        )}
      </div>
    </div>
  );
}
