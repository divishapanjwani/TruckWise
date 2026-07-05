import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Splash from './pages/Splash';
import Login from './pages/Auth/Login';
import RegisterLogistics from './pages/Auth/RegisterLogistics';
import RegisterCustomer from './pages/Auth/RegisterCustomer';

import CustomerHome from './pages/Customer/CustomerHome';
import SearchTrucks from './SearchTrucks'; // temporary
import BookSpace from './BookSpace'; // temporary
import CustomerPayment from './pages/Customer/CustomerPayment';
import CustomerBookingsHistory from './pages/Customer/CustomerBookingsHistory';
import CustomerLiveTracking from './pages/Customer/CustomerLiveTracking';
import CustomerCarbonDashboard from './pages/Customer/CustomerCarbonDashboard';
import CustomerProfile from './pages/Customer/CustomerProfile';
import CustomerSubscription from './pages/Customer/CustomerSubscription';

import LogisticsDashboard from './pages/Logistics/LogisticsDashboard';
import LogisticsPostSpace from './pages/Logistics/LogisticsPostSpace';
import LogisticsMyListings from './pages/Logistics/LogisticsMyListings';
import LogisticsListingDetail from './pages/Logistics/LogisticsListingDetail';
import LogisticsProfile from './pages/Logistics/LogisticsProfile';

import Notifications from './pages/Shared/Notifications';
import './index.css';

export const useAuth = () => {
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');
    return { token, role, isAuthenticated: !!token };
};

const Navbar = () => {
    const { role } = useAuth();
    const navigate = useNavigate();

    const logout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <header className="navbar">
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to={role === 'logistics_company' ? '/dashboard' : '/home'} className="brand">🚚 TruckWise</Link>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    {role === 'customer' && (
                        <>
                            <Link to="/search" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600 }}>Find Trucks</Link>
                            <Link to="/history" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600 }}>My Bookings</Link>
                            <Link to="/carbon" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600 }}>🌱 CO₂</Link>
                            <Link to="/profile" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600 }}>Profile</Link>
                        </>
                    )}
                    {role === 'logistics_company' && (
                        <>
                            <Link to="/dashboard" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600 }}>Dashboard</Link>
                            <Link to="/my-listings" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600 }}>My Listings</Link>
                            <Link to="/post-space" style={{ background: 'var(--primary)', color: 'white', padding: '8px 16px', borderRadius: '8px', textDecoration: 'none', fontWeight: 600 }}>+ Post Space</Link>
                            <Link to="/company-profile" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600 }}>Profile</Link>
                        </>
                    )}
                    <Link to="/notifications" style={{ color: 'var(--text-main)', textDecoration: 'none', fontSize: '20px' }}>🔔</Link>
                    <button onClick={logout} style={{ background: 'transparent', border: '1px solid var(--border-color)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Logout</button>
                </div>
            </div>
        </header>
    );
};

const ProtectedRoute = ({ children, allowedRole }) => {
    const { isAuthenticated, role } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" />;
    if (allowedRole && role !== allowedRole) return <Navigate to={role === 'customer' ? "/home" : "/dashboard"} />;
    return <><Navbar />{children}</>;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Splash />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register/logistics" element={<RegisterLogistics />} />
                <Route path="/register/customer" element={<RegisterCustomer />} />

                {/* Customer Routes */}
                <Route path="/home" element={<ProtectedRoute allowedRole="customer"><CustomerHome /></ProtectedRoute>} />
                <Route path="/search" element={<ProtectedRoute allowedRole="customer"><SearchTrucks /></ProtectedRoute>} />
                <Route path="/book/:id" element={<ProtectedRoute allowedRole="customer"><BookSpace /></ProtectedRoute>} />
                <Route path="/payment/:id" element={<ProtectedRoute allowedRole="customer"><CustomerPayment /></ProtectedRoute>} />
                <Route path="/history" element={<ProtectedRoute allowedRole="customer"><CustomerBookingsHistory /></ProtectedRoute>} />
                <Route path="/track/:bookingId" element={<ProtectedRoute allowedRole="customer"><CustomerLiveTracking /></ProtectedRoute>} />
                <Route path="/carbon" element={<ProtectedRoute allowedRole="customer"><CustomerCarbonDashboard /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute allowedRole="customer"><CustomerProfile /></ProtectedRoute>} />
                <Route path="/subscription" element={<ProtectedRoute allowedRole="customer"><CustomerSubscription /></ProtectedRoute>} />

                {/* Logistics Routes */}
                <Route path="/dashboard" element={<ProtectedRoute allowedRole="logistics_company"><LogisticsDashboard /></ProtectedRoute>} />
                <Route path="/post-space" element={<ProtectedRoute allowedRole="logistics_company"><LogisticsPostSpace /></ProtectedRoute>} />
                <Route path="/my-listings" element={<ProtectedRoute allowedRole="logistics_company"><LogisticsMyListings /></ProtectedRoute>} />
                <Route path="/listing/:id" element={<ProtectedRoute allowedRole="logistics_company"><LogisticsListingDetail /></ProtectedRoute>} />
                <Route path="/company-profile" element={<ProtectedRoute allowedRole="logistics_company"><LogisticsProfile /></ProtectedRoute>} />

                {/* Shared */}
                <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Router>
    );
}

export default App;
