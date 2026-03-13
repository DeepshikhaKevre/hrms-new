import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar    from './components/Sidebar';
import Dashboard  from './pages/Dashboard';
import Employees  from './pages/Employees';
import Attendance from './pages/Attendance';

export default function App() {
  return (
    <BrowserRouter>
      {/* app-shell = the full-page flex container */}
      <div className="app-shell">

        {/* Sidebar stays fixed on the left */}
        <Sidebar />

        {/* Main content area — changes based on the URL */}
        <main className="main-content">
          <Routes>
            <Route path="/"           element={<Dashboard />}  />
            <Route path="/employees"  element={<Employees />}  />
            <Route path="/attendance" element={<Attendance />} />

            {/* Any unknown URL redirects to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  );
}
