# LuxeHaven - Premium Real Estate Property Portal

LuxeHaven is a modern, full-stack real estate property portal designed to simplify property listings, customer inquiries, visits scheduling, and database management. It consists of a **Django REST API backend** utilizing **SQLite** for relational storage and a premium **HTML5/CSS3/JavaScript frontend** integrated with advanced features like property filters, image carousels, maps, wishlists, and comparison grids.

---

## Folder Structure

```text
RealEstatePropertyPortal/
├── Backend/
│   ├── db.py            # SQLite database models
│   ├── models.py        # Django ORM registrations
│   ├── views.py         # 20 Function-Based REST API views
│   ├── urls.py          # API endpoints routing configuration
│   ├── settings.py      # Django server settings and CORS configurations
│   ├── manage.py        # Django management tool
│   ├── seed_db.py       # database seeder script
│   └── test_apis.py     # automated api crud test suite
│
└── Frontend/
    ├── index.html       # Home page (search, featured items, nav, maps)
    ├── login.html       # Authentication screen (client & admin sign-in)
    ├── register.html    # Customer registration screen
    ├── properties.html  # Properties directory with sidebar filters
    ├── property_details.html # Carousel view, specs, map, agent contacts
    ├── bookings.html    # Dedicated property visit schedule page
    ├── inquiries.html   # Dedicated message inquiry page with history log
    ├── customer_dashboard.html # Client wishlist, visit schedule logs, and purchases
    ├── admin_dashboard.html # Admin CRUD dashboard for all tables
    ├── style.css        # Premium dark-theme glassmorphism stylesheets
    ├── script.js        # Dynamic DOM logic and API fetches
    └── apartment.jpg    # Seeding placeholder asset
```

---

## Getting Started

### 1. Prerequisites
Make sure Python is installed. Installs are handled via `pip`:
```bash
pip install django django-cors-headers djangorestframework requests
```

### 2. Database Migrations
Generate the database schema and initialize the local SQLite file:
```bash
cd Backend
python manage.py makemigrations Backend
python manage.py migrate
```

### 3. Seed Database
Seed the SQLite database with initial customer, agent, property, booking, and inquiry records:
```bash
python seed_db.py
```

### 4. Launch Backend Server
Run the Django backend server (listening on port 8000):
```bash
python manage.py runserver 8000
```

### 5. Launch Frontend Portal
You can run a local HTTP server inside the `Frontend/` folder, or simply double-click and open any of the HTML pages (such as `Frontend/index.html`) in a browser:
```bash
cd ../Frontend
python -m http.server 8080
```
Open `http://localhost:8080/index.html` in your browser.

---

## Automated Test Execution

To verify all 20 API CRUD endpoints programmatically, run the test script while the backend server is running:
```bash
cd Backend
python test_apis.py
```

---

## Standard Login Credentials

For testing and verification, you can log in with:

| User Type | Email Address | Password | Privileges |
| :--- | :--- | :--- | :--- |
| **Customer** | `rahul@gmail.com` | `rahul123` | Book visits, submit inquiries, manage wishlist |
| **Administrator** | `admin@realestate.com` | `admin` | Full CRUD access to all tables in Admin Panel |
