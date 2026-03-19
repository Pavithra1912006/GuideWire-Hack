import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login            from './pages/Login';
import Register         from './pages/Register';
import Dashboard        from './pages/Dashboard';
import Shift            from './pages/Shift';
import Insurance        from './pages/Insurance';
import RiskMap          from './pages/RiskMap';
import Claims           from './pages/Claims';
import Wallet           from './pages/Wallet';
import EarningsPrediction from './pages/EarningsPrediction';
import Alerts           from './pages/Alerts';
import Leaderboard      from './pages/Leaderboard';
import AdminDashboard   from './pages/Admin/AdminDashboard';
import PayoutStatus    from './pages/PayoutStatus';
import PayoutControls  from './pages/Admin/PayoutControls';
import FraudAnalytics   from './pages/Admin/FraudAnalytics';
import Navbar           from './components/Navbar';

function PrivateRoute({ children }) {
  const { worker } = useAuth();
  return worker ? (worker.is_admin ? <Navigate to="/admin" /> : children) : <Navigate to="/login" />;
}
function AdminRoute({ children }) {
  const { worker } = useAuth();
  return worker?.is_admin ? children : <Navigate to="/dashboard" />;
}
function Layout({ children }) {
  return <><Navbar />{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/"              element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
          <Route path="/dashboard"     element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
          <Route path="/shift"         element={<PrivateRoute><Layout><Shift /></Layout></PrivateRoute>} />
          <Route path="/insurance"     element={<PrivateRoute><Layout><Insurance /></Layout></PrivateRoute>} />
          <Route path="/risk-map"      element={<PrivateRoute><Layout><RiskMap /></Layout></PrivateRoute>} />
          <Route path="/claims"        element={<PrivateRoute><Layout><Claims /></Layout></PrivateRoute>} />
          <Route path="/wallet"        element={<PrivateRoute><Layout><Wallet /></Layout></PrivateRoute>} />
          <Route path="/ai-earnings"   element={<PrivateRoute><Layout><EarningsPrediction /></Layout></PrivateRoute>} />
          <Route path="/alerts"        element={<PrivateRoute><Layout><Alerts /></Layout></PrivateRoute>} />
          <Route path="/leaderboard"      element={<PrivateRoute><Layout><Leaderboard /></Layout></PrivateRoute>} />
          <Route path="/payout-status"     element={<PrivateRoute><Layout><PayoutStatus /></Layout></PrivateRoute>} />
          <Route path="/admin"             element={<AdminRoute><Layout><AdminDashboard /></Layout></AdminRoute>} />
          <Route path="/admin/fraud"       element={<AdminRoute><Layout><FraudAnalytics /></Layout></AdminRoute>} />
          <Route path="/admin/payouts"     element={<AdminRoute><Layout><PayoutControls /></Layout></AdminRoute>} />
          <Route path="*"              element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
