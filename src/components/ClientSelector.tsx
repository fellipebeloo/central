import { useNavigate } from 'react-router-dom';
import { useClients } from '../hooks/useClients';

export default function ClientSelector() {
  const { clients, activeClient, setActiveClient } = useClients();
  const navigate = useNavigate();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const clientId = e.target.value;
    const client = clients.find((c) => c.id === clientId);
    if (client) {
      setActiveClient(client);
      navigate(`/clientes/${clientId}/dashboard`);
    }
  }

  return (
    <select
      value={activeClient?.id || ''}
      onChange={handleChange}
      style={{
        background: 'var(--surface-alt)',
        border: '1px solid var(--border-light)',
        color: 'var(--text)',
        borderRadius: '8px',
        padding: '7px 10px',
        fontSize: '13px',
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
  );
}
