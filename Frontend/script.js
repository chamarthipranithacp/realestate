// Base URL of the Django Backend REST APIs
const API_BASE = 'http://127.0.0.1:8000';

// Global variables for comparison feature
let comparisonList = JSON.parse(localStorage.getItem('comparisonList')) || [];

// Helper to format currency
function formatCurrency(num) {
  if (num >= 10000000) {
    return '₹' + (num / 10000000).toFixed(2) + ' Cr';
  } else if (num >= 100000) {
    return '₹' + (num / 100000).toFixed(2) + ' L';
  }
  return '₹' + num.toLocaleString('en-IN');
}

document.addEventListener('DOMContentLoaded', () => {
  setupAuthNavbar();
  
  // Detect active page and route initializers
  const pagePath = window.location.pathname;
  const pageName = pagePath.substring(pagePath.lastIndexOf('/') + 1);

  if (pageName === 'index.html' || pageName === '') {
    initHomePage();
  } else if (pageName === 'login.html') {
    initLoginPage();
  } else if (pageName === 'register.html') {
    initRegisterPage();
  } else if (pageName === 'properties.html') {
    initPropertiesPage();
  } else if (pageName === 'property_details.html') {
    initPropertyDetailsPage();
  } else if (pageName === 'bookings.html') {
    initBookingsPage();
  } else if (pageName === 'inquiries.html') {
    initInquiriesPage();
  } else if (pageName === 'customer_dashboard.html') {
    initCustomerDashboardPage();
  } else if (pageName === 'admin_dashboard.html') {
    initAdminDashboardPage();
  }

  // Set active navbar state
  setupNavbarActiveState(pageName);
  
  // Initialize comparison drawer states
  renderComparisonDrawer();
});

// Setup Auth buttons in Navbar
function setupAuthNavbar() {
  const authContainer = document.getElementById('nav-auth-buttons');
  if (!authContainer) return;

  const customer = JSON.parse(localStorage.getItem('loggedCustomer'));
  const isAdmin = localStorage.getItem('isAdmin') === 'true';

  if (customer) {
    let nameToDisplay = customer.full_name;
    if (isAdmin) {
      nameToDisplay = "Admin";
    }
    authContainer.innerHTML = `
      <span style="font-size: 0.9rem; font-weight: 600; color: var(--text-primary); margin-right: 0.5rem;">
        <i class="fa-solid fa-user-circle text-accent"></i> ${nameToDisplay}
      </span>
      <button class="btn btn-secondary" id="nav-logout-btn" style="padding: 0.4rem 1rem; font-size: 0.85rem;">
        <i class="fa-solid fa-right-from-bracket"></i> Logout
      </button>
    `;
    
    // Bind Logout action
    document.getElementById('nav-logout-btn').addEventListener('click', () => {
      localStorage.removeItem('loggedCustomer');
      localStorage.removeItem('isAdmin');
      window.location.href = 'index.html';
    });
  } else {
    authContainer.innerHTML = `
      <a href="login.html" class="btn btn-secondary" style="padding: 0.4rem 1rem; font-size: 0.85rem;">Login</a>
      <a href="register.html" class="btn btn-primary" style="padding: 0.4rem 1rem; font-size: 0.85rem;">Register</a>
    `;
  }

  // Adjust Navbar menu items depending on Role
  const dashboardLink = document.getElementById('nav-dashboard-link');
  const adminLink = document.getElementById('nav-admin-link');
  
  if (dashboardLink) {
    if (isAdmin) {
      dashboardLink.classList.add('hidden');
    } else if (!customer) {
      // Directs to login if clicked
      dashboardLink.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'login.html';
      });
    }
  }

  if (adminLink) {
    if (!isAdmin) {
      adminLink.classList.add('hidden');
    }
  }
}

// Highlight Active Nav Item
function setupNavbarActiveState(pageName) {
  const navItems = document.querySelectorAll('.navbar .nav-item');
  navItems.forEach(item => {
    const href = item.getAttribute('href');
    if (href === pageName || (pageName === '' && href === 'index.html')) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

// --- HOME PAGE LOGIC ---
function initHomePage() {
  const featuredGrid = document.getElementById('featured-properties-grid');
  
  // Fetch Properties
  fetch(`${API_BASE}/properties/`)
    .then(res => res.json())
    .then(data => {
      featuredGrid.innerHTML = '';
      if (data.length === 0) {
        featuredGrid.innerHTML = `<div class="text-secondary text-center" style="grid-column: 1/-1;">No properties available at the moment.</div>`;
        return;
      }

      // Display up to 3 featured properties
      const featured = data.slice(0, 3);
      featured.forEach(prop => {
        featuredGrid.appendChild(createPropertyCard(prop));
      });
    })
    .catch(err => {
      console.error(err);
      featuredGrid.innerHTML = `<div class="text-danger text-center" style="grid-column: 1/-1;">Failed to load properties. Make sure the backend server is running.</div>`;
    });

  // Wire up Hero search
  const searchBtn = document.getElementById('hero-search-btn');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const location = document.getElementById('search-location').value;
      const type = document.getElementById('search-type').value;
      const maxPrice = document.getElementById('search-price').value;
      
      let queryParams = [];
      if (location) queryParams.push(`location=${encodeURIComponent(location)}`);
      if (type) queryParams.push(`type=${encodeURIComponent(type)}`);
      if (maxPrice) queryParams.push(`max_price=${encodeURIComponent(maxPrice)}`);
      
      window.location.href = `properties.html${queryParams.length ? '?' + queryParams.join('&') : ''}`;
    });
  }
}

// --- LOGIN PAGE LOGIC ---
function initLoginPage() {
  const loginForm = document.getElementById('login-form');
  const errorBanner = document.getElementById('login-error');
  const successBanner = document.getElementById('login-success');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    errorBanner.classList.add('hidden');
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Admin override check
    if (email === 'admin@realestate.com' && password === 'admin') {
      localStorage.setItem('isAdmin', 'true');
      localStorage.setItem('loggedCustomer', JSON.stringify({
        customer_id: 100,
        full_name: 'Admin User',
        email: 'admin@realestate.com',
        city: 'National'
      }));
      successBanner.classList.remove('hidden');
      setTimeout(() => { window.location.href = 'admin_dashboard.html'; }, 1000);
      return;
    }

    // Call Customers list to match
    fetch(`${API_BASE}/customers/`)
      .then(res => res.json())
      .then(customers => {
        const found = customers.find(c => c.email === email && c.password === password);
        if (found) {
          localStorage.setItem('isAdmin', 'false');
          localStorage.setItem('loggedCustomer', JSON.stringify(found));
          successBanner.classList.remove('hidden');
          setTimeout(() => { window.location.href = 'customer_dashboard.html'; }, 1000);
        } else {
          errorBanner.classList.remove('hidden');
        }
      })
      .catch(err => {
        console.error(err);
        errorBanner.innerText = "Error connecting to backend.";
        errorBanner.classList.remove('hidden');
      });
  });
}

// --- REGISTER PAGE LOGIC ---
function initRegisterPage() {
  const registerForm = document.getElementById('register-form');
  const errorBanner = document.getElementById('register-error');
  const successBanner = document.getElementById('register-success');

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    errorBanner.classList.add('hidden');

    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const phone = document.getElementById('register-phone').value;
    const city = document.getElementById('register-city').value;
    const password = document.getElementById('register-password').value;

    const payload = {
      full_name: name,
      email: email,
      phone: phone,
      city: city,
      password: password
    };

    fetch(`${API_BASE}/customers/add/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(async res => {
      const data = await res.json();
      if (res.status === 201) {
        successBanner.classList.remove('hidden');
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
      } else {
        errorBanner.innerText = data.error || "Registration failed.";
        errorBanner.classList.remove('hidden');
      }
    })
    .catch(err => {
      console.error(err);
      errorBanner.innerText = "Error connecting to backend.";
      errorBanner.classList.remove('hidden');
    });
  });
}

// --- PROPERTIES PAGE LOGIC (LISTINGS & FILTERING) ---
let allProperties = [];
function initPropertiesPage() {
  const grid = document.getElementById('properties-list-grid');
  
  // Parse incoming URL Search Query Params (if redirected from Home search)
  const urlParams = new URLSearchParams(window.location.search);
  const qLocation = urlParams.get('location');
  const qType = urlParams.get('type');
  const qMaxPrice = urlParams.get('max_price');

  if (qLocation) document.getElementById('filter-location').value = qLocation;
  if (qType) document.getElementById('filter-type').value = qType;
  if (qMaxPrice) document.getElementById('filter-max-price').value = qMaxPrice;

  // Fetch properties
  fetch(`${API_BASE}/properties/`)
    .then(res => res.json())
    .then(data => {
      allProperties = data;
      applyClientFilters(); // Run filter routine with pre-populated values
    })
    .catch(err => {
      console.error(err);
      grid.innerHTML = `<div class="text-danger text-center" style="grid-column: 1/-1;">Error loading properties.</div>`;
    });

  // Bind buttons
  document.getElementById('filter-apply-btn').addEventListener('click', applyClientFilters);
  document.getElementById('filter-reset-btn').addEventListener('click', () => {
    document.getElementById('filter-location').value = '';
    document.getElementById('filter-type').value = '';
    document.getElementById('filter-min-price').value = '';
    document.getElementById('filter-max-price').value = '';
    document.getElementById('filter-bedrooms').value = '';
    document.getElementById('filter-status').value = '';
    applyClientFilters();
  });
}

function applyClientFilters() {
  const grid = document.getElementById('properties-list-grid');
  grid.innerHTML = '<div class="loader"></div>';

  const location = document.getElementById('filter-location').value.toLowerCase().trim();
  const type = document.getElementById('filter-type').value;
  const minPrice = parseFloat(document.getElementById('filter-min-price').value);
  const maxPrice = parseFloat(document.getElementById('filter-max-price').value);
  const bedrooms = document.getElementById('filter-bedrooms').value;
  const status = document.getElementById('filter-status').value;

  const filtered = allProperties.filter(prop => {
    // Location Filter
    if (location && !prop.location.toLowerCase().includes(location)) return false;
    // Type Filter
    if (type && prop.property_type !== type) return false;
    // Min Price Filter
    if (!isNaN(minPrice) && prop.price < minPrice) return false;
    // Max Price Filter
    if (!isNaN(maxPrice) && prop.price > maxPrice) return false;
    // Bedrooms Filter
    if (bedrooms !== '') {
      if (parseInt(bedrooms) === 4) {
        if (prop.bedrooms < 4) return false;
      } else {
        if (prop.bedrooms !== parseInt(bedrooms)) return false;
      }
    }
    // Status Filter
    if (status && prop.status !== status) return false;

    return true;
  });

  setTimeout(() => {
    grid.innerHTML = '';
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="text-secondary text-center" style="grid-column: 1/-1; padding: 3rem 0;">No properties match your filter selection.</div>`;
      return;
    }
    filtered.forEach(prop => {
      grid.appendChild(createPropertyCard(prop));
    });
  }, 300);
}

// Generate Property Card component dynamically
function createPropertyCard(prop) {
  const card = document.createElement('article');
  card.className = 'property-card';
  card.setAttribute('data-id', prop.property_id);

  // Check wishlist
  const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
  const isFav = wishlist.includes(prop.property_id);
  const favClass = isFav ? 'active' : '';

  // Get status tag class
  let tagClass = 'tag-available';
  if (prop.status === 'Sold') tagClass = 'tag-sold';
  if (prop.status === 'Rented') tagClass = 'tag-rented';

  // Check comparison check box state
  const isCompared = comparisonList.some(item => item.property_id === prop.property_id);
  const checkedAttr = isCompared ? 'checked' : '';

  card.innerHTML = `
    <div class="card-image-wrapper">
      <span class="card-tag ${tagClass}">${prop.status}</span>
      <button class="favorite-btn ${favClass}" onclick="toggleWishlist(${prop.property_id}, this, event)">
        <i class="fa-solid fa-heart"></i>
      </button>
      <img src="${prop.image_url}" alt="${prop.property_title}" class="card-image" onerror="this.src='https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'">
    </div>
    <div class="card-content">
      <h3 class="card-title">${prop.property_title}</h3>
      <div class="card-location"><i class="fa-solid fa-location-dot"></i> ${prop.location}</div>
      <div class="card-price">${formatCurrency(prop.price)}</div>
      <div class="card-features">
        <div class="feature-item"><i class="fa-solid fa-bed"></i> ${prop.bedrooms} BHK</div>
        <div class="feature-item"><i class="fa-solid fa-bath"></i> ${prop.bathrooms} Baths</div>
        <div class="feature-item"><i class="fa-solid fa-maximize"></i> ${prop.area_sqft} sqft</div>
      </div>
      
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 1rem; font-size: 0.85rem; color: var(--text-secondary);">
        <input type="checkbox" id="comp-${prop.property_id}" ${checkedAttr} onchange="toggleCompare(${JSON.stringify(prop).replace(/"/g, '&quot;')}, this)" style="cursor: pointer;">
        <label for="comp-${prop.property_id}" style="cursor: pointer;">Compare Property</label>
      </div>

      <div class="card-footer">
        <a href="property_details.html?id=${prop.property_id}" class="btn btn-primary">
          <i class="fa-solid fa-circle-info"></i> View Details
        </a>
      </div>
    </div>
  `;
  return card;
}

// Wishlist trigger function
window.toggleWishlist = function(id, btn, event) {
  event.preventDefault();
  event.stopPropagation();
  
  const customer = localStorage.getItem('loggedCustomer');
  if (!customer) {
    alert("Please login to save properties to your wishlist!");
    window.location.href = 'login.html';
    return;
  }

  let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
  const idx = wishlist.indexOf(id);
  if (idx > -1) {
    wishlist.splice(idx, 1);
    btn.classList.remove('active');
  } else {
    wishlist.push(id);
    btn.classList.add('active');
  }
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
};

// --- PROPERTY DETAILS PAGE LOGIC ---
function initPropertyDetailsPage() {
  const container = document.getElementById('property-details-container');
  const urlParams = new URLSearchParams(window.location.search);
  const id = parseInt(urlParams.get('id'));

  if (!id) {
    container.innerHTML = `<div class="text-danger text-center">No property specified. Go back to <a href="properties.html" class="text-accent">Listings</a></div>`;
    return;
  }

  // Fetch all properties to find the specific one
  fetch(`${API_BASE}/properties/`)
    .then(res => res.json())
    .then(properties => {
      const prop = properties.find(p => p.property_id === id);
      if (!prop) {
        container.innerHTML = `<div class="text-danger text-center">Property not found. Go back to <a href="properties.html" class="text-accent">Listings</a></div>`;
        return;
      }

      // Fetch Agents to match
      fetch(`${API_BASE}/agents/`)
        .then(res => res.json())
        .then(agents => {
          // Select agent based on specialization or choose first
          const matchedAgent = agents.find(a => 
            prop.property_type === 'Commercial' ? a.specialization.includes('Commercial') : a.specialization.includes('Residential')
          ) || agents[0] || { agent_name: 'Anil Kumar', phone: '9876541230', email: 'anil@realestate.com', experience: 8, specialization: 'Residential Properties' };

          renderPropertyDetail(prop, matchedAgent);
        });
    })
    .catch(err => {
      console.error(err);
      container.innerHTML = `<div class="text-danger text-center">Failed to load property details.</div>`;
    });
}

function renderPropertyDetail(prop, agent) {
  const container = document.getElementById('property-details-container');
  
  // Custom status class
  let tagClass = 'tag-available';
  if (prop.status === 'Sold') tagClass = 'tag-sold';
  if (prop.status === 'Rented') tagClass = 'tag-rented';

  // Build features bullets list based on property type
  let features = ['Modular Kitchen', 'Power Backup', '24x7 Security', 'Elevator Access', 'Car Parking'];
  if (prop.property_type === 'Villa' || prop.property_type === 'Independent House') {
    features = ['Private Garden', 'Swimming Pool', 'Modular Kitchen', 'Servant Quarters', 'Solar Power Panel', 'High-speed Wi-Fi'];
  } else if (prop.property_type === 'Commercial') {
    features = ['Centrally Air Conditioned', 'Conference Rooms', 'Cafeteria', 'Visitor Parking', 'Fiber Internet Link', 'Fire Safety Sprinklers'];
  } else if (prop.property_type === 'Plot') {
    features = ['Gated Community', 'Blacktop Roads', 'Electricity Supply Connection', 'Water Pipeline Connection', 'Clear Title Deeds'];
  }

  const featuresHTML = features.map(f => `<div class="feature-bullet">${f}</div>`).join('');

  container.innerHTML = `
    <!-- Layout Grid -->
    <div class="detail-layout">
      
      <!-- Left: Gallery & Specs -->
      <div>
        <!-- Carousel (Bonus: Gallery Carousel) -->
        <div class="carousel-container">
          <div class="carousel-slide active">
            <img src="${prop.image_url}" onerror="this.src='https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'" alt="Slide 1">
          </div>
          <div class="carousel-slide">
            <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80" alt="Slide 2">
          </div>
          <div class="carousel-slide">
            <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80" alt="Slide 3">
          </div>
          
          <button class="carousel-control carousel-prev" onclick="moveCarousel(-1)"><i class="fa-solid fa-chevron-left"></i></button>
          <button class="carousel-control carousel-next" onclick="moveCarousel(1)"><i class="fa-solid fa-chevron-right"></i></button>
          
          <div class="carousel-indicators">
            <span class="indicator active" onclick="setCarouselSlide(0)"></span>
            <span class="indicator" onclick="setCarouselSlide(1)"></span>
            <span class="indicator" onclick="setCarouselSlide(2)"></span>
          </div>
        </div>

        <!-- Detail Info Card -->
        <div class="detail-info">
          <div class="detail-header">
            <span class="badge ${tagClass}" style="margin-bottom: 0.5rem;">${prop.status}</span>
            <h1 class="detail-title">${prop.property_title}</h1>
            <div class="detail-meta">
              <span><i class="fa-solid fa-location-dot text-accent"></i> ${prop.location}</span>
              <span><i class="fa-solid fa-building text-accent"></i> ${prop.property_type}</span>
            </div>
          </div>

          <div style="font-size: 1.8rem; font-weight: 800; color: var(--accent-primary); margin-bottom: 1.5rem;">
            ${formatCurrency(prop.price)}
          </div>

          <!-- Specs row -->
          <div class="detail-specs">
            <div class="spec-box">
              <div class="label">Bedrooms</div>
              <div class="value">${prop.bedrooms} BHK</div>
            </div>
            <div class="spec-box">
              <div class="label">Bathrooms</div>
              <div class="value">${prop.bathrooms} Baths</div>
            </div>
            <div class="spec-box">
              <div class="label">Super Area</div>
              <div class="value">${prop.area_sqft} sqft</div>
            </div>
            <div class="spec-box">
              <div class="label">Unit Price</div>
              <div class="value">₹${Math.round(prop.price / prop.area_sqft).toLocaleString('en-IN')}/sqft</div>
            </div>
          </div>

          <!-- Description -->
          <div class="detail-description">
            <h3>Description</h3>
            <p style="color: var(--text-secondary); line-height: 1.7;">
              Experience the pinnacle of luxury living in this premium property. Located in the highly sought-after zone of ${prop.location}, this ${prop.property_type} boasts high-end architectural finishings, ample ventilation, excellent natural lighting, and close proximity to key transit networks. Perfectly suited for families and professionals seeking an outstanding home standard.
            </p>
          </div>

          <!-- Features -->
          <div class="detail-features" style="margin-top: 2rem; border-top: 1px solid var(--border-color); padding-top: 1.5rem;">
            <h3>Key Amenities</h3>
            <div class="features-list">
              ${featuresHTML}
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Actions Sidebar -->
      <aside class="detail-actions-sidebar">
        <!-- Agent Details Card -->
        <div class="action-card">
          <h3>Assigned Property Agent</h3>
          <div class="agent-profile">
            <div class="agent-avatar">${agent.agent_name.charAt(0)}</div>
            <div class="agent-info">
              <h4>${agent.agent_name}</h4>
              <p>${agent.specialization}</p>
              <p style="font-size: 0.8rem; color: var(--accent-primary); font-weight: 600;">${agent.experience} Years Experience</p>
            </div>
          </div>
          <div style="font-size: 0.9rem; color: var(--text-secondary); display: flex; flex-direction: column; gap: 8px; margin-bottom: 1.5rem;">
            <div><i class="fa-solid fa-phone text-accent"></i> ${agent.phone}</div>
            <div><i class="fa-solid fa-envelope text-accent"></i> ${agent.email}</div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 0.8rem;">
            <button class="btn btn-primary" onclick="openDetailsBookingModal('${prop.property_title.replace(/'/g, "\\'")}', '${agent.agent_name.replace(/'/g, "\\'")}')">
              <i class="fa-solid fa-calendar-check"></i> Schedule Visit
            </button>
            <button class="btn btn-secondary" onclick="openDetailsInquiryModal('${prop.property_title.replace(/'/g, "\\'")}')">
              <i class="fa-solid fa-envelope"></i> Send Inquiry
            </button>
          </div>
        </div>

        <!-- Google/OSM Map Visualizer card (Bonus Map Integration) -->
        <div class="action-card">
          <h3>Property Location Map</h3>
          <div class="map-container">
            <iframe 
              width="100%" 
              height="100%" 
              frameborder="0" 
              scrolling="no" 
              marginheight="0" 
              marginwidth="0" 
              src="https://maps.google.com/maps?width=100%25&amp;height=250&amp;hl=en&amp;q=${encodeURIComponent(prop.property_title + ', ' + prop.location)}&amp;t=&amp;z=13&amp;ie=UTF8&amp;iwloc=B&amp;output=embed">
            </iframe>
          </div>
        </div>
      </aside>

    </div>
  `;

  // Initialize carousel controls
  initCarousel();
}

// Carousel Controls
let activeSlideIndex = 0;
function initCarousel() {
  activeSlideIndex = 0;
}

window.moveCarousel = function(n) {
  const slides = document.querySelectorAll('.carousel-slide');
  const indicators = document.querySelectorAll('.carousel-indicators .indicator');
  if (!slides.length) return;

  slides[activeSlideIndex].classList.remove('active');
  indicators[activeSlideIndex].classList.remove('active');

  activeSlideIndex = (activeSlideIndex + n + slides.length) % slides.length;

  slides[activeSlideIndex].classList.add('active');
  indicators[activeSlideIndex].classList.add('active');
};

window.setCarouselSlide = function(index) {
  const slides = document.querySelectorAll('.carousel-slide');
  const indicators = document.querySelectorAll('.carousel-indicators .indicator');
  if (!slides.length) return;

  slides[activeSlideIndex].classList.remove('active');
  indicators[activeSlideIndex].classList.remove('active');

  activeSlideIndex = index;

  slides[activeSlideIndex].classList.add('active');
  indicators[activeSlideIndex].classList.add('active');
};

// Details page modals trigger
window.openDetailsBookingModal = function(title, agentName) {
  const customer = JSON.parse(localStorage.getItem('loggedCustomer'));
  if (!customer) {
    alert("Please login or register to book a property visit.");
    window.location.href = 'login.html';
    return;
  }
  
  document.getElementById('book-prop-title').value = title;
  document.getElementById('book-cust-name').value = customer.full_name;
  document.getElementById('book-agent-name').value = agentName;
  
  // Set default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  document.getElementById('book-date').value = tomorrow.toISOString().split('T')[0];
  document.getElementById('book-time').value = "10:00";

  const modal = document.getElementById('book-visit-modal');
  modal.classList.add('active');
  
  // Close binding
  document.getElementById('book-modal-close').onclick = () => modal.classList.remove('active');
  
  // Form submission
  document.getElementById('details-booking-form').onsubmit = (e) => {
    e.preventDefault();
    const payload = {
      customer_name: customer.full_name,
      property_title: title,
      visit_date: document.getElementById('book-date').value,
      visit_time: document.getElementById('book-time').value,
      agent_name: agentName
    };
    
    fetch(`${API_BASE}/bookings/add/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => {
      if (res.status === 201) {
        alert("Property visit booked successfully!");
        modal.classList.remove('active');
        window.location.href = 'customer_dashboard.html';
      } else {
        alert("Failed to book visit.");
      }
    })
    .catch(err => console.error(err));
  };
};

window.openDetailsInquiryModal = function(title) {
  const customer = JSON.parse(localStorage.getItem('loggedCustomer'));
  if (!customer) {
    alert("Please login or register to submit inquiries.");
    window.location.href = 'login.html';
    return;
  }

  document.getElementById('inq-prop-title').value = title;
  document.getElementById('inq-cust-name').value = customer.full_name;
  document.getElementById('inq-message').value = "";

  const modal = document.getElementById('send-inquiry-modal');
  modal.classList.add('active');

  document.getElementById('inquiry-modal-close').onclick = () => modal.classList.remove('active');

  document.getElementById('details-inquiry-form').onsubmit = (e) => {
    e.preventDefault();
    const payload = {
      customer_name: customer.full_name,
      property_title: title,
      message: document.getElementById('inq-message').value,
      inquiry_date: new Date().toISOString().split('T')[0]
    };

    fetch(`${API_BASE}/inquiries/add/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => {
      if (res.status === 201) {
        alert("Inquiry submitted successfully!");
        modal.classList.remove('active');
        window.location.href = 'customer_dashboard.html';
      } else {
        alert("Failed to submit inquiry.");
      }
    })
    .catch(err => console.error(err));
  };
};

// --- VISIT BOOKINGS PAGE ---
function initBookingsPage() {
  const customer = JSON.parse(localStorage.getItem('loggedCustomer'));
  const propSelect = document.getElementById('book-property-select');
  const agentSelect = document.getElementById('book-agent-select');
  const nameInput = document.getElementById('book-cust-name-input');
  
  if (customer) {
    nameInput.value = customer.full_name;
  }

  // Populate Properties
  fetch(`${API_BASE}/properties/`)
    .then(res => res.json())
    .then(properties => {
      properties.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.property_title;
        opt.innerText = p.property_title;
        propSelect.appendChild(opt);
      });
      
      // Auto-pre-select from query parameter
      const urlParams = new URLSearchParams(window.location.search);
      const preTitle = urlParams.get('property_title');
      if (preTitle) {
        propSelect.value = preTitle;
      }
    });

  // Populate Agents
  fetch(`${API_BASE}/agents/`)
    .then(res => res.json())
    .then(agents => {
      agents.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a.agent_name;
        opt.innerText = `${a.agent_name} (${a.specialization})`;
        agentSelect.appendChild(opt);
      });
    });

  // Booking Form Submission
  const bookingForm = document.getElementById('standalone-booking-form');
  const successAlert = document.getElementById('booking-alert-success');
  const errorAlert = document.getElementById('booking-alert-error');

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    errorAlert.classList.add('hidden');

    if (!customer) {
      errorAlert.innerText = "Please log in first before booking visits.";
      errorAlert.classList.remove('hidden');
      return;
    }

    const payload = {
      customer_name: nameInput.value,
      property_title: propSelect.value,
      visit_date: document.getElementById('book-date-input').value,
      visit_time: document.getElementById('book-time-input').value,
      agent_name: agentSelect.value
    };

    fetch(`${API_BASE}/bookings/add/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => {
      if (res.status === 201) {
        successAlert.classList.remove('hidden');
        setTimeout(() => { window.location.href = 'customer_dashboard.html'; }, 1500);
      } else {
        errorAlert.innerText = "Failed to create booking. Try again.";
        errorAlert.classList.remove('hidden');
      }
    })
    .catch(err => {
      console.error(err);
      errorAlert.innerText = "Error connecting to server.";
      errorAlert.classList.remove('hidden');
    });
  });
}

// --- PROPERTY INQUIRIES PAGE ---
function initInquiriesPage() {
  const customer = JSON.parse(localStorage.getItem('loggedCustomer'));
  const propSelect = document.getElementById('inq-property-select');
  const nameInput = document.getElementById('inq-cust-name-input');
  
  if (customer) {
    nameInput.value = customer.full_name;
  }

  // Populate properties list
  fetch(`${API_BASE}/properties/`)
    .then(res => res.json())
    .then(properties => {
      properties.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.property_title;
        opt.innerText = p.property_title;
        propSelect.appendChild(opt);
      });
      
      const urlParams = new URLSearchParams(window.location.search);
      const preTitle = urlParams.get('property_title');
      if (preTitle) {
        propSelect.value = preTitle;
      }
    });

  // Load History list
  loadInquiriesHistoryList(customer);

  // Send Inquiry handler
  const form = document.getElementById('standalone-inquiry-form');
  const successAlert = document.getElementById('inquiry-alert-success');
  const errorAlert = document.getElementById('inquiry-alert-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorAlert.classList.add('hidden');

    if (!customer) {
      errorAlert.innerText = "Please log in to submit inquiries.";
      errorAlert.classList.remove('hidden');
      return;
    }

    const payload = {
      customer_name: nameInput.value,
      property_title: propSelect.value,
      message: document.getElementById('inq-message-input').value,
      inquiry_date: new Date().toISOString().split('T')[0]
    };

    fetch(`${API_BASE}/inquiries/add/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => {
      if (res.status === 201) {
        successAlert.classList.remove('hidden');
        document.getElementById('inq-message-input').value = '';
        loadInquiriesHistoryList(customer);
        setTimeout(() => successAlert.classList.add('hidden'), 2000);
      } else {
        errorAlert.innerText = "Error sending inquiry.";
        errorAlert.classList.remove('hidden');
      }
    })
    .catch(err => {
      console.error(err);
      errorAlert.innerText = "Server connection lost.";
      errorAlert.classList.remove('hidden');
    });
  });
}

function loadInquiriesHistoryList(customer) {
  const tableBody = document.getElementById('inquiries-history-table-body');
  if (!tableBody) return;

  if (!customer) {
    tableBody.innerHTML = `<tr><td colspan="4" class="text-center text-secondary">Log in to view your inquiries.</td></tr>`;
    return;
  }

  fetch(`${API_BASE}/inquiries/`)
    .then(res => res.json())
    .then(data => {
      // Filter by customer name
      const filtered = data.filter(inq => inq.customer_name === customer.full_name);
      
      tableBody.innerHTML = '';
      if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" class="text-center text-secondary">You haven't submitted any inquiries yet.</td></tr>`;
        return;
      }

      filtered.forEach(inq => {
        let badgeClass = 'badge-warning';
        if (inq.response_status === 'Responded') badgeClass = 'badge-success';
        if (inq.response_status === 'Closed') badgeClass = 'badge-danger';

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${inq.property_title}</strong></td>
          <td>${inq.inquiry_date}</td>
          <td style="max-width: 250px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${inq.message}</td>
          <td><span class="badge ${badgeClass}">${inq.response_status}</span></td>
        `;
        tableBody.appendChild(tr);
      });
    });
}

// --- CUSTOMER DASHBOARD PAGE LOGIC ---
function initCustomerDashboardPage() {
  const customer = JSON.parse(localStorage.getItem('loggedCustomer'));
  
  if (!customer) {
    window.location.href = 'login.html';
    return;
  }

  document.getElementById('dash-customer-name').innerText = customer.full_name;

  // Bind Logout
  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('loggedCustomer');
    localStorage.removeItem('isAdmin');
    window.location.href = 'index.html';
  });

  // Fetch properties and bookings/inquiries to populate page
  Promise.all([
    fetch(`${API_BASE}/properties/`).then(res => res.json()),
    fetch(`${API_BASE}/bookings/`).then(res => res.json()),
    fetch(`${API_BASE}/inquiries/`).then(res => res.json())
  ])
  .then(([properties, bookings, inquiries]) => {
    // 1. Render stats counts
    const wishlistIds = JSON.parse(localStorage.getItem('wishlist')) || [];
    document.getElementById('stat-saved-count').innerText = wishlistIds.length;
    
    const myBookings = bookings.filter(b => b.customer_name === customer.full_name);
    document.getElementById('stat-bookings-count').innerText = myBookings.length;

    const myInquiries = inquiries.filter(i => i.customer_name === customer.full_name);
    document.getElementById('stat-inquiries-count').innerText = myInquiries.length;

    // 2. Render wishlist grid
    const wishlistGrid = document.getElementById('dashboard-saved-properties-grid');
    wishlistGrid.innerHTML = '';
    const wishlistProps = properties.filter(p => wishlistIds.includes(p.property_id));
    if (wishlistProps.length === 0) {
      wishlistGrid.innerHTML = `<div class="text-secondary" style="grid-column: 1/-1;">Your wishlist is empty. Browse <a href="properties.html" class="text-accent">Properties</a> to save some!</div>`;
    } else {
      wishlistProps.forEach(p => {
        wishlistGrid.appendChild(createPropertyCard(p));
      });
    }

    // 3. Render Bookings Table
    const bookingsBody = document.getElementById('dashboard-bookings-table-body');
    bookingsBody.innerHTML = '';
    if (myBookings.length === 0) {
      bookingsBody.innerHTML = `<tr><td colspan="7" class="text-center text-secondary">No visit bookings found.</td></tr>`;
    } else {
      myBookings.forEach(b => {
        let badgeClass = 'badge-info';
        if (b.booking_status === 'Completed') badgeClass = 'badge-success';
        if (b.booking_status === 'Cancelled') badgeClass = 'badge-danger';

        const tr = document.createElement('tr');
        const showCancel = b.booking_status === 'Scheduled';
        const cancelBtn = showCancel ? `<button class="btn btn-danger" style="padding: 0.2rem 0.6rem; font-size: 0.75rem;" onclick="cancelBooking(${b.booking_id})">Cancel</button>` : '-';
        
        tr.innerHTML = `
          <td>#${b.booking_id}</td>
          <td><strong>${b.property_title}</strong></td>
          <td>${b.visit_date}</td>
          <td>${b.visit_time}</td>
          <td>${b.agent_name}</td>
          <td><span class="badge ${badgeClass}">${b.booking_status}</span></td>
          <td>${cancelBtn}</td>
        `;
        bookingsBody.appendChild(tr);
      });
    }

    // 4. Render Inquiries Table
    const inquiriesBody = document.getElementById('dashboard-inquiries-table-body');
    inquiriesBody.innerHTML = '';
    if (myInquiries.length === 0) {
      inquiriesBody.innerHTML = `<tr><td colspan="5" class="text-center text-secondary">No inquiries sent yet.</td></tr>`;
    } else {
      myInquiries.forEach(inq => {
        let badgeClass = 'badge-warning';
        if (inq.response_status === 'Responded') badgeClass = 'badge-success';
        if (inq.response_status === 'Closed') badgeClass = 'badge-danger';

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>#${inq.inquiry_id}</td>
          <td><strong>${inq.property_title}</strong></td>
          <td style="max-width: 300px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${inq.message}</td>
          <td>${inq.inquiry_date}</td>
          <td><span class="badge ${badgeClass}">${inq.response_status}</span></td>
        `;
        inquiriesBody.appendChild(tr);
      });
    }

    // 5. Render Purchased / Rented Properties
    // Check if the property status is Sold or Rented and there's a Completed booking or responded inquiry.
    const purchasedGrid = document.getElementById('dashboard-purchased-properties-grid');
    purchasedGrid.innerHTML = '';
    
    // Properties that are Sold or Rented and matching the user's completed bookings/inquiries
    const relevantPropertyTitles = [
      ...myBookings.filter(b => b.booking_status === 'Completed').map(b => b.property_title),
      ...myInquiries.filter(i => i.response_status === 'Closed').map(i => i.property_title)
    ];

    const finalProperties = properties.filter(p => 
      (p.status === 'Sold' || p.status === 'Rented') && relevantPropertyTitles.includes(p.property_title)
    );

    if (finalProperties.length === 0) {
      purchasedGrid.innerHTML = `<div class="text-secondary" style="grid-column: 1/-1;">No purchased or rented assets matching completed bookings.</div>`;
    } else {
      finalProperties.forEach(p => {
        purchasedGrid.appendChild(createPropertyCard(p));
      });
    }
  });
}

// Cancel Booking helper
window.cancelBooking = function(id) {
  if (!confirm("Are you sure you want to cancel this visit booking?")) return;

  // Retrieve current booking to edit status
  fetch(`${API_BASE}/bookings/`)
    .then(res => res.json())
    .then(bookings => {
      const b = bookings.find(x => x.booking_id === id);
      if (b) {
        b.booking_status = 'Cancelled';
        
        fetch(`${API_BASE}/bookings/update/${id}/`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(b)
        })
        .then(res => {
          if (res.status === 200) {
            alert("Booking cancelled.");
            initCustomerDashboardPage();
          } else {
            alert("Failed to cancel booking.");
          }
        });
      }
    });
};

// --- PROPERTY COMPARISON TOOL (BONUS FEATURE) ---
window.toggleCompare = function(prop, checkbox) {
  if (checkbox.checked) {
    if (comparisonList.length >= 3) {
      alert("You can compare up to 3 properties at a time.");
      checkbox.checked = false;
      return;
    }
    comparisonList.push(prop);
  } else {
    comparisonList = comparisonList.filter(item => item.property_id !== prop.property_id);
  }
  localStorage.setItem('comparisonList', JSON.stringify(comparisonList));
  renderComparisonDrawer();
};

function renderComparisonDrawer() {
  const drawer = document.getElementById('comparison-drawer');
  const itemsContainer = document.getElementById('comparison-drawer-items');
  if (!drawer) return;

  if (comparisonList.length === 0) {
    drawer.classList.remove('active');
    return;
  }

  drawer.classList.add('active');
  itemsContainer.innerHTML = '';
  comparisonList.forEach(prop => {
    const thumb = document.createElement('div');
    thumb.className = 'comparison-item-thumb';
    thumb.innerHTML = `
      <span>${prop.property_title}</span>
      <span class="comparison-item-remove" onclick="removeCompareItem(${prop.property_id})">&times;</span>
    `;
    itemsContainer.appendChild(thumb);
  });

  // Bind Clear & Compare buttons
  document.getElementById('comparison-clear-btn').onclick = () => {
    comparisonList = [];
    localStorage.removeItem('comparisonList');
    
    // Uncheck all boxes
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    
    renderComparisonDrawer();
  };

  document.getElementById('comparison-compare-btn').onclick = () => {
    openComparisonModal();
  };
}

window.removeCompareItem = function(id) {
  comparisonList = comparisonList.filter(item => item.property_id !== id);
  localStorage.setItem('comparisonList', JSON.stringify(comparisonList));
  
  // Uncheck matching checkbox if on page
  const cb = document.getElementById(`comp-${id}`);
  if (cb) cb.checked = false;

  renderComparisonDrawer();
};

function openComparisonModal() {
  const modal = document.getElementById('comparison-modal');
  const modalBody = document.getElementById('comparison-modal-body');
  if (!modal) return;

  if (comparisonList.length < 2) {
    alert("Please select at least 2 properties to compare.");
    return;
  }

  modal.classList.add('active');
  document.getElementById('comparison-modal-close').onclick = () => modal.classList.remove('active');

  // Draw table comparison columns
  let colsHeader = '<th>Attributes</th>';
  let titleRow = '<td>Title</td>';
  let typeRow = '<td>Type</td>';
  let priceRow = '<td>Price</td>';
  let locRow = '<td>Location</td>';
  let bedsRow = '<td>Bedrooms</td>';
  let bathsRow = '<td>Bathrooms</td>';
  let areaRow = '<td>Super Area</td>';
  let statusRow = '<td>Status</td>';

  comparisonList.forEach(p => {
    colsHeader += `<th>${p.property_title}</th>`;
    titleRow += `<td><strong>${p.property_title}</strong></td>`;
    typeRow += `<td>${p.property_type}</td>`;
    priceRow += `<td class="text-accent" style="font-weight:700;">${formatCurrency(p.price)}</td>`;
    locRow += `<td>${p.location}</td>`;
    bedsRow += `<td>${p.bedrooms} BHK</td>`;
    bathsRow += `<td>${p.bathrooms} Baths</td>`;
    areaRow += `<td>${p.area_sqft} sqft</td>`;
    statusRow += `<td><span class="badge ${p.status === 'Available' ? 'badge-success' : 'badge-danger'}">${p.status}</span></td>`;
  });

  modalBody.innerHTML = `
    <div class="comparison-table-wrapper">
      <table class="comparison-table">
        <thead>
          <tr>${colsHeader}</tr>
        </thead>
        <tbody>
          <tr>${titleRow}</tr>
          <tr>${typeRow}</tr>
          <tr>${priceRow}</tr>
          <tr>${locRow}</tr>
          <tr>${bedsRow}</tr>
          <tr>${bathsRow}</tr>
          <tr>${areaRow}</tr>
          <tr>${statusRow}</tr>
        </tbody>
      </table>
    </div>
  `;
}

// --- ADMIN DASHBOARD PAGE LOGIC ---
let dropdownCustomers = [];
let dropdownProperties = [];
let dropdownAgents = [];

function initAdminDashboardPage() {
  const isAdmin = localStorage.getItem('isAdmin') === 'true';
  if (!isAdmin) {
    alert("Admin privileges required.");
    window.location.href = 'login.html';
    return;
  }

  // Handle Logout
  document.getElementById('admin-logout-btn').addEventListener('click', () => {
    localStorage.removeItem('loggedCustomer');
    localStorage.removeItem('isAdmin');
    window.location.href = 'index.html';
  });

  // Handle Side Tabs Switching
  const tabs = document.querySelectorAll('.admin-nav-item');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Hide all panels
      const contents = document.querySelectorAll('.admin-tab-content');
      contents.forEach(c => c.style.display = 'none');

      const targetTab = tab.getAttribute('data-tab');
      document.getElementById(`tab-${targetTab}`).style.display = 'block';
      loadAdminTableData(targetTab);
    });
  });

  // Load initial tab data
  loadAdminTableData('properties');

  // Submit bindings for CRUD forms
  setupAdminFormSubmissions();
}

function loadAdminTableData(tableType) {
  if (tableType === 'properties') {
    fetch(`${API_BASE}/properties/`)
      .then(res => res.json())
      .then(data => {
        dropdownProperties = data;
        const body = document.getElementById('admin-properties-table-body');
        body.innerHTML = '';
        data.forEach(p => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${p.property_id}</td>
            <td><strong>${p.property_title}</strong></td>
            <td>${p.property_type}</td>
            <td>${p.location}</td>
            <td>₹${p.price.toLocaleString('en-IN')}</td>
            <td>${p.bedrooms} BHK / ${p.bathrooms} Baths</td>
            <td>${p.area_sqft} sqft</td>
            <td><span class="badge ${p.status === 'Available' ? 'badge-success' : 'badge-danger'}">${p.status}</span></td>
            <td>
              <button class="btn btn-outline" style="padding:0.25rem 0.5rem; font-size:0.8rem; margin-right:4px;" onclick="editProperty(${p.property_id})"><i class="fa-solid fa-edit"></i></button>
              <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteRecord('properties', ${p.property_id})"><i class="fa-solid fa-trash"></i></button>
            </td>
          `;
          body.appendChild(tr);
        });
      });
  } else if (tableType === 'agents') {
    fetch(`${API_BASE}/agents/`)
      .then(res => res.json())
      .then(data => {
        dropdownAgents = data;
        const body = document.getElementById('admin-agents-table-body');
        body.innerHTML = '';
        data.forEach(a => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${a.agent_id}</td>
            <td><strong>${a.agent_name}</strong></td>
            <td>${a.phone}</td>
            <td>${a.email}</td>
            <td>${a.experience} Yrs</td>
            <td>${a.specialization}</td>
            <td>
              <button class="btn btn-outline" style="padding:0.25rem 0.5rem; font-size:0.8rem; margin-right:4px;" onclick="editAgent(${a.agent_id})"><i class="fa-solid fa-edit"></i></button>
              <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteRecord('agents', ${a.agent_id})"><i class="fa-solid fa-trash"></i></button>
            </td>
          `;
          body.appendChild(tr);
        });
      });
  } else if (tableType === 'bookings') {
    fetch(`${API_BASE}/bookings/`)
      .then(res => res.json())
      .then(data => {
        const body = document.getElementById('admin-bookings-table-body');
        body.innerHTML = '';
        data.forEach(b => {
          let badge = 'badge-info';
          if (b.booking_status === 'Completed') badge = 'badge-success';
          if (b.booking_status === 'Cancelled') badge = 'badge-danger';

          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${b.booking_id}</td>
            <td>${b.customer_name}</td>
            <td><strong>${b.property_title}</strong></td>
            <td>${b.visit_date}</td>
            <td>${b.visit_time}</td>
            <td>${b.agent_name}</td>
            <td><span class="badge ${badge}">${b.booking_status}</span></td>
            <td>
              <button class="btn btn-outline" style="padding:0.25rem 0.5rem; font-size:0.8rem; margin-right:4px;" onclick="editBooking(${b.booking_id})"><i class="fa-solid fa-edit"></i></button>
              <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteRecord('bookings', ${b.booking_id})"><i class="fa-solid fa-trash"></i></button>
            </td>
          `;
          body.appendChild(tr);
        });
      });
  } else if (tableType === 'inquiries') {
    fetch(`${API_BASE}/inquiries/`)
      .then(res => res.json())
      .then(data => {
        const body = document.getElementById('admin-inquiries-table-body');
        body.innerHTML = '';
        data.forEach(i => {
          let badge = 'badge-warning';
          if (i.response_status === 'Responded') badge = 'badge-success';
          if (i.response_status === 'Closed') badge = 'badge-danger';

          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${i.inquiry_id}</td>
            <td>${i.customer_name}</td>
            <td><strong>${i.property_title}</strong></td>
            <td style="max-width:200px; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">${i.message}</td>
            <td>${i.inquiry_date}</td>
            <td><span class="badge ${badge}">${i.response_status}</span></td>
            <td>
              <button class="btn btn-outline" style="padding:0.25rem 0.5rem; font-size:0.8rem; margin-right:4px;" onclick="editInquiry(${i.inquiry_id})"><i class="fa-solid fa-edit"></i></button>
              <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteRecord('inquiries', ${i.inquiry_id})"><i class="fa-solid fa-trash"></i></button>
            </td>
          `;
          body.appendChild(tr);
        });
      });
  } else if (tableType === 'customers') {
    fetch(`${API_BASE}/customers/`)
      .then(res => res.json())
      .then(data => {
        dropdownCustomers = data;
        const body = document.getElementById('admin-customers-table-body');
        body.innerHTML = '';
        data.forEach(c => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${c.customer_id}</td>
            <td><strong>${c.full_name}</strong></td>
            <td>${c.email}</td>
            <td>${c.phone}</td>
            <td>${c.city}</td>
            <td><code>${c.password}</code></td>
            <td>
              <button class="btn btn-outline" style="padding:0.25rem 0.5rem; font-size:0.8rem; margin-right:4px;" onclick="editCustomer(${c.customer_id})"><i class="fa-solid fa-edit"></i></button>
              <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteRecord('customers', ${c.customer_id})"><i class="fa-solid fa-trash"></i></button>
            </td>
          `;
          body.appendChild(tr);
        });
      });
  }
}

// Modal open/close helpers
window.openAddModal = function(type) {
  // Clear forms
  document.getElementById(`form-${type}`).reset();
  document.getElementById(`form-${type}-id-hidden`).value = "";
  document.getElementById(`form-${type}-id`).disabled = false;
  document.getElementById(`modal-${type}-title`).innerText = `Add New ${type.charAt(0).toUpperCase() + type.slice(1)}`;

  // For relational inputs, pre-populate options
  if (type === 'booking' || type === 'inquiry') {
    populateDashboardDropdowns(type);
  }

  document.getElementById(`modal-${type}`).classList.add('active');
};

window.closeModal = function(type) {
  document.getElementById(`modal-${type}`).classList.remove('active');
};

// Populate selection inputs inside Booking & Inquiry modals
function populateDashboardDropdowns(type, selectedCust = '', selectedProp = '', selectedAgent = '') {
  const custSelect = document.getElementById(`form-${type}-customer`);
  const propSelect = document.getElementById(`form-${type}-property`);
  const agentSelect = document.getElementById(`form-${type}-agent`);

  if (custSelect) {
    custSelect.innerHTML = '<option value="">-- Select Customer --</option>';
    dropdownCustomers.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.full_name;
      opt.innerText = c.full_name;
      if (c.full_name === selectedCust) opt.selected = true;
      custSelect.appendChild(opt);
    });
  }

  if (propSelect) {
    propSelect.innerHTML = '<option value="">-- Select Property --</option>';
    dropdownProperties.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.property_title;
      opt.innerText = p.property_title;
      if (p.property_title === selectedProp) opt.selected = true;
      propSelect.appendChild(opt);
    });
  }

  if (agentSelect) {
    agentSelect.innerHTML = '<option value="">-- Select Agent --</option>';
    dropdownAgents.forEach(a => {
      const opt = document.createElement('option');
      opt.value = a.agent_name;
      opt.innerText = a.agent_name;
      if (a.agent_name === selectedAgent) opt.selected = true;
      agentSelect.appendChild(opt);
    });
  }
}

// Delete CRUD record
window.deleteRecord = function(table, id) {
  if (!confirm(`Are you sure you want to delete ${table} record #${id}?`)) return;

  fetch(`${API_BASE}/${table}/delete/${id}/`, {
    method: 'DELETE'
  })
  .then(async res => {
    const data = await res.json();
    if (res.status === 200) {
      alert("Record deleted successfully!");
      // Reload current tab
      const activeTab = document.querySelector('.admin-nav-item.active').getAttribute('data-tab');
      loadAdminTableData(activeTab);
    } else {
      alert("Error: " + data.error);
    }
  })
  .catch(err => console.error(err));
};

// Edit Record Details fetch & modal opening
window.editProperty = function(id) {
  const p = dropdownProperties.find(x => x.property_id === id);
  if (!p) return;

  document.getElementById('form-property-id-hidden').value = p.property_id;
  document.getElementById('form-property-id').value = p.property_id;
  document.getElementById('form-property-id').disabled = true; // cannot change PK
  document.getElementById('form-property-title').value = p.property_title;
  document.getElementById('form-property-type').value = p.property_type;
  document.getElementById('form-property-location').value = p.location;
  document.getElementById('form-property-price').value = p.price;
  document.getElementById('form-property-beds').value = p.bedrooms;
  document.getElementById('form-property-baths').value = p.bathrooms;
  document.getElementById('form-property-area').value = p.area_sqft;
  document.getElementById('form-property-status').value = p.status;
  document.getElementById('form-property-image').value = p.image_url;

  document.getElementById('modal-property-title').innerText = "Edit Property Details";
  document.getElementById('modal-property').classList.add('active');
};

window.editAgent = function(id) {
  const a = dropdownAgents.find(x => x.agent_id === id);
  if (!a) return;

  document.getElementById('form-agent-id-hidden').value = a.agent_id;
  document.getElementById('form-agent-id').value = a.agent_id;
  document.getElementById('form-agent-id').disabled = true;
  document.getElementById('form-agent-name').value = a.agent_name;
  document.getElementById('form-agent-phone').value = a.phone;
  document.getElementById('form-agent-email').value = a.email;
  document.getElementById('form-agent-exp').value = a.experience;
  document.getElementById('form-agent-spec').value = a.specialization;

  document.getElementById('modal-agent-title').innerText = "Edit Agent Details";
  document.getElementById('modal-agent').classList.add('active');
};

window.editBooking = function(id) {
  fetch(`${API_BASE}/bookings/`)
    .then(res => res.json())
    .then(bookings => {
      const b = bookings.find(x => x.booking_id === id);
      if (!b) return;

      document.getElementById('form-booking-id-hidden').value = b.booking_id;
      document.getElementById('form-booking-id').value = b.booking_id;
      document.getElementById('form-booking-id').disabled = true;
      document.getElementById('form-booking-date').value = b.visit_date;
      document.getElementById('form-booking-time').value = b.visit_time;
      document.getElementById('form-booking-status').value = b.booking_status;

      // Populate dropdowns and select correct values
      populateDashboardDropdowns('booking', b.customer_name, b.property_title, b.agent_name);

      document.getElementById('modal-booking-title').innerText = "Edit Booking Status";
      document.getElementById('modal-booking').classList.add('active');
    });
};

window.editInquiry = function(id) {
  fetch(`${API_BASE}/inquiries/`)
    .then(res => res.json())
    .then(inquiries => {
      const inq = inquiries.find(x => x.inquiry_id === id);
      if (!inq) return;

      document.getElementById('form-inquiry-id-hidden').value = inq.inquiry_id;
      document.getElementById('form-inquiry-id').value = inq.inquiry_id;
      document.getElementById('form-inquiry-id').disabled = true;
      document.getElementById('form-inquiry-message').value = inq.message;
      document.getElementById('form-inquiry-date').value = inq.inquiry_date;
      document.getElementById('form-inquiry-status').value = inq.response_status;

      populateDashboardDropdowns('inquiry', inq.customer_name, inq.property_title);

      document.getElementById('modal-inquiry-title').innerText = "Edit Inquiry response";
      document.getElementById('modal-inquiry').classList.add('active');
    });
};

window.editCustomer = function(id) {
  const c = dropdownCustomers.find(x => x.customer_id === id);
  if (!c) return;

  document.getElementById('form-customer-id-hidden').value = c.customer_id;
  document.getElementById('form-customer-id').value = c.customer_id;
  document.getElementById('form-customer-id').disabled = true;
  document.getElementById('form-customer-name').value = c.full_name;
  document.getElementById('form-customer-email').value = c.email;
  document.getElementById('form-customer-phone').value = c.phone;
  document.getElementById('form-customer-city').value = c.city;
  document.getElementById('form-customer-password').value = c.password;

  document.getElementById('modal-customer-title').innerText = "Edit Customer Details";
  document.getElementById('modal-customer').classList.add('active');
};

// CRUD Forms handler routing to POST/PUT APIs
function setupAdminFormSubmissions() {
  
  // Properties Form
  document.getElementById('form-property').addEventListener('submit', (e) => {
    e.preventDefault();
    const hiddenId = document.getElementById('form-property-id-hidden').value;
    const isEdit = hiddenId !== "";
    
    const payload = {
      property_title: document.getElementById('form-property-title').value,
      property_type: document.getElementById('form-property-type').value,
      location: document.getElementById('form-property-location').value,
      price: parseInt(document.getElementById('form-property-price').value),
      bedrooms: parseInt(document.getElementById('form-property-beds').value),
      bathrooms: parseInt(document.getElementById('form-property-baths').value),
      area_sqft: parseInt(document.getElementById('form-property-area').value),
      status: document.getElementById('form-property-status').value,
      image_url: document.getElementById('form-property-image').value
    };

    const inputId = document.getElementById('form-property-id').value;
    if (!isEdit && inputId) {
      payload.property_id = parseInt(inputId);
    }

    const endpoint = isEdit ? `properties/update/${hiddenId}/` : 'properties/add/';
    const method = isEdit ? 'PUT' : 'POST';

    sendAdminPayload(endpoint, method, payload, 'property');
  });

  // Agents Form
  document.getElementById('form-agent').addEventListener('submit', (e) => {
    e.preventDefault();
    const hiddenId = document.getElementById('form-agent-id-hidden').value;
    const isEdit = hiddenId !== "";

    const payload = {
      agent_name: document.getElementById('form-agent-name').value,
      phone: document.getElementById('form-agent-phone').value,
      email: document.getElementById('form-agent-email').value,
      experience: parseInt(document.getElementById('form-agent-exp').value),
      specialization: document.getElementById('form-agent-spec').value
    };

    const inputId = document.getElementById('form-agent-id').value;
    if (!isEdit && inputId) {
      payload.agent_id = parseInt(inputId);
    }

    const endpoint = isEdit ? `agents/update/${hiddenId}/` : 'agents/add/';
    const method = isEdit ? 'PUT' : 'POST';

    sendAdminPayload(endpoint, method, payload, 'agent');
  });

  // Bookings Form
  document.getElementById('form-booking').addEventListener('submit', (e) => {
    e.preventDefault();
    const hiddenId = document.getElementById('form-booking-id-hidden').value;
    const isEdit = hiddenId !== "";

    const payload = {
      customer_name: document.getElementById('form-booking-customer').value,
      property_title: document.getElementById('form-booking-property').value,
      visit_date: document.getElementById('form-booking-date').value,
      visit_time: document.getElementById('form-booking-time').value,
      agent_name: document.getElementById('form-booking-agent').value,
      booking_status: document.getElementById('form-booking-status').value
    };

    const inputId = document.getElementById('form-booking-id').value;
    if (!isEdit && inputId) {
      payload.booking_id = parseInt(inputId);
    }

    const endpoint = isEdit ? `bookings/update/${hiddenId}/` : 'bookings/add/';
    const method = isEdit ? 'PUT' : 'POST';

    sendAdminPayload(endpoint, method, payload, 'booking');
  });

  // Inquiries Form
  document.getElementById('form-inquiry').addEventListener('submit', (e) => {
    e.preventDefault();
    const hiddenId = document.getElementById('form-inquiry-id-hidden').value;
    const isEdit = hiddenId !== "";

    const payload = {
      customer_name: document.getElementById('form-inquiry-customer').value,
      property_title: document.getElementById('form-inquiry-property').value,
      message: document.getElementById('form-inquiry-message').value,
      inquiry_date: document.getElementById('form-inquiry-date').value,
      response_status: document.getElementById('form-inquiry-status').value
    };

    const inputId = document.getElementById('form-inquiry-id').value;
    if (!isEdit && inputId) {
      payload.inquiry_id = parseInt(inputId);
    }

    const endpoint = isEdit ? `inquiries/update/${hiddenId}/` : 'inquiries/add/';
    const method = isEdit ? 'PUT' : 'POST';

    sendAdminPayload(endpoint, method, payload, 'inquiry');
  });

  // Customers Form
  document.getElementById('form-customer').addEventListener('submit', (e) => {
    e.preventDefault();
    const hiddenId = document.getElementById('form-customer-id-hidden').value;
    const isEdit = hiddenId !== "";

    const payload = {
      full_name: document.getElementById('form-customer-name').value,
      email: document.getElementById('form-customer-email').value,
      phone: document.getElementById('form-customer-phone').value,
      city: document.getElementById('form-customer-city').value,
      password: document.getElementById('form-customer-password').value
    };

    const inputId = document.getElementById('form-customer-id').value;
    if (!isEdit && inputId) {
      payload.customer_id = parseInt(inputId);
    }

    const endpoint = isEdit ? `customers/update/${hiddenId}/` : 'customers/add/';
    const method = isEdit ? 'PUT' : 'POST';

    sendAdminPayload(endpoint, method, payload, 'customer');
  });
}

function sendAdminPayload(endpoint, method, payload, type) {
  fetch(`${API_BASE}/${endpoint}`, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  .then(async res => {
    const data = await res.json();
    if (res.status === 200 || res.status === 201) {
      alert("Saved successfully!");
      closeModal(type);
      
      // Reload active tab
      const activeTab = document.querySelector('.admin-nav-item.active').getAttribute('data-tab');
      loadAdminTableData(activeTab);
    } else {
      alert("Error: " + (data.error || "Request failed"));
    }
  })
  .catch(err => {
    console.error(err);
    alert("Connection lost to server.");
  });
}
