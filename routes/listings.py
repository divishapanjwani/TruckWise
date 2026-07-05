from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from deps import get_db, get_current_user
from models import TruckListing

router = APIRouter()

@router.post("/create")
def create_listing(data: dict, db: Session = Depends(get_db)):

    current_user = get_current_user(data["token"], db)

    listing = TruckListing(
        logistics_id=current_user.id,
        from_city=data["from_city"],
        to_city=data["to_city"],
        total_weight_kg=data["total_weight_kg"],
        departure_time=data["departure_time"]
    )

    db.add(listing)
    db.commit()

    return {"message": "Listing created"}


@router.get("/all")
def get_listings(db: Session = Depends(get_db)):
    return db.query(TruckListing).all()