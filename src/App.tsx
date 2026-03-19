import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import MetaAds from './pages/MetaAds';
import Financeiro from './pages/Financeiro';
import ClientList from './pages/ClientList';
import ClientProfile from './pages/ClientProfile';
import ClientDashboard from './pages/ClientDashboard';
import ClientReports from './pages/ClientReports';
import ClientSwipe from './pages/ClientSwipe';
import AdCreator from './pages/AdCreator';
import { ClientsProvider } from './hooks/useClients';

export default function App() {
  return (
    <ClientsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/meta-ads" />} />
            <Route path="/meta-ads" element={<MetaAds />} />
            <Route path="/financeiro" element={<Financeiro />} />
            <Route path="/clientes" element={<ClientList />} />
            <Route path="/clientes/:id" element={<ClientProfile />} />
            <Route path="/clientes/:id/dashboard" element={<ClientDashboard />} />
            <Route path="/clientes/:id/relatorios" element={<ClientReports />} />
            <Route path="/clientes/:id/swipe" element={<ClientSwipe />} />
            <Route path="/clientes/:id/criar-anuncio" element={<AdCreator />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ClientsProvider>
  );
}
