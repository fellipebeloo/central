import { useState } from 'react';
import type { SwipeItem, CreativeSuggestion } from '../types';
import { formatDateBR } from '../lib/format';

interface Props {
  item: SwipeItem;
  onDelete: (id: string) => void;
}

export default function SwipeCard({ item, onDelete }: Props) {
  const [showTranscription, setShowTranscription] = useState(false);
  const suggestions: CreativeSuggestion[] = item.ai_suggestions ? JSON.parse(item.ai_suggestions) : [];

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ display: 'flex', gap: '14px', padding: '16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ width: '60px', height: '60px', background: 'var(--surface-alt)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {item.thumbnail_url
            ? <img src={item.thumbnail_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
            : <span style={{ fontSize: '24px' }}>▶</span>}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '11px', fontFamily: 'var(--sans)', color: 'var(--text-muted)', marginBottom: '4px' }}>
                <span style={{ background: item.platform === 'instagram' ? 'rgba(225,48,108,0.15)' : 'var(--accent-dim)', color: item.platform === 'instagram' ? '#e1306c' : 'var(--accent)', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 600 }}>
                  {item.platform === 'instagram' ? 'Instagram' : 'Meta Library'}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-dim)', fontFamily: 'var(--mono)', wordBreak: 'break-all' }}>
                {item.source_url.slice(0, 60)}{item.source_url.length > 60 ? '...' : ''}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>{formatDateBR(item.created_at.slice(0, 10))}</span>
              <button onClick={() => onDelete(item.id)} style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: '14px' }}>×</button>
            </div>
          </div>
        </div>
      </div>

      {/* Transcription */}
      {item.transcription && (
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
          <button onClick={() => setShowTranscription(!showTranscription)} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', fontFamily: 'var(--sans)', fontSize: '12px', cursor: 'pointer', padding: 0 }}>
            {showTranscription ? '▲' : '▼'} Transcrição
          </button>
          {showTranscription && (
            <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text)', fontFamily: 'var(--sans)', lineHeight: '1.6', background: 'var(--surface-alt)', padding: '10px 12px', borderRadius: '8px' }}>
              {item.transcription}
            </div>
          )}
        </div>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--sans)' }}>
            Sugestões de criativos
          </div>
          {suggestions.map((s, i) => (
            <div key={i} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border-light)', borderRadius: '10px', padding: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--sans)', marginBottom: '6px' }}>
                {s.hook}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text)', fontFamily: 'var(--sans)', lineHeight: '1.6', marginBottom: '8px' }}>
                {s.script}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '11px', color: 'var(--green)', fontFamily: 'var(--sans)', fontWeight: 600 }}>
                  CTA: {s.cta}
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(s.script)}
                  style={{ padding: '4px 10px', background: 'var(--surface)', border: '1px solid var(--border-light)', color: 'var(--text-dim)', borderRadius: '6px', fontSize: '11px', fontFamily: 'var(--sans)', cursor: 'pointer' }}>
                  Copiar roteiro
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
