interface Props {
  value: boolean;
  onChange: (v: boolean) => void;
}

export default function AdvantagePlusToggle({ value, onChange }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: '40px',
          height: '22px',
          borderRadius: '11px',
          background: value ? 'var(--accent)' : 'var(--surface-alt)',
          border: `1px solid ${value ? 'var(--accent)' : 'var(--border-light)'}`,
          cursor: 'pointer',
          position: 'relative',
          transition: 'all 0.2s',
          padding: 0,
        }}
      >
        <span style={{
          position: 'absolute',
          top: '2px',
          left: value ? '20px' : '2px',
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          background: '#fff',
          transition: 'left 0.2s',
        }} />
      </button>
      <span style={{ fontSize: '13px', fontFamily: 'var(--sans)', color: value ? 'var(--accent)' : 'var(--text-dim)', fontWeight: value ? 600 : 400 }}>
        Advantage+
      </span>
      {value && (
        <span style={{ fontSize: '10px', background: 'var(--accent-dim)', color: 'var(--accent)', padding: '2px 8px', borderRadius: '4px', fontFamily: 'var(--sans)', fontWeight: 600 }}>
          ATIVO
        </span>
      )}
    </div>
  );
}
