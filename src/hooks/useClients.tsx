import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Client } from '../types';
import { apiFetch } from '../lib/api';

interface ClientsContextValue {
  clients: Client[];
  activeClient: Client | null;
  setActiveClient: (c: Client | null) => void;
  loading: boolean;
  error: string;
  reload: () => void;
}

const ClientsContext = createContext<ClientsContextValue>({
  clients: [],
  activeClient: null,
  setActiveClient: () => {},
  loading: false,
  error: '',
  reload: () => {},
});

export function ClientsProvider({ children }: { children: ReactNode }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [activeClient, setActiveClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError('');
    apiFetch<Client[]>('/api/clients')
      .then(setClients)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [tick]);

  return (
    <ClientsContext.Provider value={{ clients, activeClient, setActiveClient, loading, error, reload: () => setTick((t) => t + 1) }}>
      {children}
    </ClientsContext.Provider>
  );
}

export function useClients() {
  return useContext(ClientsContext);
}
