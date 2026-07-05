import requests

def test_flow():
    requests.post('http://127.0.0.1:8000/auth/register', json={'email': 'cust@a.com', 'password_hash': 'a', 'role': 'customer', 'name': 'C', 'phone': '1'})
    requests.post('http://127.0.0.1:8000/auth/register', json={'email': 'log@a.com', 'password_hash': 'a', 'role': 'logistics', 'name': 'L', 'phone': '2'})
    
    res = requests.post('http://127.0.0.1:8000/auth/login', json={'email': 'log@a.com', 'password_hash': 'a'})
    t1 = res.json().get('access_token')
    if not t1: print('Login failed:', res.json()); return

    l_data = {
        'token': t1,
        'from_city': 'A',
        'to_city': 'B',
        'total_weight_kg': 1000,
        'departure_time': '2026-05-01T10:00:00'
    }
    print('Listing:', requests.post('http://127.0.0.1:8000/listings/create', json=l_data).json())

    res2 = requests.post('http://127.0.0.1:8000/auth/login', json={'email': 'cust@a.com', 'password_hash': 'a'})
    t2 = res2.json().get('access_token')

    b_data = {
        'token': t2,
        'pickup_city': 'A',
        'drop_city': 'B',
        'weight_kg': 100,
        'length_cm': 100,
        'width_cm': 100,
        'height_cm': 100,
        'has_insurance': True
    }
    print('Booking:', requests.post('http://127.0.0.1:8000/bookings/create', json=b_data).json())

test_flow()
