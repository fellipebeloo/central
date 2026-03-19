import { useState } from 'react';
import type { CopyOption } from '../types';
import { apiFetch } from '../lib/api';

interface Props {
  clientId: string;
  assetType: 'video' | 'image' | '';
  headline: string;
  body: string;
  onHeadlineChange: (v: string) => void;
  onBodyChange: (v: string) => void;
}

export default function CopyEditor({ clientId, assetType, headline, body, onHeadlineChange, onBodyChange }: Props) {
  const [options, setOptions] = useState<CopyOption[]>([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate() {
    setGenerating(true);
    setError('');
    try {
      const data = await apiFetch<{ options: CopyOption[] }>('/api/ads/generate-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, assetType }),
      });
      setOptions(data.options);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setGenerating(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'var(--surface-alt)',
    border: '1px solid var(--border-light)',
    color: 'var(--text)',
    borderRadius: '8px',
    padding: '9px 12px',
    fontFamily: 'var(--sans)',
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Título (máx 40 caracteres)
        </label>
        <input value={headline} onChange={(e) => onHeadlineChange(e.target.value)} maxLength={40} style={inputStyle} placeholder="Título do anúncio" />
        <div style={{ textAlign: 'right', fontSize: '10px', color: headline.length > 35 ? 'var(--red)' : 'var(--text-muted)', fontFamily: 'var(--mono)', marginTop: '2px' }}>{headline.length}/40</div>
      </div>
      <div>
        <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Legenda (máx 125 caracteres)
        </label>
        <textarea value={body} onChange={(e) => onBodyChange(e.target.value)} maxLength={125} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Texto do anúncio..." />
        <div style={{ textAlign: 'right', fontSize: '10px', color: body.length > 110 ? 'var(--red)' : 'var(--text-muted)', fontFamily: 'var(--mono)', marginTop: '2px' }}>{body.length}/125</div>
      </div>
      <button onClick={handleGenerate} disabled={generating}
        style={{ alignSelf: 'flex-start', padding: '8px 16px', background: 'var(--purple-dim)', border: '1px solid var(--purple)', color: 'var(--purple)', borderRadius: '8px', fontSize: '13px', fontFamily: 'var(--sans)', fontWeight: 600, cursor: generating ? 'wait' : 'pointer', opacity: generating ? 0.7 : 1 }}>
        {generating ? 'Gerando...' : 'Gerar copy com IA'}
      </button>
      {error && <div style={{ fontSize: '12px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}
      {options.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Opções geradas — clique para usar</div>
          {options.map((opt, i) => (
            <button key={i} onClick={() => { onHeadlineChange(opt.headline); onBodyChange(opt.body); }}
              style={{ background: 'var(--surface-alt)', border: '1px solid var(--border-light)', borderRadius: '10px', padding: '12px', textAlign: 'left', cursor: 'pointer', transition: 'border-color 0.15s' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)', marginBottom: '4px' }}>{opt.headline}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-dim)', fontFamily: 'var(--sans)' }}>{opt.body}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
