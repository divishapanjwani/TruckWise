from datetime import datetime

# 🔹 Chargeable weight with dynamic DIM
def calculate_chargeable_weight(weight, l, w, h, dim_factor=5000):
    volumetric = (l * w * h) / dim_factor
    return max(weight, volumetric)


# 🔹 Apply buffer (important)
def apply_buffer(weight, buffer_percent=10):
    return weight * (1 + buffer_percent / 100)


# 🔹 Surge pricing
def calculate_surge(departure_time):
    now = datetime.utcnow()
    diff = (departure_time - now).total_seconds() / 3600

    if diff <= 2:
        return 1.5
    elif diff <= 24:
        return 1.2
    return 1.0


# 🔹 Final price
def calculate_price(chargeable, rate, surge, insurance):
    base = chargeable * rate
    insurance_cost = max(200, 0.02 * base) if insurance else 0
    total = (base * surge) + insurance_cost
    return base, insurance_cost, total