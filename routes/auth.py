from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from deps import get_db
from models import User
from auth_utils import create_token

router = APIRouter()

# ✅ REGISTER
@router.post("/register")
def register(data: dict, db: Session = Depends(get_db)):
    
    existing = db.query(User).filter(User.email == data.get("email")).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=data.get("email"),
        password_hash=data.get("password_hash"),
        role=data.get("role", "customer"),
        name=data.get("name"),
        phone=data.get("phone"),
        company_name=data.get("company_name"),
        gst_number=data.get("gst_number"),
        registered_address=data.get("registered_address"),
        fleet_size=data.get("fleet_size"),
        customer_type=data.get("customer_type"),
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "User registered successfully",
        "user_id": str(user.id)
    }


# ✅ LOGIN
@router.post("/login")
def login(data: dict, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.email == data.get("email")).first()

    if not user or user.password_hash != data.get("password_hash"):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_token(str(user.id))

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "name": user.name,
        "company_name": user.company_name,
        "is_subscriber": user.is_subscriber
    }