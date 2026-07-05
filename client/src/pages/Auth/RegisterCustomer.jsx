import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api';
import loginBg from '../../assets/login_bg.png';

export default function RegisterCustomer() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        role: 'customer',
        name: '',
        email: '',
        phone: '',
        password_hash: '',
        customer_type: 'individual'
    });

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            const res = await api.post('/auth/register', form);

            // ✅ Handle backend error response
            if (res.data.error) {
                alert(res.data.error);
            } else {
                alert('Registration successful!');
                navigate('/login');
            }

        } catch (error) {
            alert(error.response?.data?.detail || 'Registration failed');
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
            <div className="booking-widget" style={{ width: '500px', backgroundColor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                <h2 style={{ fontSize: '32px', marginBottom: '24px', textAlign: 'center' }}>
                    Register as Customer
                </h2>

                <form onSubmit={handleRegister}>

                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            required
                            onChange={e => setForm({ ...form, name: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            required
                            onChange={e => setForm({ ...form, email: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>Phone</label>
                        <input
                            required
                            onChange={e => setForm({ ...form, phone: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            required
                            onChange={e => setForm({ ...form, password_hash: e.target.value })}
                        />
                    </div>

                    <div className="form-group">
                        <label>Customer Type</label>
                        <select
                            className="truck-select"
                            onChange={e => setForm({ ...form, customer_type: e.target.value })}
                        >
                            <option value="individual">Individual</option>
                            <option value="business">Small Business</option>
                        </select>
                    </div>

                    <button className="btn-primary btn-block" type="submit">
                        Register
                    </button>

                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        Already registered?{" "}
                        <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                            Login
                        </Link>
                    </div>

                </form>
            </div>
        </div>
    );
}