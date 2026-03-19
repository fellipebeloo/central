import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import type { SwipeItem } from '../types';
import { apiFetch } from '../lib/api';
import SwipeIngestForm from '../components/SwipeIngestForm';
import SwipeCard from '../components/SwipeCard';

export default function ClientSwipe() {
  const { id } = useParams<{ id: string }>();
  const [items, setItems] = useState<SwipeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    apiFetch<SwipeItem[]>(`/api/swipe?clientId=${id}`)
      .then(setItems)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete(itemId: string) {
    await apiFetch(`/api/swipe/${itemId}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--sans)', letterSpacing: '-0.4px' }}>Swipe File</div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '4px' }}>
          Referências criativas com sugestões adaptadas ao cliente
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <SwipeIngestForm clientId={id || ''} onIngest={(item) => setItems([item, ...items])} />
      </div>

      {error && <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}

      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px', padding: '40px 0', textAlign: 'center' }}>Carregando...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {items.map((item) => (
            <SwipeCard key={item.id} item={item} onDelete={handleDelete} />
          ))}
          {items.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px' }}>
              Nenhum criativo no swipe file. Cole uma URL acima para começar.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
