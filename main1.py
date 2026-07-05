from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, listings, bookings, tracking, websockets

app = FastAPI(title="TruckWise Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "TruckWise Running"}

app.include_router(auth.router, prefix="/auth")
app.include_router(listings.router, prefix="/listings")
app.include_router(bookings.router, prefix="/bookings")
app.include_router(tracking.router, prefix="/tracking")
app.include_router(websockets.router)