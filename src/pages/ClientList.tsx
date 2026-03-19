import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Client } from '../types';
import { useClients } from '../hooks/useClients';
import { apiFetch } from '../lib/api';
import { formatDateBR } from '../lib/format';

export default function ClientList() {
  const { clients, loading, error, reload } = useClients();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', niche: '', objective: '', ad_account_id: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setFormError('Nome é obrigatório'); return; }
    setSaving(true);
    setFormError('');
    try {
      const client = await apiFetch<Client>('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      reload();
      setShowForm(false);
      setForm({ name: '', niche: '', objective: '', ad_account_id: '' });
      navigate(`/clientes/${client.id}`);
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--sans)', letterSpacing: '-0.4px' }}>Clientes</div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '4px' }}>{clients.length} cliente{clients.length !== 1 ? 's' : ''} cadastrado{clients.length !== 1 ? 's' : ''}</div>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          style={{ padding: '9px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontFamily: 'var(--sans)', fontWeight: 600, cursor: 'pointer' }}>
          + Novo cliente
        </button>
      </div>

      {error && <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}

      {showForm && (
        <form onSubmit={handleCreate} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)', marginBottom: '16px' }}>Novo cliente</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {[
              { key: 'name', label: 'Nome *', placeholder: 'Nome do cliente' },
              { key: 'niche', label: 'Nicho', placeholder: 'ex: odontologia' },
              { key: 'ad_account_id', label: 'Conta de anúncio', placeholder: 'act_XXXXXXX' },
              { key: 'objective', label: 'Objetivo', placeholder: 'ex: gerar leads' },
            ].map((field) => (
              <div key={field.key}>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{field.label}</label>
                <input value={form[field.key as keyof typeof form]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} placeholder={field.placeholder}
                  style={{ width: '100%', background: 'var(--surface-alt)', border: '1px solid var(--border-light)', color: 'var(--text)', borderRadius: '8px', padding: '8px 12px', fontFamily: 'var(--sans)', fontSize: '13px', outline: 'none' }} />
              </div>
            ))}
          </div>
          {formError && <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{formError}</div>}
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <button type="submit" disabled={saving}
              style={{ padding: '8px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontFamily: 'var(--sans)', fontWeight: 600, cursor: saving ? 'wait' : 'pointer', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Criando...' : 'Criar cliente'}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              style={{ padding: '8px 16px', background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-light)', borderRadius: '8px', fontSize: '13px', fontFamily: 'var(--sans)', cursor: 'pointer' }}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px', padding: '40px 0', textAlign: 'center' }}>Carregando...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {clients.map((client) => (
            <div key={client.id}
              onClick={() => navigate(`/clientes/${client.id}`)}
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px 20px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'border-color 0.15s' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)' }}>{client.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '2px' }}>
                  {client.niche && <span style={{ marginRight: '12px' }}>{client.niche}</span>}
                  {client.ad_account_id && <span style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>{client.ad_account_id}</span>}
                </div>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>
                {formatDateBR(client.created_at.slice(0, 10))}
              </div>
            </div>
          ))}
          {clients.length === 0 && !loading && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px' }}>
              Nenhum cliente cadastrado. Clique em "+ Novo cliente" para começar.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
