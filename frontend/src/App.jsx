import { useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import Notification from './components/Notification';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitComplaint from './pages/SubmitComplaint';
import MyComplaints from './pages/MyComplaints';
import ComplaintDetails from './pages/ComplaintDetails';
import TrackComplaint from './pages/TrackComplaint';
import OfficerDashboard from './pages/OfficerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="loader" aria-label="Loading" />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return children;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader" aria-label="Loading" />;
  return user ? <Navigate to={homeFor(user)} replace /> : children;
}

export default function App() {
  const { user } = useAuth();
  const [menu, setMenu] = useState(false);

  return (
    <div className="app">
      <Navbar onMenu={() => setMenu((m) => !m)} />
      <div className={`layout ${user ? 'with-sidebar' : ''}`}>
        {user && <Sidebar open={menu} onClose={() => setMenu(false)} />}
        <main className="content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/track" element={<TrackComplaint />} />
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
            <Route path="/dashboard" element={<Protected roles={['citizen']}><Dashboard /></Protected>} />
            <Route path="/submit" element={<Protected roles={['citizen']}><SubmitComplaint /></Protected>} />
            <Route path="/my-complaints" element={<Protected roles={['citizen']}><MyComplaints /></Protected>} />
            <Route path="/complaints/:id" element={<Protected><ComplaintDetails /></Protected>} />
            <Route path="/officer" element={<Protected roles={['officer']}><OfficerDashboard /></Protected>} />
            <Route path="/admin" element={<Protected roles={['admin']}><AdminDashboard /></Protected>} />
            <Route path="/profile" element={<Protected><Profile /></Protected>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <Footer />
      <Notification />
    </div>
  );
}
