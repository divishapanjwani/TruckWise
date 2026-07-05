import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleMap, useJsApiLoader, DirectionsRenderer, Marker } from '@react-google-maps/api';
import api from '../../api';

// For Google Maps
const GOOGLE_MAPS_API_KEY = "AIzaSyBl5whFzOgxd73BAkcc9WeN5eRrg0W9fy4";

export default function LogisticsPostSpace() {
    const navigate = useNavigate();
    const { isLoaded } = useJsApiLoader({ googleMapsApiKey: GOOGLE_MAPS_API_KEY });
    
    const [form, setForm] = useState({
        from_city: 'Pune', to_city: 'Mumbai', departure_time: '', 
        available_weight_kg: '', available_volume_cuft: '', 
        truck_number: '', truck_model: 'Tata Prima 4025.S', fuel_type: 'Diesel',
        cargo_preferences: 'All types', booking_window_hours: '2'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/listings/create', {
                ...form,
                total_weight_kg: form.available_weight_kg,
                total_volume_cuft: form.available_volume_cuft,
                used_weight_kg: 0,
                used_volume_cuft: 0,
            });
            alert('Your truck space is now live! Bookings close at 8:00 AM');
            navigate('/dashboard');
        } catch(err) {
            alert('Failed to post space.');
        }
    };

    return (
        <div className="container" style={{ padding: '40px', maxWidth: '900px' }}>
            <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Post Available Space</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>List your partially empty truck to share space and earn more.</p>

            <form onSubmit={handleSubmit} style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '40px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)' }}>
                <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>1. Route Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                    <div className="form-group"><label>From City</label><input value={form.from_city} required onChange={e => setForm({...form, from_city: e.target.value})} /></div>
                    <div className="form-group"><label>To City</label><input value={form.to_city} required onChange={e => setForm({...form, to_city: e.target.value})} /></div>
                    <div className="form-group"><label>Departure Date & Time</label><input type="datetime-local" required onChange={e => setForm({...form, departure_time: e.target.value})} /></div>
                </div>

                {isLoaded && form.from_city && form.to_city && (
                    <div style={{ height: '300px', borderRadius: '12px', overflow: 'hidden', marginBottom: '32px', border: '1px solid #e2e8f0' }}>
                        <GoogleMap center={{ lat: 18.5204, lng: 73.8567 }} zoom={7} mapContainerStyle={{ width: '100%', height: '100%' }}>
                            {/* In a real integration, we would use DirectionsService here to plot the polyline */}
                            <Marker position={{ lat: 18.5204, lng: 73.8567 }} label="A" />
                            <Marker position={{ lat: 19.0760, lng: 72.8777 }} label="B" />
                        </GoogleMap>
                    </div>
                )}

                <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>2. Available Space Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
                    <div className="form-group"><label>Space Occupying (cu.ft)</label><input type="number" required onChange={e => setForm({...form, available_volume_cuft: e.target.value})} /></div>
                    <div className="form-group"><label>Comparable Weight (kg)</label><input type="number" required onChange={e => setForm({...form, available_weight_kg: e.target.value})} /></div>
                </div>

                <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>3. Dimensions & Preferences</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
                    <div className="form-group"><label>Vehicle Number</label><input placeholder="MH-12-AB-4567" required onChange={e => setForm({...form, truck_number: e.target.value})} /></div>
                    <div className="form-group"><label>Truck Model</label><input required value={form.truck_model} onChange={e => setForm({...form, truck_model: e.target.value})} /></div>
                    <div className="form-group">
                        <label>Fuel Type</label>
                        <select className="truck-select" value={form.fuel_type} onChange={e => setForm({...form, fuel_type: e.target.value})}>
                            <option>Diesel</option><option>CNG</option><option>Electric</option>
                        </select>
                    </div>
                     <div className="form-group">
                        <label>Cargo Types Accepted</label>
                        <select className="truck-select" value={form.cargo_preferences} onChange={e => setForm({...form, cargo_preferences: e.target.value})}>
                            <option>All types</option><option>Non-fragile only</option><option>Dry goods only</option>
                        </select>
                    </div>
                </div>

                <div className="price-banner" style={{ background: '#f8fafc', borderColor: '#e2e8f0', padding: '24px', margin: '0 0 32px 0' }}>
                    <div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: '#1a202c', marginBottom: '4px' }}>Route Summary</div>
                        <div style={{ color: '#4a5568' }}>Distance: ~148 km • Estimated drive time: 3h 20min • Route: NH48</div>
                    </div>
                </div>

                <button className="btn-primary btn-block" type="submit" style={{ background: '#10b981', fontSize: '20px' }}>Post Listing</button>
            </form>
        </div>
    );
}
