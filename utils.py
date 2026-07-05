def get_distance(origin, destination):
    if origin == destination:
        return 10
    return 120

def calculate_carbon(distance_km, weight):
    return round(distance_km * weight * 0.1, 2)