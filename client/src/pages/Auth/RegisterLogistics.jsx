import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api';
import loginBg from '../../assets/login_bg.png';

export default function RegisterLogistics() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ 
        role: 'logistics_company', name: '', company_name: '', 
        email: '', phone: '', password_hash: '', 
        gst_number: '', registered_address: '', fleet_size: '1-10 trucks' 
    });

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', form);
            alert('Registration successful! Please login.');
            navigate('/login');
        } catch (error) {
            alert('Registration failed.');
        }
    };

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.4), rgba(15, 23, 42, 0.7)), url(${loginBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }}>
            <div className="booking-widget" style={{ width: '600px', backgroundColor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                <h2 style={{ fontSize: '32px', marginBottom: '24px', textAlign: 'center' }}>Register Logistics Company</h2>
                <form onSubmit={handleRegister}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div className="form-group"><label>Full Name</label><input required onChange={e => setForm({...form, name: e.target.value})} /></div>
                        <div className="form-group"><label>Company Name</label><input required onChange={e => setForm({...form, company_name: e.target.value})} /></div>
                        <div className="form-group"><label>Email</label><input type="email" required onChange={e => setForm({...form, email: e.target.value})} /></div>
                        <div className="form-group"><label>Phone</label><input required onChange={e => setForm({...form, phone: e.target.value})} /></div>
                        <div className="form-group"><label>Password</label><input type="password" required onChange={e => setForm({...form, password_hash: e.target.value})} /></div>
                        <div className="form-group"><label>GST Number</label><input required onChange={e => setForm({...form, gst_number: e.target.value})} /></div>
                        <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Registered Address</label><input required onChange={e => setForm({...form, registered_address: e.target.value})} /></div>
                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                            <label>Fleet Size</label>
                            <select className="truck-select" onChange={e => setForm({...form, fleet_size: e.target.value})}>
                                <option>1-10 trucks</option><option>10-50 trucks</option><option>50-100 trucks</option><option>100+ trucks</option>
                            </select>
                        </div>
                    </div>
                    <button className="btn-primary btn-block" type="submit">Register Company</button>
                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                         Already registered? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
