import { useState } from 'react';
import type { SwipeItem } from '../types';
import { apiFetch } from '../lib/api';

interface Props {
  clientId: string;
  onIngest: (item: SwipeItem) => void;
}

export default function SwipeIngestForm({ clientId, onIngest }: Props) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    try {
      const item = await apiFetch<SwipeItem>('/api/swipe/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, clientId }),
      });
      onIngest(item);
      setUrl('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)', marginBottom: '12px' }}>
        Adicionar criativo de referência
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="URL do Instagram ou Meta Ads Library..."
          style={{ flex: 1, background: 'var(--surface-alt)', border: '1px solid var(--border-light)', color: 'var(--text)', borderRadius: '8px', padding: '9px 14px', fontFamily: 'var(--sans)', fontSize: '13px', outline: 'none' }}
        />
        <button type="submit" disabled={loading}
          style={{ padding: '9px 20px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontFamily: 'var(--sans)', fontWeight: 600, cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1, whiteSpace: 'nowrap' }}>
          {loading ? 'Processando...' : '+ Ingerir'}
        </button>
      </div>
      {error && <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}
      <div style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)' }}>
        Suporte: Instagram Reels · Meta Ads Library
      </div>
    </form>
  );
}
