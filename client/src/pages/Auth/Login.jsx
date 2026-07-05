import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api';
import loginBg from '../../assets/login_bg.png';

export default function Login() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password_hash: '' });
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/auth/login', form);
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('role', data.role);
            
            if (data.role === 'customer') {
                navigate('/home');
            } else {
                navigate('/dashboard');
            }
        } catch (error) {
            alert('Login failed. Please check credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.4), rgba(15, 23, 42, 0.6)), url(${loginBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }}>
            <div className="booking-widget" style={{ width: '400px', backgroundColor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                <h2 style={{ fontSize: '32px', marginBottom: '24px', textAlign: 'center' }}>Welcome Back</h2>
                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" required onChange={e => setForm({...form, email: e.target.value})} />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" required onChange={e => setForm({...form, password_hash: e.target.value})} />
                    </div>
                    <button className="btn-primary btn-block" disabled={loading} type="submit">
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                    <div style={{ marginTop: '16px', textAlign: 'center' }}>
                        <a href="#" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Forgot password?</a>
                    </div>
                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                         Don't have an account? <Link to="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Register</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
