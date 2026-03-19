import type { TimeWindow } from '../types';

interface Props {
  value: TimeWindow;
  onChange: (v: TimeWindow) => void;
}

const options: { label: string; value: TimeWindow }[] = [
  { label: 'Hoje', value: 'hoje' },
  { label: 'Ontem', value: 'ontem' },
  { label: '7 dias', value: '7d' },
  { label: '14 dias', value: '14d' },
  { label: '30 dias', value: '30d' },
  { label: 'Este mês', value: 'mes' },
  { label: 'Mês passado', value: 'mes-passado' },
];

export default function TimeWindowPicker({ value, onChange }: Props) {
  return (
    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            padding: '5px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            fontFamily: 'var(--mono)',
            fontWeight: 500,
            cursor: 'pointer',
            border: '1px solid',
            transition: 'all 0.15s',
            background: value === opt.value ? 'var(--surface-alt)' : 'transparent',
            borderColor: value === opt.value ? 'var(--border-light)' : 'transparent',
            color: value === opt.value ? 'var(--text)' : 'var(--text-muted)',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
