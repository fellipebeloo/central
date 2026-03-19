interface Props {
  status: 'ACTIVE' | 'PAUSED';
  onChange: (status: 'ACTIVE' | 'PAUSED') => void;
  disabled?: boolean;
}

export default function AdStatusToggle({ status, onChange, disabled }: Props) {
  const isActive = status === 'ACTIVE';
  return (
    <button
      onClick={() => onChange(isActive ? 'PAUSED' : 'ACTIVE')}
      disabled={disabled}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        padding: '6px 14px',
        borderRadius: '20px',
        border: '1px solid',
        borderColor: isActive ? 'var(--green)' : 'var(--border-light)',
        background: isActive ? 'var(--green-dim)' : 'var(--surface-alt)',
        color: isActive ? 'var(--green)' : 'var(--text-muted)',
        fontFamily: 'var(--sans)',
        fontSize: '12px',
        fontWeight: 600,
        cursor: disabled ? 'wait' : 'pointer',
        transition: 'all 0.2s',
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: isActive ? 'var(--green)' : 'var(--text-muted)', display: 'inline-block', ...(isActive ? { animation: 'pulse 2s infinite' } : {}) }} />
      {isActive ? 'Ativo' : 'Pausado'}
    </button>
  );
}
