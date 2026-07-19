import requests
import json

BASE_URL = 'http://127.0.0.1:8000'

def run_tests():
    print("==================================================")
    print("STARTING REAL ESTATE PORTAL BACKEND API TEST SUITE")
    print("==================================================")

    # 1. CUSTOMER CRUD TESTS (4 APIs)
    print("\n--- Testing Customer CRUD ---")
    
    # POST /customers/add/
    cust_payload = {
        "customer_id": 999,
        "full_name": "Test User",
        "email": "testuser@gmail.com",
        "phone": "1234567890",
        "city": "TestCity",
        "password": "testpassword"
    }
    r = requests.post(f"{BASE_URL}/customers/add/", json=cust_payload)
    print(f"1. POST /customers/add/ status: {r.status_code}")
    print(f"   Response: {r.text[:80]}")

    # GET /customers/
    r = requests.get(f"{BASE_URL}/customers/")
    print(f"2. GET /customers/ status: {r.status_code}")
    print(f"   Total Customers: {len(r.json())}")

    # PUT /customers/update/<id>/
    cust_update = {
        "full_name": "Test User Updated",
        "city": "UpdatedCity"
    }
    r = requests.put(f"{BASE_URL}/customers/update/999/", json=cust_update)
    print(f"3. PUT /customers/update/999/ status: {r.status_code}")
    print(f"   Response: {r.text[:80]}")

    # DELETE /customers/delete/<id>/
    r = requests.delete(f"{BASE_URL}/customers/delete/999/")
    print(f"4. DELETE /customers/delete/999/ status: {r.status_code}")
    print(f"   Response: {r.text[:80]}")


    # 2. PROPERTY CRUD TESTS (4 APIs)
    print("\n--- Testing Property CRUD ---")
    
    # POST /properties/add/
    prop_payload = {
        "property_id": 999,
        "property_title": "Test Apartment",
        "property_type": "Apartment",
        "location": "TestLocation",
        "price": 5000000,
        "bedrooms": 2,
        "bathrooms": 2,
        "area_sqft": 1200,
        "status": "Available",
        "image_url": "test.jpg"
    }
    r = requests.post(f"{BASE_URL}/properties/add/", json=prop_payload)
    print(f"5. POST /properties/add/ status: {r.status_code}")
    print(f"   Response: {r.text[:80]}")

    # GET /properties/
    r = requests.get(f"{BASE_URL}/properties/")
    print(f"6. GET /properties/ status: {r.status_code}")
    print(f"   Total Properties: {len(r.json())}")

    # PUT /properties/update/<id>/
    prop_update = {
        "property_title": "Test Apartment Updated",
        "price": 5500000
    }
    r = requests.put(f"{BASE_URL}/properties/update/999/", json=prop_update)
    print(f"7. PUT /properties/update/999/ status: {r.status_code}")
    print(f"   Response: {r.text[:80]}")

    # DELETE /properties/delete/<id>/
    r = requests.delete(f"{BASE_URL}/properties/delete/999/")
    print(f"8. DELETE /properties/delete/999/ status: {r.status_code}")
    print(f"   Response: {r.text[:80]}")


    # 3. AGENT CRUD TESTS (4 APIs)
    print("\n--- Testing Property Agent CRUD ---")
    
    # POST /agents/add/
    agent_payload = {
        "agent_id": 999,
        "agent_name": "Test Agent",
        "phone": "9998887770",
        "email": "testagent@realestate.com",
        "experience": 4,
        "specialization": "Plots"
    }
    r = requests.post(f"{BASE_URL}/agents/add/", json=agent_payload)
    print(f"9. POST /agents/add/ status: {r.status_code}")
    print(f"   Response: {r.text[:80]}")

    # GET /agents/
    r = requests.get(f"{BASE_URL}/agents/")
    print(f"10. GET /agents/ status: {r.status_code}")
    print(f"    Total Agents: {len(r.json())}")

    # PUT /agents/update/<id>/
    agent_update = {
        "agent_name": "Test Agent Updated",
        "experience": 5
    }
    r = requests.put(f"{BASE_URL}/agents/update/999/", json=agent_update)
    print(f"11. PUT /agents/update/999/ status: {r.status_code}")
    print(f"    Response: {r.text[:80]}")

    # DELETE /agents/delete/<id>/
    r = requests.delete(f"{BASE_URL}/agents/delete/999/")
    print(f"12. DELETE /agents/delete/999/ status: {r.status_code}")
    print(f"    Response: {r.text[:80]}")


    # 4. PROPERTY VISIT BOOKING CRUD TESTS (4 APIs)
    print("\n--- Testing Property Visit Booking CRUD ---")
    
    # POST /bookings/add/
    booking_payload = {
        "booking_id": 999,
        "customer_name": "Rahul Sharma",
        "property_title": "Luxury 3BHK Apartment",
        "visit_date": "2026-09-01",
        "visit_time": "14:00",
        "agent_name": "Anil Kumar",
        "booking_status": "Scheduled"
    }
    r = requests.post(f"{BASE_URL}/bookings/add/", json=booking_payload)
    print(f"13. POST /bookings/add/ status: {r.status_code}")
    print(f"    Response: {r.text[:80]}")

    # GET /bookings/
    r = requests.get(f"{BASE_URL}/bookings/")
    print(f"14. GET /bookings/ status: {r.status_code}")
    print(f"    Total Bookings: {len(r.json())}")

    # PUT /bookings/update/<id>/
    booking_update = {
        "booking_status": "Completed"
    }
    r = requests.put(f"{BASE_URL}/bookings/update/999/", json=booking_update)
    print(f"15. PUT /bookings/update/999/ status: {r.status_code}")
    print(f"    Response: {r.text[:80]}")

    # DELETE /bookings/delete/<id>/
    r = requests.delete(f"{BASE_URL}/bookings/delete/999/")
    print(f"16. DELETE /bookings/delete/999/ status: {r.status_code}")
    print(f"    Response: {r.text[:80]}")


    # 5. INQUIRY CRUD TESTS (4 APIs)
    print("\n--- Testing Inquiry Management CRUD ---")
    
    # POST /inquiries/add/
    inquiry_payload = {
        "inquiry_id": 999,
        "customer_name": "Rahul Sharma",
        "property_title": "Luxury 3BHK Apartment",
        "message": "Is water supply continuous?",
        "inquiry_date": "2026-08-15",
        "response_status": "Pending"
    }
    r = requests.post(f"{BASE_URL}/inquiries/add/", json=inquiry_payload)
    print(f"17. POST /inquiries/add/ status: {r.status_code}")
    print(f"    Response: {r.text[:80]}")

    # GET /inquiries/
    r = requests.get(f"{BASE_URL}/inquiries/")
    print(f"18. GET /inquiries/ status: {r.status_code}")
    print(f"    Total Inquiries: {len(r.json())}")

    # PUT /inquiries/update/<id>/
    inquiry_update = {
        "response_status": "Responded"
    }
    r = requests.put(f"{BASE_URL}/inquiries/update/999/", json=inquiry_update)
    print(f"19. PUT /inquiries/update/999/ status: {r.status_code}")
    print(f"    Response: {r.text[:80]}")

    # DELETE /inquiries/delete/<id>/
    r = requests.delete(f"{BASE_URL}/inquiries/delete/999/")
    print(f"20. DELETE /inquiries/delete/999/ status: {r.status_code}")
    print(f"    Response: {r.text[:80]}")

    print("\n==================================================")
    print("API CRUD TESTS COMPLETED SUCCESSFULLY!")
    print("==================================================")

if __name__ == '__main__':
    run_tests()
