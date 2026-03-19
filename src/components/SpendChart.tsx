import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { TimeSeriesPoint } from '../types';
import { formatBRL, formatDateBR } from '../lib/format';

interface Props {
  data: TimeSeriesPoint[];
}

export default function SpendChart({ data }: Props) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '20px 24px',
    }}>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
        Gasto diário
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fontFamily: 'var(--mono)', fill: 'var(--text-muted)' }}
            tickFormatter={(v: string) => formatDateBR(v)}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fontFamily: 'var(--mono)', fill: 'var(--text-muted)' }}
            tickFormatter={(v: number) => `R$${v.toFixed(0)}`}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip
            contentStyle={{ background: 'var(--surface-alt)', border: '1px solid var(--border-light)', borderRadius: '8px', fontFamily: 'var(--mono)', fontSize: '12px' }}
            labelStyle={{ color: 'var(--text-dim)', marginBottom: '4px' }}
            formatter={(value: unknown) => [formatBRL(value as number), 'Gasto']}
            labelFormatter={(label: unknown) => formatDateBR(label as string)}
          />
          <Line
            type="monotone"
            dataKey="valorUsado"
            stroke="var(--amber)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
