import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from './api';
import { truckModels } from './truckModels';
import { DUMMY_DATA } from './SearchTrucks';

export default function BookSpace() {
  const { id: listingId } = useParams();
  const navigate = useNavigate();

  const isNewBooking = listingId === 'new';
  const tripListing = !isNewBooking ? DUMMY_DATA.find(t => t.id === listingId) : null;
  const isTripLocked = !!tripListing;

  const [bookingMode, setBookingMode] = useState(isNewBooking ? 'ftl' : 'ltl');
  const [form, setForm] = useState({ weight_kg: '', volume_cuft: '', cargo_description: '', has_insurance: false });
  const [customDistance, setCustomDistance] = useState("500");
  const [customOrigin, setCustomOrigin] = useState("");
  const [customDestination, setCustomDestination] = useState("");

  const [isBooking, setIsBooking] = useState(false);
  const [price, setPrice] = useState('0.00');

  const [selectedTruckId, setSelectedTruckId] = useState(tripListing ? tripListing.truck_model_id : truckModels[0].id);
  const selectedTruck = truckModels.find(t => t.id === selectedTruckId);

  useEffect(() => {
    const w_kg = parseFloat(form.weight_kg) || 0;
    const w_tonnes = w_kg / 1000;

    const distanceToCompute = isTripLocked ? tripListing.distance_km : (parseFloat(customDistance) || 0);

    let p = 0;
    const ftl_price = selectedTruck.baseRatePerKm * distanceToCompute;

    if (bookingMode === 'ftl') {
      p = ftl_price;
    } else {
      const utilization_ratio = w_tonnes / selectedTruck.maxCap;
      let shared_price = ftl_price * utilization_ratio * 1.25; // 25% premium for convenience
      // Cap so LTL is technically never more expensive than FTL
      p = Math.min(shared_price, ftl_price * 0.95);
    }

    if (form.has_insurance) p += 120;
    setPrice(p.toFixed(2));
  }, [form.weight_kg, form.has_insurance, selectedTruck, tripListing, bookingMode, customDistance]);

  const w_tonnes = parseFloat(form.weight_kg || 0) / 1000;
  const cargo_weight_kg = parseFloat(form.weight_kg) || 0;
  const distanceToCompute = isTripLocked ? tripListing.distance_km : (parseFloat(customDistance) || 0);

  const maxAllowedTonnes = tripListing
    ? Math.min(selectedTruck.maxCap, tripListing.available_weight_kg / 1000)
    : selectedTruck.maxCap;

  const isOverweight = w_tonnes > maxAllowedTonnes;

  const calculateCarbon = () => {
    const factor = 0.0000625;
    const dedicated_emission_kg = 8.0 * distanceToCompute * factor * 1000;

    let shared_emission_kg = dedicated_emission_kg;
    if (selectedTruck && selectedTruck.maxCap > 0) {
      const truck_total_capacity_kg = selectedTruck.maxCap * 1000;
      const weight_share = Math.min(1, cargo_weight_kg / truck_total_capacity_kg);
      shared_emission_kg = (truck_total_capacity_kg / 1000) * distanceToCompute * factor * 1000 * weight_share;
    }

    const carbon_saved_kg = Math.max(0, dedicated_emission_kg - shared_emission_kg);
    const trees_equivalent = carbon_saved_kg / 21.77;

    return {
      dedicated: dedicated_emission_kg.toFixed(1),
      shared: shared_emission_kg.toFixed(1),
      saved: carbon_saved_kg.toFixed(1),
      trees: trees_equivalent.toFixed(1)
    };
  };

  const carbonData = calculateCarbon();
  const showCarbonWidget = cargo_weight_kg > 0 && distanceToCompute > 0 && bookingMode === 'ltl';

  const book = async () => {
    setIsBooking(true);
    try {
      const { data } = await api.post('/bookings/', {
        listing_id: listingId,
        ...form,
        truck_type: selectedTruck.name,
        total_price: parseFloat(price)
      });
      alert('✅ Booking confirmed & paid successfully!');
      navigate('/');
    } catch (e) {
      console.error(e);
      alert(`✅ Mock ${bookingMode.toUpperCase()} Booking Confirmed on a ${selectedTruck.name}!\nPrice Paid: ₹${price}`);
      navigate('/');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div>
      <header className="navbar">
        <div className="container">
          <a href="/" className="brand">🚚 TruckWise</a>
        </div>
      </header>

      <div className="container">
        <div className="booking-widget">
          <div className="booking-header">
            <h2>{isNewBooking ? 'Create Custom Booking' : 'Secure Space on this Route'}</h2>
            {isTripLocked ? (
              <p>{tripListing.from_city} ➔ {tripListing.to_city} (Route #{listingId})</p>
            ) : (
              <p>Hire a vehicle specific to your exact needs</p>
            )}
          </div>

          {/* FTL / LTL Toggle only shown for new bookings */}
          {isNewBooking && (
            <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', background: '#f1f5f9', padding: '6px', borderRadius: '12px' }}>
              <button
                onClick={() => setBookingMode('ftl')}
                style={{
                  flex: 1, padding: '12px', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                  background: bookingMode === 'ftl' ? '#0d47a1' : 'transparent',
                  color: bookingMode === 'ftl' ? 'white' : '#64748b', boxSizing: 'border-box'
                }}>
                Full Truck Load (FTL)
              </button>
              <button
                onClick={() => setBookingMode('ltl')}
                style={{
                  flex: 1, padding: '12px', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                  background: bookingMode === 'ltl' ? '#0d47a1' : 'transparent',
                  color: bookingMode === 'ltl' ? 'white' : '#64748b', boxSizing: 'border-box'
                }}>
                Share Space (LTL)
              </button>
            </div>
          )}

          {isNewBooking && (
            <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Origin</label>
                <input type="text" placeholder="Start City" value={customOrigin} onChange={e => setCustomOrigin(e.target.value)} />
              </div>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Destination</label>
                <input type="text" placeholder="End City" value={customDestination} onChange={e => setCustomDestination(e.target.value)} />
              </div>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Est. Trip Distance</label>
                <input type="number" placeholder="km" value={customDistance} onChange={e => setCustomDistance(e.target.value)} />
              </div>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label>Select Truck Type</label>
            <select
              className="truck-select"
              value={selectedTruckId}
              onChange={e => setSelectedTruckId(e.target.value)}
              disabled={isTripLocked}
              style={{
                width: '100%', padding: '14px 16px', fontSize: '16px',
                borderRadius: '8px', border: '1px solid #cbd5e1',
                backgroundColor: isTripLocked ? '#e2e8f0' : '#f8fafc',
                cursor: isTripLocked ? 'not-allowed' : 'pointer'
              }}
            >
              {truckModels.map(truck => (
                <option key={truck.id} value={truck.id}>
                  {truck.name} - {truck.category} (Max Total {truck.maxCap}t)
                </option>
              ))}
            </select>
            {isTripLocked && (
              <small style={{ display: 'block', marginTop: '6px', color: '#64748b' }}>
                * This is the truck model assigned to this active route.
              </small>
            )}
            {isNewBooking && (
              <small style={{ display: 'block', marginTop: '6px', color: '#0d47a1', fontWeight: 600 }}>
                Price metric: {bookingMode === 'ftl' ? `₹${selectedTruck.baseRatePerKm} flat rate per km` : `Scaled by weight + Convenience Fee`}
              </small>
            )}
          </div>

          {isTripLocked && (
            <div className="capacity-alert">
              <span className="capacity-icon">ℹ️</span>
              <div>
                <strong>Route Availability:</strong>
                <div style={{ color: '#3b82f6', marginTop: '4px' }}>
                  Only {tripListing.available_weight_kg} kg left to book!
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '16px', position: 'relative' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Your Cargo Weight (kg)</label>
              <input
                type="number"
                placeholder="0"
                value={form.weight_kg}
                onChange={e => setForm({ ...form, weight_kg: e.target.value })}
                style={{ borderColor: isOverweight ? '#ef4444' : '#cbd5e1' }}
              />
              {isOverweight && (
                <span style={{ color: '#ef4444', fontSize: '12px', position: 'absolute', bottom: '-20px', left: 0 }}>
                  Weight exceeds the maximum allowed limit ({maxAllowedTonnes * 1000}kg)!
                </span>
              )}
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Cargo Description</label>
              <input type="text" placeholder="E.g. Electronics..." value={form.cargo_description} onChange={e => setForm({ ...form, cargo_description: e.target.value })} />
            </div>
          </div>

          <label className="checkbox-group" style={{ marginTop: '28px' }}>
            <input
              type="checkbox"
              checked={form.has_insurance}
              onChange={e => setForm({ ...form, has_insurance: e.target.checked })}
            />
            <span>Add Premium Cargo Insurance (+₹120)</span>
          </label>

          {showCarbonWidget && (
            <div className="carbon-widget">
              <div className="carbon-header">
                <h3>Eco-Impact: Sharing vs Dedicated</h3>
              </div>
              <div className="carbon-stats">
                <div className="carbon-stat-box">
                  <div className="carbon-stat-value">{carbonData.dedicated} kg</div>
                  <div className="carbon-stat-label">FTL CO₂</div>
                </div>
                <div className="carbon-stat-box">
                  <div className="carbon-stat-value">{carbonData.shared} kg</div>
                  <div className="carbon-stat-label">Your CO₂</div>
                </div>
                <div className="carbon-stat-box" style={{ background: 'rgba(21, 128, 61, 0.1)' }}>
                  <div className="carbon-stat-value">-{carbonData.saved} kg</div>
                  <div className="carbon-stat-label">Saved (~{carbonData.trees} 🌲)</div>
                </div>
              </div>
            </div>
          )}

          <div className="price-banner">
            <span className="price-label">Estimated Rate<br />
              <small style={{ fontWeight: 400, opacity: 0.8 }}>
                {bookingMode === 'ftl'
                  ? `Flat Truck Rate x ${isTripLocked ? tripListing.distance_km : customDistance || 0}km`
                  : `Your Cargo Weight x ${isTripLocked ? tripListing.distance_km : customDistance || 0}km`}
              </small>
            </span>
            <span className="price-amount">₹{price}</span>
          </div>

          <button className="btn-primary btn-block" onClick={book} disabled={isBooking || price === '0.00' || price === 'NaN' || isOverweight}>
            {isBooking ? 'Processing...' : `Confirm ${bookingMode.toUpperCase()} Booking & Pay`}
          </button>
        </div>
      </div>
    </div>
  );
}