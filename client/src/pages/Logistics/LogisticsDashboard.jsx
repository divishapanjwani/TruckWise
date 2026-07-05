import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

export default function LogisticsDashboard() {
    const [listings, setListings] = useState([]);
    
    // In a real app we'd fetch this from /listings/dashboard/stats
    // For now we'll mock the PRD requirements exactly
    const stats = {
        todayEarnings: "₹4,200",
        activeListings: 3,
        totalBookings: 12,
        co2Saved: "127 kg"
    };

    useEffect(() => {
        // Fetch listings
        api.get('/listings/all').then(res => {
            setListings(res.data);
        }).catch(err => console.error(err));
    }, []);

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: '40px' }}>
            {/* Professional Logistics Header */}
            <div style={{ 
                background: 'linear-gradient(to right, #0f172a, #1e293b)', 
                padding: '40px 40px 100px 40px',
                color: '#ffffff'
            }}>
                <div className="container" style={{ margin: '0 auto', maxWidth: '1200px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 style={{ fontSize: '36px', margin: 0, fontWeight: 700, letterSpacing: '-0.5px' }}>Partner Dashboard</h1>
                        <p style={{ color: '#94a3b8', fontSize: '16px', marginTop: '8px' }}>Manage empty capacity, check revenues, and review ongoing fleet listings.</p>
                    </div>
                    <Link to="/post-space" className="btn-primary" style={{ textDecoration: 'none', background: '#3b82f6', border: 'none', padding: '12px 24px', fontSize: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)', borderRadius: '8px', fontWeight: 600 }}>
                        ➕ List Space
                    </Link>
                </div>
            </div>

            <div className="container" style={{ padding: '0 40px', marginTop: '-60px', position: 'relative', zIndex: 10, maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '40px' }}>
                    <div style={{ background: '#ffffff', borderRadius: '12px', padding: '24px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0' }}>
                        <div style={{ color: '#64748b', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Today&apos;s Earnings</div>
                        <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a' }}>{stats.todayEarnings}</div>
                    </div>
                    <div style={{ background: '#ffffff', borderRadius: '12px', padding: '24px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0' }}>
                        <div style={{ color: '#64748b', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Active Listings</div>
                        <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a' }}>{stats.activeListings}</div>
                    </div>
                    <div style={{ background: '#ffffff', borderRadius: '12px', padding: '24px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid #e2e8f0' }}>
                        <div style={{ color: '#64748b', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Monthly Bookings</div>
                        <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a' }}>{stats.totalBookings}</div>
                    </div>
                    <div style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', borderRadius: '12px', padding: '24px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', border: '1px solid #bbf7d0' }}>
                        <div style={{ color: '#166534', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>CO₂ Saved (Monthly)</div>
                        <div style={{ fontSize: '28px', fontWeight: 700, color: '#15803d' }}>🌱 {stats.co2Saved}</div>
                    </div>
                </div>

                <h2 className="section-title" style={{ marginTop: '0', fontSize: '24px', color: '#0f172a' }}>Active Listings</h2>
            <div className="results-grid">
                {listings.map(l => {
                    const fillPct = (l.used_weight_kg / l.total_weight_kg) * 100;
                    return (
                        <div key={l.id} className="truck-card">
                            <div className="card-badge">{l.status || 'OPEN'}</div>
                            <div className="truck-route" style={{ fontSize: '20px', marginBottom: '16px' }}>
                                <span>{l.from_city}</span> <span className="route-arrow">➔</span> <span>{l.to_city}</span>
                            </div>
                            <div className="truck-detail">
                                <span>Departure:</span>
                                <strong>{new Date(l.departure_time).toLocaleDateString()} {new Date(l.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</strong>
                            </div>
                            <div className="truck-detail">
                                <span>Available:</span>
                                <strong>{l.total_weight_kg - l.used_weight_kg} kg / {l.total_volume_cuft - l.used_volume_cuft} cu.ft</strong>
                            </div>
                            
                            <div className="progress-container">
                                <div className="progress-bg"><div className="progress-fill" style={{ width: `${fillPct}%` }}></div></div>
                                <div className="progress-text">{Math.round(fillPct)}% filled</div>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                                <Link to={`/listing/${l.id}`} style={{ flex: 1, textAlign: 'center', padding: '10px', background: '#f1f5f9', color: '#0f172a', textDecoration: 'none', borderRadius: '8px', fontWeight: 600 }}>View Bookings</Link>
                            </div>
                        </div>
                    );
                })}
                {listings.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No active listings currently. Post a new space!</p>}
            </div>
            
            <h2 className="section-title" style={{ fontSize: '24px', marginTop: '40px' }}>Recent Activity Feed</h2>
            <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '24px' }}>
                <p style={{ padding: '12px 0', borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)', fontSize: '15px' }}>
                    <strong style={{ color: '#2b6cb0' }}>Horizon Pharma</strong> booked 320kg on your Pune ➔ Mumbai truck — <span style={{ color: '#276749', fontWeight: 700 }}>₹1,440</span> <span style={{ float: 'right', color: 'var(--text-muted)' }}>10 mins ago</span>
                </p>
                <p style={{ padding: '12px 0', color: 'var(--text-main)', fontSize: '15px' }}>
                    <strong style={{ color: '#2b6cb0' }}>Aditya Steel Works</strong> booked 500kg on your Pune ➔ Mumbai truck — <span style={{ color: '#276749', fontWeight: 700 }}>₹1,900</span> <span style={{ float: 'right', color: 'var(--text-muted)' }}>2 hours ago</span>
                </p>
            </div>
            </div>
        </div>
    );
}
