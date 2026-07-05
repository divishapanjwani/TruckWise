from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from deps import get_db, get_current_user
from models import Booking, TruckListing
from pricing import calculate_chargeable_weight, calculate_surge, calculate_price, apply_buffer
from utils import calculate_carbon, get_distance

router = APIRouter()


def smart_match(db, from_city, to_city, weight):
    listings = db.query(TruckListing).all()

    for l in listings:
        if l.from_city == from_city and l.to_city == to_city:
            remaining = l.total_weight_kg - l.used_weight_kg
            if remaining >= weight:
                return l

    return None


@router.post("/create")
def create_booking(data: dict, db: Session = Depends(get_db)):

    current_user = get_current_user(data["token"], db)

    chargeable = calculate_chargeable_weight(
        data["weight_kg"],
        data["length_cm"],
        data["width_cm"],
        data["height_cm"]
    )

    chargeable = apply_buffer(chargeable, 10)

    listing = smart_match(db, data["pickup_city"], data["drop_city"], chargeable)

    if not listing:
        return {"error": "No trucks available"}

    departure_time = listing.departure_time
    if isinstance(departure_time, str):
        departure_time = datetime.fromisoformat(departure_time)

    surge = calculate_surge(departure_time)

    base, insurance_cost, total = calculate_price(
        chargeable,
        listing.price_per_kg,
        surge,
        data.get("has_insurance", False)
    )

    distance = get_distance(data["pickup_city"], data["drop_city"])
    carbon = calculate_carbon(distance, chargeable)

    booking = Booking(
        listing_id=listing.id,
        customer_id=current_user.id,
        pickup_city=data["pickup_city"],
        drop_city=data["drop_city"],
        weight_kg=data["weight_kg"],
        length_cm=data["length_cm"],
        width_cm=data["width_cm"],
        height_cm=data["height_cm"],
        chargeable_weight=chargeable,
        base_price=base,
        surge_multiplier=surge,
        total_price=total,
        has_insurance=data.get("has_insurance", False),
        insurance_cost=insurance_cost,
        carbon_saved_kg=carbon
    )

    db.add(booking)
    listing.used_weight_kg += chargeable
    db.commit()

    return {
        "message": "Booking successful",
        "total_price": total
    }