from fastapi import APIRouter
import os
import requests

router = APIRouter()

GOOGLE_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

@router.get("/{booking_id}/live")
def get_live_tracking(booking_id: str):
    # This is a mock response that simulates live data based on the PRD.
    # In a real app we'd fetch the truck's latest GPS ping.
    
    return {
        "booking_id": booking_id,
        "current_location": {"lat": 18.756, "lng": 73.402}, # Near Khopoli
        "origin": {"lat": 18.5204, "lng": 73.8567}, # Pune
        "destination": {"lat": 19.0760, "lng": 72.8777}, # Mumbai
        "km_left": 85,
        "eta_hours": 1.2,
        "percent_complete": 62,
        "speed_kmph": 72,
        "status": "In Transit",
        "events": [
            {"status": "completed", "label": "Picked Up", "location": "Pune Warehouse, Hadapsar"},
            {"status": "active", "label": "In Transit", "location": "Near Khopoli, NH48"},
            {"status": "pending", "label": "Delivery", "location": "Andheri East, Mumbai"}
        ]
    }
