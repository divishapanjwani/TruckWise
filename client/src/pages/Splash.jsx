import { Link } from 'react-router-dom';
import heroTruck from '../assets/hero_truck.png';

export default function Splash() {
    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center', 
            backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.7), rgba(15, 23, 42, 0.9)), url(${heroTruck})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
        }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '64px', color: '#ffffff', marginBottom: '16px', letterSpacing: '-1.5px', textShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>🚚 TruckWise</h1>
                <p style={{ fontSize: '24px', color: '#cbd5e1', fontWeight: 500, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>Share Space. Save Money. Ship Smarter.</p>
            </div>
            
            <div style={{ display: 'flex', gap: '24px', marginBottom: '40px' }}>
                <Link to="/register/logistics" className="btn-primary" style={{ textDecoration: 'none', padding: '20px 40px', fontSize: '20px', background: '#0f172a', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)' }}>
                    🏢 I'm a Logistics Company
                </Link>
                <Link to="/register/customer" className="btn-primary" style={{ textDecoration: 'none', padding: '20px 40px', fontSize: '20px', background: '#2563eb', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)' }}>
                    📦 I want to Ship Something
                </Link>
            </div>
            
            <p style={{ color: '#94a3b8', fontSize: '16px' }}>
                Already have an account? <Link to="/login" style={{ color: '#60a5fa', fontWeight: 600 }}>Login here</Link>
            </p>

            <div style={{ display: 'flex', gap: '40px', marginTop: '60px', color: '#e2e8f0', fontSize: '18px', fontWeight: 600, background: 'rgba(0,0,0,0.3)', padding: '16px 32px', borderRadius: '100px', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div>🚛 List Space</div>
                <div style={{ color: '#64748b' }}>→</div>
                <div>📦 Book Slot</div>
                <div style={{ color: '#64748b' }}>→</div>
                <div>✅ Ship & Save</div>
            </div>
        </div>
    );
}
