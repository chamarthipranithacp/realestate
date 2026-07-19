import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.db.models import Max
from .db import Customer, Property, Agent, Booking, Inquiry

# --- CUSTOMER CRUD VIEWS ---

@csrf_exempt
@require_http_methods(["POST"])
def add_customer(request):
    try:
        data = json.loads(request.body)
        
        # Ensure mandatory fields are present
        required_fields = ['full_name', 'email', 'phone', 'city', 'password']
        for field in required_fields:
            if field not in data:
                return JsonResponse({"error": f"Field '{field}' is required"}, status=400)
        
        # Generate custom customer_id if not provided
        customer_id = data.get('customer_id')
        if not customer_id:
            max_id = Customer.objects.aggregate(Max('customer_id'))['customer_id__max']
            customer_id = max_id + 1 if max_id else 101
            
        if Customer.objects.filter(customer_id=customer_id).exists():
            return JsonResponse({"error": f"Customer ID {customer_id} already exists"}, status=400)
            
        if Customer.objects.filter(email=data['email']).exists():
            return JsonResponse({"error": f"Email {data['email']} already exists"}, status=400)

        customer = Customer.objects.create(
            customer_id=customer_id,
            full_name=data['full_name'],
            email=data['email'],
            phone=data['phone'],
            city=data['city'],
            password=data['password']
        )
        return JsonResponse({
            "message": "Customer registered successfully",
            "customer": {
                "customer_id": customer.customer_id,
                "full_name": customer.full_name,
                "email": customer.email,
                "phone": customer.phone,
                "city": customer.city
            }
        }, status=201)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON in request body"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def get_customers(request):
    customers = Customer.objects.all().order_by('customer_id')
    data = []
    for c in customers:
        data.append({
            "customer_id": c.customer_id,
            "full_name": c.full_name,
            "email": c.email,
            "phone": c.phone,
            "city": c.city,
            "password": c.password
        })
    return JsonResponse(data, safe=False, status=200)

@csrf_exempt
@require_http_methods(["PUT"])
def update_customer(request, id):
    try:
        customer = Customer.objects.get(customer_id=id)
        data = json.loads(request.body)
        
        customer.full_name = data.get('full_name', customer.full_name)
        customer.email = data.get('email', customer.email)
        customer.phone = data.get('phone', customer.phone)
        customer.city = data.get('city', customer.city)
        customer.password = data.get('password', customer.password)
        customer.save()
        
        return JsonResponse({
            "message": "Customer updated successfully",
            "customer": {
                "customer_id": customer.customer_id,
                "full_name": customer.full_name,
                "email": customer.email,
                "phone": customer.phone,
                "city": customer.city
            }
        }, status=200)
    except Customer.DoesNotExist:
        return JsonResponse({"error": f"Customer with ID {id} not found"}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_customer(request, id):
    try:
        customer = Customer.objects.get(customer_id=id)
        customer.delete()
        return JsonResponse({"message": f"Customer {id} deleted successfully"}, status=200)
    except Customer.DoesNotExist:
        return JsonResponse({"error": f"Customer with ID {id} not found"}, status=404)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


# --- PROPERTY CRUD VIEWS ---

@csrf_exempt
@require_http_methods(["POST"])
def add_property(request):
    try:
        data = json.loads(request.body)
        required_fields = ['property_title', 'property_type', 'location', 'price', 'bedrooms', 'bathrooms', 'area_sqft', 'image_url']
        for field in required_fields:
            if field not in data:
                return JsonResponse({"error": f"Field '{field}' is required"}, status=400)
        
        property_id = data.get('property_id')
        if not property_id:
            max_id = Property.objects.aggregate(Max('property_id'))['property_id__max']
            property_id = max_id + 1 if max_id else 201

        if Property.objects.filter(property_id=property_id).exists():
            return JsonResponse({"error": f"Property ID {property_id} already exists"}, status=400)

        prop = Property.objects.create(
            property_id=property_id,
            property_title=data['property_title'],
            property_type=data['property_type'],
            location=data['location'],
            price=int(data['price']),
            bedrooms=int(data['bedrooms']),
            bathrooms=int(data['bathrooms']),
            area_sqft=int(data['area_sqft']),
            status=data.get('status', 'Available'),
            image_url=data['image_url']
        )
        return JsonResponse({
            "message": "Property added successfully",
            "property_id": prop.property_id
        }, status=201)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def get_properties(request):
    properties = Property.objects.all().order_by('property_id')
    data = []
    for p in properties:
        data.append({
            "property_id": p.property_id,
            "property_title": p.property_title,
            "property_type": p.property_type,
            "location": p.location,
            "price": p.price,
            "bedrooms": p.bedrooms,
            "bathrooms": p.bathrooms,
            "area_sqft": p.area_sqft,
            "status": p.status,
            "image_url": p.image_url
        })
    return JsonResponse(data, safe=False, status=200)

@csrf_exempt
@require_http_methods(["PUT"])
def update_property(request, id):
    try:
        prop = Property.objects.get(property_id=id)
        data = json.loads(request.body)
        
        prop.property_title = data.get('property_title', prop.property_title)
        prop.property_type = data.get('property_type', prop.property_type)
        prop.location = data.get('location', prop.location)
        if 'price' in data: prop.price = int(data['price'])
        if 'bedrooms' in data: prop.bedrooms = int(data['bedrooms'])
        if 'bathrooms' in data: prop.bathrooms = int(data['bathrooms'])
        if 'area_sqft' in data: prop.area_sqft = int(data['area_sqft'])
        prop.status = data.get('status', prop.status)
        prop.image_url = data.get('image_url', prop.image_url)
        prop.save()
        
        return JsonResponse({"message": "Property updated successfully"}, status=200)
    except Property.DoesNotExist:
        return JsonResponse({"error": f"Property with ID {id} not found"}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_property(request, id):
    try:
        prop = Property.objects.get(property_id=id)
        prop.delete()
        return JsonResponse({"message": f"Property {id} deleted successfully"}, status=200)
    except Property.DoesNotExist:
        return JsonResponse({"error": f"Property with ID {id} not found"}, status=404)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


# --- AGENT CRUD VIEWS ---

@csrf_exempt
@require_http_methods(["POST"])
def add_agent(request):
    try:
        data = json.loads(request.body)
        required_fields = ['agent_name', 'phone', 'email', 'experience', 'specialization']
        for field in required_fields:
            if field not in data:
                return JsonResponse({"error": f"Field '{field}' is required"}, status=400)
        
        agent_id = data.get('agent_id')
        if not agent_id:
            max_id = Agent.objects.aggregate(Max('agent_id'))['agent_id__max']
            agent_id = max_id + 1 if max_id else 301

        if Agent.objects.filter(agent_id=agent_id).exists():
            return JsonResponse({"error": f"Agent ID {agent_id} already exists"}, status=400)

        agent = Agent.objects.create(
            agent_id=agent_id,
            agent_name=data['agent_name'],
            phone=data['phone'],
            email=data['email'],
            experience=int(data['experience']),
            specialization=data['specialization']
        )
        return JsonResponse({
            "message": "Agent added successfully",
            "agent_id": agent.agent_id
        }, status=201)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def get_agents(request):
    agents = Agent.objects.all().order_by('agent_id')
    data = []
    for a in agents:
        data.append({
            "agent_id": a.agent_id,
            "agent_name": a.agent_name,
            "phone": a.phone,
            "email": a.email,
            "experience": a.experience,
            "specialization": a.specialization
        })
    return JsonResponse(data, safe=False, status=200)

@csrf_exempt
@require_http_methods(["PUT"])
def update_agent(request, id):
    try:
        agent = Agent.objects.get(agent_id=id)
        data = json.loads(request.body)
        
        agent.agent_name = data.get('agent_name', agent.agent_name)
        agent.phone = data.get('phone', agent.phone)
        agent.email = data.get('email', agent.email)
        if 'experience' in data: agent.experience = int(data['experience'])
        agent.specialization = data.get('specialization', agent.specialization)
        agent.save()
        
        return JsonResponse({"message": "Agent updated successfully"}, status=200)
    except Agent.DoesNotExist:
        return JsonResponse({"error": f"Agent with ID {id} not found"}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_agent(request, id):
    try:
        agent = Agent.objects.get(agent_id=id)
        agent.delete()
        return JsonResponse({"message": f"Agent {id} deleted successfully"}, status=200)
    except Agent.DoesNotExist:
        return JsonResponse({"error": f"Agent with ID {id} not found"}, status=404)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


# --- BOOKING CRUD VIEWS ---

@csrf_exempt
@require_http_methods(["POST"])
def add_booking(request):
    try:
        data = json.loads(request.body)
        required_fields = ['customer_name', 'property_title', 'visit_date', 'visit_time', 'agent_name']
        for field in required_fields:
            if field not in data:
                return JsonResponse({"error": f"Field '{field}' is required"}, status=400)
        
        booking_id = data.get('booking_id')
        if not booking_id:
            max_id = Booking.objects.aggregate(Max('booking_id'))['booking_id__max']
            booking_id = max_id + 1 if max_id else 401

        if Booking.objects.filter(booking_id=booking_id).exists():
            return JsonResponse({"error": f"Booking ID {booking_id} already exists"}, status=400)

        booking = Booking.objects.create(
            booking_id=booking_id,
            customer_name=data['customer_name'],
            property_title=data['property_title'],
            visit_date=data['visit_date'],
            visit_time=data['visit_time'],
            agent_name=data['agent_name'],
            booking_status=data.get('booking_status', 'Scheduled')
        )
        return JsonResponse({
            "message": "Booking scheduled successfully",
            "booking_id": booking.booking_id
        }, status=201)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def get_bookings(request):
    bookings = Booking.objects.all().order_by('booking_id')
    data = []
    for b in bookings:
        data.append({
            "booking_id": b.booking_id,
            "customer_name": b.customer_name,
            "property_title": b.property_title,
            "visit_date": str(b.visit_date),
            "visit_time": str(b.visit_time)[:5],  # format HH:MM
            "agent_name": b.agent_name,
            "booking_status": b.booking_status
        })
    return JsonResponse(data, safe=False, status=200)

@csrf_exempt
@require_http_methods(["PUT"])
def update_booking(request, id):
    try:
        booking = Booking.objects.get(booking_id=id)
        data = json.loads(request.body)
        
        booking.customer_name = data.get('customer_name', booking.customer_name)
        booking.property_title = data.get('property_title', booking.property_title)
        booking.visit_date = data.get('visit_date', booking.visit_date)
        booking.visit_time = data.get('visit_time', booking.visit_time)
        booking.agent_name = data.get('agent_name', booking.agent_name)
        booking.booking_status = data.get('booking_status', booking.booking_status)
        booking.save()
        
        return JsonResponse({"message": "Booking updated successfully"}, status=200)
    except Booking.DoesNotExist:
        return JsonResponse({"error": f"Booking with ID {id} not found"}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_booking(request, id):
    try:
        booking = Booking.objects.get(booking_id=id)
        booking.delete()
        return JsonResponse({"message": f"Booking {id} deleted successfully"}, status=200)
    except Booking.DoesNotExist:
        return JsonResponse({"error": f"Booking with ID {id} not found"}, status=404)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


# --- INQUIRY CRUD VIEWS ---

@csrf_exempt
@require_http_methods(["POST"])
def add_inquiry(request):
    try:
        data = json.loads(request.body)
        required_fields = ['customer_name', 'property_title', 'message', 'inquiry_date']
        for field in required_fields:
            if field not in data:
                return JsonResponse({"error": f"Field '{field}' is required"}, status=400)
        
        inquiry_id = data.get('inquiry_id')
        if not inquiry_id:
            max_id = Inquiry.objects.aggregate(Max('inquiry_id'))['inquiry_id__max']
            inquiry_id = max_id + 1 if max_id else 501

        if Inquiry.objects.filter(inquiry_id=inquiry_id).exists():
            return JsonResponse({"error": f"Inquiry ID {inquiry_id} already exists"}, status=400)

        inquiry = Inquiry.objects.create(
            inquiry_id=inquiry_id,
            customer_name=data['customer_name'],
            property_title=data['property_title'],
            message=data['message'],
            inquiry_date=data['inquiry_date'],
            response_status=data.get('response_status', 'Pending')
        )
        return JsonResponse({
            "message": "Inquiry submitted successfully",
            "inquiry_id": inquiry.inquiry_id
        }, status=201)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def get_inquiries(request):
    inquiries = Inquiry.objects.all().order_by('inquiry_id')
    data = []
    for i in inquiries:
        data.append({
            "inquiry_id": i.inquiry_id,
            "customer_name": i.customer_name,
            "property_title": i.property_title,
            "message": i.message,
            "inquiry_date": str(i.inquiry_date),
            "response_status": i.response_status
        })
    return JsonResponse(data, safe=False, status=200)

@csrf_exempt
@require_http_methods(["PUT"])
def update_inquiry(request, id):
    try:
        inquiry = Inquiry.objects.get(inquiry_id=id)
        data = json.loads(request.body)
        
        inquiry.customer_name = data.get('customer_name', inquiry.customer_name)
        inquiry.property_title = data.get('property_title', inquiry.property_title)
        inquiry.message = data.get('message', inquiry.message)
        inquiry.inquiry_date = data.get('inquiry_date', inquiry.inquiry_date)
        inquiry.response_status = data.get('response_status', inquiry.response_status)
        inquiry.save()
        
        return JsonResponse({"message": "Inquiry updated successfully"}, status=200)
    except Inquiry.DoesNotExist:
        return JsonResponse({"error": f"Inquiry with ID {id} not found"}, status=404)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_inquiry(request, id):
    try:
        inquiry = Inquiry.objects.get(inquiry_id=id)
        inquiry.delete()
        return JsonResponse({"message": f"Inquiry {id} deleted successfully"}, status=200)
    except Inquiry.DoesNotExist:
        return JsonResponse({"error": f"Inquiry with ID {id} not found"}, status=404)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
