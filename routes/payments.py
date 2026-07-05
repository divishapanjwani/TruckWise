import razorpay
import os
from dotenv import load_dotenv
from fastapi import APIRouter

load_dotenv()

router = APIRouter()

client = razorpay.Client(auth=(
    os.getenv("RAZORPAY_KEY"),
    os.getenv("RAZORPAY_SECRET")
))

@router.post("/create-order")
def create_order(amount: float):
    return client.order.create({
        "amount": int(amount * 100),
        "currency": "INR",
        "payment_capture": 1
    })