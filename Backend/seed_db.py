import os
import sys
import django

# Add the project's parent directory to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Backend.settings')
django.setup()

from Backend.db import Customer, Property, Agent, Booking, Inquiry

def seed():
    # Clear existing data to avoid duplicates
    Customer.objects.all().delete()
    Property.objects.all().delete()
    Agent.objects.all().delete()
    Booking.objects.all().delete()
    Inquiry.objects.all().delete()

    print("Clearing old records...")

    # Seed Customers
    Customer.objects.create(
        customer_id=101,
        full_name="Rahul Sharma",
        email="rahul@gmail.com",
        phone="9876543210",
        city="Hyderabad",
        password="rahul123"
    )
    Customer.objects.create(
        customer_id=102,
        full_name="Priya Patel",
        email="priya@gmail.com",
        phone="9812345678",
        city="Mumbai",
        password="priya123"
    )
    Customer.objects.create(
        customer_id=100,
        full_name="Admin User",
        email="admin@realestate.com",
        phone="9999999999",
        city="National",
        password="admin"
    )
    print("Seeded Customers.")

    # Seed Properties
    Property.objects.create(
        property_id=201,
        property_title="Luxury 3BHK Apartment",
        property_type="Apartment",
        location="Bangalore",
        price=8500000,
        bedrooms=3,
        bathrooms=2,
        area_sqft=1650,
        status="Available",
        image_url="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"
    )
    Property.objects.create(
        property_id=202,
        property_title="Modern Suburban Villa",
        property_type="Villa",
        location="Pune",
        price=15000000,
        bedrooms=4,
        bathrooms=4,
        area_sqft=3200,
        status="Available",
        image_url="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
    )
    Property.objects.create(
        property_id=203,
        property_title="Cozy Independent House",
        property_type="Independent House",
        location="Hyderabad",
        price=6500000,
        bedrooms=2,
        bathrooms=2,
        area_sqft=1200,
        status="Available",
        image_url="https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80"
    )
    Property.objects.create(
        property_id=204,
        property_title="Premium Commercial Office Space",
        property_type="Commercial",
        location="Mumbai",
        price=25000000,
        bedrooms=0,
        bathrooms=2,
        area_sqft=4500,
        status="Rented",
        image_url="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80"
    )
    Property.objects.create(
        property_id=205,
        property_title="Prime Residential Plot",
        property_type="Plot",
        location="Chennai",
        price=4000000,
        bedrooms=0,
        bathrooms=0,
        area_sqft=2400,
        status="Available",
        image_url="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"
    )
    print("Seeded Properties.")

    # Seed Agents
    Agent.objects.create(
        agent_id=301,
        agent_name="Anil Kumar",
        phone="9876541230",
        email="anil@realestate.com",
        experience=8,
        specialization="Residential Properties"
    )
    Agent.objects.create(
        agent_id=302,
        agent_name="Sanjay Mehta",
        phone="9856321470",
        email="sanjay@realestate.com",
        experience=5,
        specialization="Commercial Spaces & Plots"
    )
    print("Seeded Agents.")

    # Seed Bookings
    Booking.objects.create(
        booking_id=401,
        customer_name="Rahul Sharma",
        property_title="Luxury 3BHK Apartment",
        visit_date="2026-08-20",
        visit_time="11:00",
        agent_name="Anil Kumar",
        booking_status="Scheduled"
    )
    Booking.objects.create(
        booking_id=402,
        customer_name="Priya Patel",
        property_title="Cozy Independent House",
        visit_date="2026-07-25",
        visit_time="15:30",
        agent_name="Anil Kumar",
        booking_status="Completed"
    )
    print("Seeded Bookings.")

    # Seed Inquiries
    Inquiry.objects.create(
        inquiry_id=501,
        customer_name="Rahul Sharma",
        property_title="Luxury 3BHK Apartment",
        message="Is home loan assistance available?",
        inquiry_date="2026-08-10",
        response_status="Pending"
    )
    Inquiry.objects.create(
        inquiry_id=502,
        customer_name="Priya Patel",
        property_title="Modern Suburban Villa",
        message="What is the distance to the nearest school?",
        inquiry_date="2026-07-15",
        response_status="Responded"
    )
    print("Seeded Inquiries.")
    print("Database seeded successfully with sample and testing data!")

if __name__ == '__main__':
    seed()
