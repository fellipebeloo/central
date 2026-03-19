import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Sidebar />
      <main style={{ flex: 1, marginLeft: 'var(--sidebar-w)', padding: '32px', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}
