import { useState } from 'react';
import type { ClientFunnel } from '../types';

interface Props {
  clientId: string;
  funnels: ClientFunnel[];
  onSave: (funnels: ClientFunnel[]) => void;
}

const STAGES = [
  { value: 'topo' as const, label: 'Topo', color: 'var(--accent)' },
  { value: 'meio' as const, label: 'Meio', color: 'var(--purple)' },
  { value: 'fundo' as const, label: 'Fundo', color: 'var(--green)' },
];

export default function FunnelEditor({ clientId, funnels, onSave }: Props) {
  const [items, setItems] = useState<ClientFunnel[]>(funnels);
  const [saving, setSaving] = useState(false);

  function addStage(stage: 'topo' | 'meio' | 'fundo') {
    const newItem: ClientFunnel = {
      id: crypto.randomUUID(),
      client_id: clientId,
      stage,
      name: '',
      sort_order: items.filter((i) => i.stage === stage).length,
      created_at: new Date().toISOString(),
    };
    setItems([...items, newItem]);
  }

  function updateItem(id: string, field: keyof ClientFunnel, value: string) {
    setItems(items.map((item) => item.id === id ? { ...item, [field]: value } : item));
  }

  function removeItem(id: string) {
    setItems(items.filter((item) => item.id !== id));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(items);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {STAGES.map((stage) => (
          <div key={stage.value} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: stage.color, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--sans)' }}>
                {stage.label}
              </span>
              <button
                onClick={() => addStage(stage.value)}
                style={{ fontSize: '18px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', lineHeight: 1 }}
              >+</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {items.filter((item) => item.stage === stage.value).map((item) => (
                <div key={item.id} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '10px' }}>
                  <input
                    value={item.name}
                    onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                    placeholder="Nome da etapa"
                    style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text)', fontFamily: 'var(--sans)', fontSize: '13px', outline: 'none', marginBottom: '6px' }}
                  />
                  <input
                    value={item.copy_hook || ''}
                    onChange={(e) => updateItem(item.id, 'copy_hook', e.target.value)}
                    placeholder="Gancho / Hook"
                    style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text-dim)', fontFamily: 'var(--sans)', fontSize: '12px', outline: 'none', marginBottom: '4px' }}
                  />
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      value={item.cta || ''}
                      onChange={(e) => updateItem(item.id, 'cta', e.target.value)}
                      placeholder="CTA"
                      style={{ flex: 1, background: 'none', border: 'none', color: 'var(--text-dim)', fontFamily: 'var(--sans)', fontSize: '12px', outline: 'none' }}
                    />
                    <button
                      onClick={() => removeItem(item.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: '12px' }}
                    >×</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          alignSelf: 'flex-start', padding: '9px 20px', background: 'var(--accent)',
          color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px',
          fontFamily: 'var(--sans)', fontWeight: 600, cursor: saving ? 'wait' : 'pointer',
          opacity: saving ? 0.7 : 1,
        }}
      >
        {saving ? 'Salvando...' : 'Salvar Funil'}
      </button>
    </div>
  );
}
