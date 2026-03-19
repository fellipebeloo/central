import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Client, ClientFunnel } from '../types';
import { apiFetch } from '../lib/api';
import FunnelEditor from '../components/FunnelEditor';

const NICHES = ['odontologia', 'imobiliário', 'educação', 'saúde', 'estética', 'fitness', 'advocacia', 'outro'];

export default function ClientProfile() {
  const { id } = useParams<{ id: string }>();
  const [client, setClient] = useState<Client | null>(null);
  const [funnels, setFunnels] = useState<ClientFunnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState<Partial<Client>>({});

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      apiFetch<Client>(`/api/clients/${id}`),
      apiFetch<ClientFunnel[]>(`/api/clients/${id}/funnel`),
    ])
      .then(([c, f]) => { setClient(c); setForm(c); setFunnels(f); })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setError('');
    try {
      const updated = await apiFetch<Client>(`/api/clients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setClient(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveFunnel(items: ClientFunnel[]) {
    if (!id) return;
    await apiFetch(`/api/clients/${id}/funnel`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ funnels: items }),
    });
    setFunnels(items);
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

  if (loading) return <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--sans)', fontSize: '13px', padding: '40px' }}>Carregando...</div>;

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--sans)', letterSpacing: '-0.4px' }}>
            {client?.name || 'Ficha do cliente'}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', marginTop: '4px' }}>Ficha completa</div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to={`/clientes/${id}/dashboard`}
            style={{ padding: '8px 16px', background: 'var(--surface-alt)', border: '1px solid var(--border-light)', color: 'var(--text-dim)', borderRadius: '8px', fontSize: '12px', fontFamily: 'var(--sans)', textDecoration: 'none' }}>
            Ver dashboard
          </Link>
        </div>
      </div>

      {error && <div style={{ background: 'var(--red-dim)', border: '1px solid var(--red)', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}

      {/* Client form */}
      <form onSubmit={handleSave}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Dados do cliente</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Nome *</label>
              <input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inputStyle} placeholder="Nome do cliente" />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Nicho</label>
              <select value={form.niche || ''} onChange={(e) => setForm({ ...form, niche: e.target.value })}
                style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="">Selecionar nicho</option>
                {NICHES.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Conta de anúncio</label>
              <input value={form.ad_account_id || ''} onChange={(e) => setForm({ ...form, ad_account_id: e.target.value })} style={{ ...inputStyle, fontFamily: 'var(--mono)' }} placeholder="act_XXXXXXX" />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Budget mensal (R$)</label>
              <input type="number" value={form.monthly_budget || ''} onChange={(e) => setForm({ ...form, monthly_budget: parseFloat(e.target.value) || undefined })} style={{ ...inputStyle, fontFamily: 'var(--mono)' }} placeholder="0,00" />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>ICP (Cliente ideal)</label>
              <textarea value={form.icp || ''} onChange={(e) => setForm({ ...form, icp: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Descreva o perfil do cliente ideal..." />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Objetivo principal</label>
              <textarea value={form.objective || ''} onChange={(e) => setForm({ ...form, objective: e.target.value })} rows={2} style={{ ...inputStyle, resize: 'vertical' }} placeholder="ex: gerar leads qualificados para consultas..." />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Observações</label>
              <textarea value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Qualquer contexto relevante..." />
            </div>
          </div>
          <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button type="submit" disabled={saving}
              style={{ padding: '9px 20px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontFamily: 'var(--sans)', fontWeight: 600, cursor: saving ? 'wait' : 'pointer', opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Salvando...' : 'Salvar ficha'}
            </button>
            {saved && <span style={{ fontSize: '12px', color: 'var(--green)', fontFamily: 'var(--sans)' }}>Salvo!</span>}
          </div>
        </div>
      </form>

      {/* Funnel editor */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Funil estratégico
        </div>
        {id && <FunnelEditor clientId={id} funnels={funnels} onSave={handleSaveFunnel} />}
      </div>
    </div>
  );
}
