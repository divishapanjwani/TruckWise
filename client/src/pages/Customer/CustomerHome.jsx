import { Link } from 'react-router-dom';
import heroTruck from '../../assets/hero_truck.png';

export default function CustomerHome() {
    const name = localStorage.getItem('name') || 'Customer';

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: '40px' }}>
            {/* Professional Hero Banner */}
            <div style={{ 
                height: '240px', 
                backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.4)), url(${heroTruck})`, 
                backgroundSize: 'cover', 
                backgroundPosition: 'center 40%', 
                display: 'flex', 
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '0 40px' 
            }}>
                <div className="container" style={{ margin: '0 auto', width: '100%', maxWidth: '1200px' }}>
                    <h1 style={{ fontSize: '36px', color: '#ffffff', textShadow: '0 4px 6px rgba(0,0,0,0.5)', margin: 0 }}>Good morning, {name} 👋</h1>
                    <p style={{ color: '#cbd5e1', fontSize: '18px', marginTop: '10px', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Let&apos;s move your freight efficiently today.</p>
                </div>
            </div>

            <div className="container" style={{ padding: '0 40px', marginTop: '-40px', position: 'relative', zIndex: 10, maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ 
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    padding: '24px 32px', 
                    borderRadius: '12px', 
                    border: '1px solid rgba(255, 255, 255, 0.4)', 
                    marginBottom: '32px', 
                    marginTop: '-40px',
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' 
                }}>
                    <div>
                        <h3 style={{ color: '#0f172a', marginBottom: '8px', fontSize: '18px', fontWeight: 700 }}>TruckWise Premium <span style={{ background: '#fef08a', color: '#854d0e', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 700, marginLeft: '8px' }}>PRO</span></h3>
                        <p style={{ color: '#64748b', margin: 0, fontWeight: 500 }}>Waive 100% of surge pricing, pay lower platform fees, and get verified ESG reports.</p>
                    </div>
                    <button className="btn-primary" style={{ padding: '12px 28px', background: '#0f172a', color: '#ffffff', border: '1px solid #334155', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>View Plans</button>
                </div>

            <div className="search-widget" style={{ marginBottom: '40px', background: 'var(--card-bg)' }}>
                <div className="search-field">
                    <label>From</label>
                    <input type="text" placeholder="e.g. Pune" />
                </div>
                <div className="search-field">
                    <label>To</label>
                    <input type="text" placeholder="e.g. Mumbai" />
                </div>
                <div className="search-field">
                    <label>Date</label>
                    <input type="date" />
                </div>
                <div className="search-field">
                    <label>Weight (kg)</label>
                    <input type="number" placeholder="500" />
                </div>
                <Link to="/search" className="btn-primary btn-search" style={{ background: '#10b981', textDecoration: 'none' }}>Find Trucks</Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
                <div>
                    <h2 className="section-title" style={{ marginTop: 0, fontSize: '24px' }}>Recent Shipments</h2>
                    <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
                        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', background: '#f8fafc' }}>
                            <div style={{ fontWeight: 600 }}>Pune ➔ Mumbai</div>
                            <div style={{ color: '#38a169', fontWeight: 600 }}>Delivered</div>
                            <div style={{ fontWeight: 600 }}>₹2,846</div>
                        </div>
                        <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: 600 }}>Surat ➔ Ahmedabad</div>
                            <div style={{ color: '#2b6cb0', fontWeight: 600 }}>In Transit</div>
                            <div style={{ fontWeight: 600 }}>₹1,440</div>
                        </div>
                    </div>
                </div>

                <div className="carbon-widget" style={{ margin: 0, background: '#f0fff4', borderColor: '#c6f6d5' }}>
                    <div className="carbon-header"><h3 style={{ color: '#276749' }}>Your Eco-Impact</h3></div>
                    <div style={{ fontSize: '32px', fontWeight: 800, color: '#22543d', marginBottom: '8px' }}>47 kg CO₂</div>
                    <p style={{ color: '#276749', fontWeight: 600 }}>You've saved 47 kg of CO₂ this month by sharing space instead of booking a dedicated truck.</p>
                    <div style={{ marginTop: '24px', fontSize: '18px', color: '#22543d' }}>🌲 Equivalent to planting 2 trees</div>
                </div>
            </div>
            </div>
        </div>
    );
}
