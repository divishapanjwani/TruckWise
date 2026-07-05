import uuid
from sqlalchemy import Column, String, Float, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    role = Column(String) # 'logistics_company' or 'customer'
    name = Column(String)
    phone = Column(String)
    
    # Logistics specific
    company_name = Column(String, nullable=True)
    gst_number = Column(String, nullable=True)
    registered_address = Column(String, nullable=True)
    fleet_size = Column(String, nullable=True)
    
    # Customer specific
    customer_type = Column(String, nullable=True) # Individual / Small Business
    
    # Subscription
    is_subscriber = Column(Boolean, default=False)
    subscription_expiry = Column(DateTime, nullable=True)
    
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())

class TruckListing(Base):
    __tablename__ = "truck_listings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    logistics_id = Column(UUID(as_uuid=True))

    from_city = Column(String)
    to_city = Column(String)

    total_weight_kg = Column(Float)
    used_weight_kg = Column(Float, default=0)
    
    total_volume_cuft = Column(Float, default=0)
    used_volume_cuft = Column(Float, default=0)

    price_per_kg = Column(Float, default=5)
    departure_time = Column(DateTime)
    
    truck_number = Column(String)
    truck_model = Column(String)
    fuel_type = Column(String)
    cargo_preferences = Column(String)
    booking_window_hours = Column(Float)
    
    status = Column(String, default="OPEN") # OPEN, IN TRANSIT, COMPLETED
    route_polyline = Column(String, nullable=True)

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    listing_id = Column(UUID(as_uuid=True))
    customer_id = Column(UUID(as_uuid=True))

    customer_name = Column(String, nullable=True)
    cargo_description = Column(String, nullable=True)
    pickup_point = Column(String, nullable=True)

    pickup_city = Column(String)
    drop_city = Column(String)

    weight_kg = Column(Float)
    length_cm = Column(Float)
    width_cm = Column(Float)
    height_cm = Column(Float)

    chargeable_weight = Column(Float)

    base_price = Column(Float)
    surge_multiplier = Column(Float)
    total_price = Column(Float)

    has_insurance = Column(Boolean)
    insurance_cost = Column(Float)

    carbon_saved_kg = Column(Float)

    status = Column(String, default="pending") # pending, paid, in transit, delivered

    created_at = Column(DateTime, default=func.now())