import { NavLink, useParams, useNavigate } from 'react-router-dom';
import { useClients } from '../hooks/useClients';

const navLinkStyle = (isActive: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '7px 12px',
  borderRadius: '8px',
  fontSize: '13px',
  fontFamily: 'var(--sans)',
  fontWeight: isActive ? 600 : 400,
  color: isActive ? 'var(--text)' : 'var(--text-dim)',
  background: isActive ? 'var(--surface-alt)' : 'transparent',
  border: isActive ? '1px solid var(--border-light)' : '1px solid transparent',
  textDecoration: 'none',
  transition: 'all 0.15s',
});

export default function Sidebar() {
  const { clients, activeClient, setActiveClient } = useClients();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const currentClientId = id || activeClient?.id;
  const currentClient = clients.find((c) => c.id === currentClientId) || activeClient;

  function handleClientChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const clientId = e.target.value;
    const client = clients.find((c) => c.id === clientId);
    if (client) {
      setActiveClient(client);
      navigate(`/clientes/${clientId}/dashboard`);
    }
  }

  return (
    <aside style={{
      width: 'var(--sidebar-w)',
      minHeight: '100vh',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      position: 'fixed',
      left: 0,
      top: 0,
      bottom: 0,
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 12px',
      gap: '4px',
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{
        padding: '8px 12px 16px',
        borderBottom: '1px solid var(--border)',
        marginBottom: '8px',
      }}>
        <span style={{
          fontSize: '15px',
          fontWeight: 700,
          color: 'var(--text)',
          fontFamily: 'var(--sans)',
          letterSpacing: '-0.3px',
        }}>
          Central de Tráfego
        </span>
      </div>

      {/* Relatórios section */}
      <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '8px 12px 4px', fontFamily: 'var(--sans)' }}>
        Relatórios
      </div>
      <NavLink to="/meta-ads" style={({ isActive }) => navLinkStyle(isActive)}>
        <span>▶</span> Meta Ads
      </NavLink>
      <NavLink to="/financeiro" style={({ isActive }) => navLinkStyle(isActive)}>
        <span>$</span> Financeiro
      </NavLink>

      {/* Clientes section */}
      <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '16px 12px 4px', fontFamily: 'var(--sans)' }}>
        Clientes
      </div>
      <NavLink to="/clientes" end style={({ isActive }) => navLinkStyle(isActive)}>
        <span>○</span> Lista de clientes
      </NavLink>

      {/* Client selector */}
      {clients.length > 0 && (
        <div style={{ marginTop: '8px' }}>
          <select
            value={currentClientId || ''}
            onChange={handleClientChange}
            style={{
              width: '100%',
              background: 'var(--surface-alt)',
              border: '1px solid var(--border-light)',
              color: 'var(--text)',
              borderRadius: '8px',
              padding: '7px 10px',
              fontSize: '12px',
              fontFamily: 'var(--sans)',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="">Selecionar cliente</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Client sub-navigation */}
      {currentClient && (
        <>
          <div style={{ borderTop: '1px solid var(--border)', marginTop: '8px', paddingTop: '8px' }}>
            <NavLink to={`/clientes/${currentClient.id}`} end style={({ isActive }) => navLinkStyle(isActive)}>
              ↳ Ficha
            </NavLink>
            <NavLink to={`/clientes/${currentClient.id}/dashboard`} style={({ isActive }) => navLinkStyle(isActive)}>
              ↳ Dashboard
            </NavLink>
            <NavLink to={`/clientes/${currentClient.id}/relatorios`} style={({ isActive }) => navLinkStyle(isActive)}>
              ↳ Relatórios IA
            </NavLink>
            <NavLink to={`/clientes/${currentClient.id}/swipe`} style={({ isActive }) => navLinkStyle(isActive)}>
              ↳ Swipe File
            </NavLink>
            <NavLink to={`/clientes/${currentClient.id}/criar-anuncio`} style={({ isActive }) => navLinkStyle(isActive)}>
              ↳ Criar Anúncio
            </NavLink>
          </div>
        </>
      )}

      {/* Footer */}
      <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border)', fontSize: '10px', color: 'var(--text-muted)', lineHeight: '1.6', fontFamily: 'var(--sans)' }}>
        Meta Marketing API · Claude API
      </div>
    </aside>
  );
}
