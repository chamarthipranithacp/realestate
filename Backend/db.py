from django.db import models

class Customer(models.Model):
    customer_id = models.IntegerField(primary_key=True)
    full_name = models.CharField(max_length=255)
    email = models.CharField(max_length=255, unique=True)
    phone = models.CharField(max_length=50)
    city = models.CharField(max_length=100)
    password = models.CharField(max_length=255)

    def __str__(self):
        return self.full_name

class Property(models.Model):
    PROPERTY_TYPES = [
        ('Apartment', 'Apartment'),
        ('Villa', 'Villa'),
        ('Independent House', 'Independent House'),
        ('Commercial', 'Commercial'),
        ('Plot', 'Plot'),
    ]
    
    STATUS_CHOICES = [
        ('Available', 'Available'),
        ('Sold', 'Sold'),
        ('Rented', 'Rented'),
    ]

    property_id = models.IntegerField(primary_key=True)
    property_title = models.CharField(max_length=255)
    property_type = models.CharField(max_length=50, choices=PROPERTY_TYPES)
    location = models.CharField(max_length=255)
    price = models.IntegerField()
    bedrooms = models.IntegerField()
    bathrooms = models.IntegerField()
    area_sqft = models.IntegerField()
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Available')
    image_url = models.CharField(max_length=500)

    def __str__(self):
        return self.property_title

class Agent(models.Model):
    agent_id = models.IntegerField(primary_key=True)
    agent_name = models.CharField(max_length=255)
    phone = models.CharField(max_length=50)
    email = models.CharField(max_length=255)
    experience = models.IntegerField()
    specialization = models.CharField(max_length=255)

    def __str__(self):
        return self.agent_name

class Booking(models.Model):
    STATUS_CHOICES = [
        ('Scheduled', 'Scheduled'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]

    booking_id = models.IntegerField(primary_key=True)
    customer_name = models.CharField(max_length=255)
    property_title = models.CharField(max_length=255)
    visit_date = models.DateField()
    visit_time = models.TimeField()
    agent_name = models.CharField(max_length=255)
    booking_status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Scheduled')

    def __str__(self):
        return f"{self.customer_name} -> {self.property_title} on {self.visit_date}"

class Inquiry(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Responded', 'Responded'),
        ('Closed', 'Closed'),
    ]

    inquiry_id = models.IntegerField(primary_key=True)
    customer_name = models.CharField(max_length=255)
    property_title = models.CharField(max_length=255)
    message = models.TextField()
    inquiry_date = models.DateField()
    response_status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Pending')

    def __str__(self):
        return f"Inquiry {self.inquiry_id} by {self.customer_name}"
