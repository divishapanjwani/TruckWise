import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { GoogleMap, useJsApiLoader, DirectionsRenderer, Marker } from '@react-google-maps/api';
import api from '../../api';

const GOOGLE_MAPS_API_KEY = "AIzaSyBl5whFzOgxd73BAkcc9WeN5eRrg0W9fy4";

export default function CustomerLiveTracking() {
    const { bookingId } = useParams();
    const { isLoaded } = useJsApiLoader({ googleMapsApiKey: GOOGLE_MAPS_API_KEY });
    const [tracking, setTracking] = useState(null);
    const [directions, setDirections] = useState(null);

    useEffect(() => {
        // Fetch raw tracking data
        api.get(`/tracking/${bookingId}/live`).then(res => {
            setTracking(res.data);
        }).catch(err => console.error(err));
        
        // Mock socket loop updating ETA for demonstration
        const interval = setInterval(() => {
            setTracking(prev => {
                if(!prev) return prev;
                return {
                    ...prev,
                    km_left: Math.max(0, prev.km_left - 1.2).toFixed(1),
                    percent_complete: Math.min(100, prev.percent_complete + 1),
                    current_location: {
                        lat: prev.current_location.lat + 0.005,
                        lng: prev.current_location.lng + 0.005
                    }
                };
            });
        }, 5000);
        return () => clearInterval(interval);
    }, [bookingId]);

    // Google Maps Routing Service
    useEffect(() => {
        if (!isLoaded || !tracking) return;
        const directionsService = new window.google.maps.DirectionsService();
        directionsService.route(
            {
                origin: tracking.origin,
                destination: tracking.destination,
                travelMode: window.google.maps.TravelMode.DRIVING
            },
            (result, status) => {
                if (status === window.google.maps.DirectionsStatus.OK) {
                    setDirections(result);
                }
            }
        );
    }, [isLoaded, tracking?.origin, tracking?.destination]);

    if (!tracking) return <div style={{ padding: '40px', textAlign: 'center' }}>Locating truck...</div>;

    return (
        <div style={{ position: 'relative', height: 'calc(100vh - 80px)' }}>
            {isLoaded ? (
                <GoogleMap
                    center={tracking.current_location}
                    zoom={10}
                    mapContainerStyle={{ width: '100%', height: '100%' }}
                    options={{ disableDefaultUI: true }}
                >
                    {directions && <DirectionsRenderer directions={directions} options={{ suppressMarkers: true, polylineOptions: { strokeColor: '#2b6cb0', strokeWeight: 5 } }} />}
                    
                    <Marker position={tracking.origin} label="A" />
                    <Marker position={tracking.destination} label="B" />
                    
                    {/* The LIVE moving truck */}
                    <Marker 
                        position={tracking.current_location} 
                        icon={{ url: 'https://cdn-icons-png.flaticon.com/512/3204/3204758.png', scaledSize: new window.google.maps.Size(40, 40) }}
                    />
                </GoogleMap>
            ) : (
                <div style={{ width: '100%', height: '100%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Map...</div>
            )}

            {/* Tracking overlay card */}
            <div style={{ 
                position: 'absolute', 
                bottom: '40px', 
                left: '50%', 
                transform: 'translateX(-50%)', 
                background: 'rgba(255, 255, 255, 0.95)', 
                backdropFilter: 'blur(10px)', 
                borderRadius: '16px', 
                padding: '24px', 
                width: '500px', 
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                border: '1px solid rgba(255, 255, 255, 0.2)' 
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ margin: 0, fontSize: '20px' }}>Tracking Shipment</h3>
                    <div style={{ background: '#ebf8ff', color: '#2b6cb0', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '8px', height: '8px', background: '#2b6cb0', borderRadius: '50%', animation: 'pulse 1.5s infinite' }}></div> Live updates</div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
                    <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>km Left</div><div style={{ fontSize: '18px', fontWeight: 700 }}>{tracking.km_left}</div></div>
                    <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ETA</div><div style={{ fontSize: '18px', fontWeight: 700 }}>{tracking.eta_hours}h</div></div>
                    <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Progress</div><div style={{ fontSize: '18px', fontWeight: 700 }}>{tracking.percent_complete}%</div></div>
                    <div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Speed</div><div style={{ fontSize: '18px', fontWeight: 700 }}>{tracking.speed_kmph} km/h</div></div>
                </div>

                <div className="progress-container" style={{ marginBottom: '24px', marginTop: 0 }}>
                    <div className="progress-bg"><div className="progress-fill" style={{ width: `${tracking.percent_complete}%` }}></div></div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {tracking.events.map((ev, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                            <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: ev.status === 'completed' ? '#38a169' : ev.status === 'active' ? '#2b6cb0' : '#e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '10px', marginTop: '2px' }}>{ev.status === 'completed' ? '✓' : ''}</div>
                            <div>
                                <div style={{ fontSize: '14px', fontWeight: 600, color: ev.status === 'pending' ? 'var(--text-muted)' : 'var(--text-main)' }}>{ev.label}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{ev.location}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            
            <style>
                {`@keyframes pulse { 0% { transform: scale(0.95); opacity: 0.8; } 50% { transform: scale(1.1); opacity: 1; } 100% { transform: scale(0.95); opacity: 0.8; } }`}
            </style>
        </div>
    );
}
