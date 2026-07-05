import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';
import heroBanner from './hero_banner.png';
import { truckModels } from './truckModels';

export const DUMMY_DATA = [
  { id: '101', from_city: 'Mumbai', to_city: 'Delhi', departure_time: '2026-04-05T08:00:00Z', available_weight_kg: 4500, available_volume_cuft: 600, distance_km: 1420, duration_minutes: 1440, utilization_pct: 65, truck_model_id: 'TRK005' },
  { id: '102', from_city: 'Bangalore', to_city: 'Chennai', departure_time: '2026-04-04T12:30:00Z', available_weight_kg: 1200, available_volume_cuft: 200, distance_km: 350, duration_minutes: 360, utilization_pct: 85, truck_model_id: 'TRK003' },
  { id: '103', from_city: 'Pune', to_city: 'Ahmedabad', departure_time: '2026-04-06T18:00:00Z', available_weight_kg: 8000, available_volume_cuft: 1200, distance_km: 660, duration_minutes: 720, utilization_pct: 20, truck_model_id: 'TRK006' },
  { id: '104', from_city: 'Kolkata', to_city: 'Guwahati', departure_time: '2026-04-07T05:00:00Z', available_weight_kg: 3200, available_volume_cuft: 400, distance_km: 980, duration_minutes: 1100, utilization_pct: 45, truck_model_id: 'TRK004' },
];

export default function SearchTrucks() {
  const [form, setForm] = useState({ from_city: '', to_city: '', weight_needed: '', volume_needed: '' });
  const [results, setResults] = useState(DUMMY_DATA);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const navigate = useNavigate();

  const search = async () => {
    setLoading(true);
    setHasSearched(true);

    // Simulate API delay
    await new Promise(r => setTimeout(r, 600));

    // Client-side filtering logic for dummy data
    const filtered = DUMMY_DATA.filter(truck => {
      const matchFrom = form.from_city ? truck.from_city.toLowerCase().includes(form.from_city.toLowerCase()) : true;
      const matchTo = form.to_city ? truck.to_city.toLowerCase().includes(form.to_city.toLowerCase()) : true;
      const matchWeight = form.weight_needed ? truck.available_weight_kg >= Number(form.weight_needed) : true;
      return matchFrom && matchTo && matchWeight;
    });

    setResults(filtered);
    setLoading(false);
  };

  const getTruckName = (truckId) => {
    const model = truckModels.find(t => t.id === truckId);
    return model ? model.name : 'Standard Truck';
  };

  return (
    <div>
      <header className="navbar">
        <div className="container">
          <a href="/" className="brand">🚚 TruckWise</a>
        </div>
      </header>

      <div className="container">
        <div className="hero" style={{ marginBottom: '30px' }}>
          <img src={heroBanner} alt="Hero Banner" />
          <div className="overlay"></div>
          <div className="hero-content">
            <h1>Smart Freight Booking, Effortless Logistics.</h1>
            <p>Find available truck space instantly and optimize your supply chain.</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '80px', position: 'relative', zIndex: 11 }}>
          <button className="btn-primary" onClick={() => navigate('/book/new')} style={{ padding: '16px 36px', fontSize: '18px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 10px 20px rgba(16, 185, 129, 0.3)' }}>
            ⭐ Create a New Custom Booking (FTL/LTL)
          </button>
        </div>

        <div className="search-widget" style={{ marginTop: '-60px' }}>
          <div className="search-field">
            <label>Origin</label>
            <input placeholder="E.g. Mumbai" onChange={e => setForm({ ...form, from_city: e.target.value })} />
          </div>
          <div className="search-field">
            <label>Destination</label>
            <input placeholder="E.g. Delhi" onChange={e => setForm({ ...form, to_city: e.target.value })} />
          </div>
          <div className="search-field">
            <label>Required Weight</label>
            <input placeholder="(kg)" type="number" onChange={e => setForm({ ...form, weight_needed: e.target.value })} />
          </div>
          <button className="btn-primary btn-search" onClick={search} disabled={loading}>
            {loading ? 'Searching...' : 'Search Shared Routes'}
          </button>
        </div>

        <h2 className="section-title">
          {hasSearched ? `Search Results (${results.length} found)` : 'Featured Available Shared Routes'}
        </h2>

        <div className="results-grid">
          {results.length === 0 && <p>No shared trucks found matching your criteria. Try different cities or Create a Custom Booking above!</p>}
          {results.map(truck => (
            <div key={truck.id} className="truck-card" onClick={() => navigate(`/book/${truck.id}`)}>
              <div className="card-badge">Available</div>
              <div className="truck-route">
                <span>{truck.from_city}</span>
                <span className="route-arrow">➔</span>
                <span>{truck.to_city}</span>
              </div>

              <div className="truck-detail">
                <span>Truck Model:</span>
                <strong style={{ color: '#0d47a1' }}>{getTruckName(truck.truck_model_id)}</strong>
              </div>

              <div className="truck-detail">
                <span>Departure:</span>
                <strong>{new Date(truck.departure_time).toLocaleDateString()} {new Date(truck.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
              </div>
              <div className="truck-detail">
                <span>Available Details:</span>
                <strong>{truck.available_weight_kg}kg &nbsp;•&nbsp; {Math.round(truck.duration_minutes / 60)}h ETA</strong>
              </div>

              <div className="progress-container">
                <div className="progress-bg">
                  <div className="progress-fill" style={{ width: `${truck.utilization_pct}%` }}></div>
                </div>
                <div className="progress-text">This truck is {truck.utilization_pct}% full</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}