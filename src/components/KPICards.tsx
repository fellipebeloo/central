import type { KPIData } from '../types';
import { formatBRL, formatPercent, formatNumber } from '../lib/format';

interface Props {
  data: KPIData;
}

interface CardProps {
  label: string;
  value: string;
  color: string;
  dimColor: string;
  delay: number;
}

function KPICard({ label, value, color, dimColor, delay }: CardProps) {
  return (
    <div
      className="fade-up"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '20px 24px',
        animationDelay: `${delay}s`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
        background: color, opacity: 0.6,
      }} />
      <div style={{
        fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em',
        textTransform: 'uppercase', color: 'var(--text-muted)',
        fontFamily: 'var(--sans)', marginBottom: '10px',
      }}>
        {label}
      </div>
      <div style={{
        fontSize: '26px', fontWeight: 700, fontFamily: 'var(--mono)',
        color: 'var(--text)', background: dimColor,
        borderRadius: '8px', padding: '4px 10px', display: 'inline-block',
      }}>
        {value}
      </div>
    </div>
  );
}

export default function KPICards({ data }: Props) {
  const cards = [
    { label: 'Valor Usado', value: formatBRL(data.valorUsado), color: 'var(--amber)', dimColor: 'var(--amber-dim)' },
    { label: 'Alcance', value: formatNumber(data.alcance), color: 'var(--accent)', dimColor: 'var(--accent-dim)' },
    { label: 'CTR', value: formatPercent(data.ctr), color: 'var(--green)', dimColor: 'var(--green-dim)' },
    { label: 'CPM', value: formatBRL(data.cpm), color: 'var(--text-dim)', dimColor: 'rgba(122,122,140,0.1)' },
    { label: 'Frequência', value: data.frequencia.toLocaleString('pt-BR', { minimumFractionDigits: 2 }), color: 'var(--purple)', dimColor: 'var(--purple-dim)' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
      {cards.map((card, i) => (
        <KPICard key={card.label} {...card} delay={i * 0.04} />
      ))}
    </div>
  );
}
