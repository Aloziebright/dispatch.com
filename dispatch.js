// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('datetime').textContent = now.toLocaleDateString('en-US', options);
}

// Update every second
setInterval(updateDateTime, 1000);
updateDateTime();

// Get user location
function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                // Update coordinates
                document.getElementById('coordinates').textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
                
                // Reverse geocoding to get address (using OpenStreetMap Nominatim API)
                fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
                    .then(response => response.json())
                    .then(data => {
                        const address = data.display_name || 'Address not found';
                        document.getElementById('address').textContent = address;
                    })
                    .catch(error => {
                        console.error('Error fetching address:', error);
                        document.getElementById('address').textContent = 'Unable to fetch address';
                    });
                
                // Initialize map with user location
                initMap(lat, lng);
            },
            error => {
                console.error('Error getting location:', error);
                document.getElementById('coordinates').textContent = 'Location access denied';
                document.getElementById('address').textContent = 'Enable location services to see address';
                
                // Initialize map with default location (New York)
                initMap(40.7128, -74.0060);
            }
        );
    } else {
        document.getElementById('coordinates').textContent = 'Geolocation not supported';
        document.getElementById('address').textContent = 'Geolocation not supported';
        
        // Initialize map with default location (New York)
        initMap(40.7128, -74.0060);
    }
}

// Initialize map
function initMap(lat, lng) {
    // Create map
    const map = L.map('map').setView([lat, lng], 13);
    
    // Add tile layer (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Add user location marker
    const userMarker = L.marker([lat, lng]).addTo(map)
        .bindPopup('Your Location')
        .openPopup();
    
    // Add some random rider markers (simulated data)
    const riders = [
        { name: 'John D.', lat: lat + 0.005, lng: lng + 0.005, status: 'available', rating: 4.8 },
        { name: 'Sarah M.', lat: lat + 0.003, lng: lng - 0.007, status: 'available', rating: 4.9 },
        { name: 'Mike T.', lat: lat - 0.004, lng: lng + 0.002, status: 'busy', rating: 4.7 },
        { name: 'Lisa K.', lat: lat - 0.006, lng: lng - 0.003, status: 'available', rating: 4.6 }
    ];
    
    // Add rider markers to map
    riders.forEach(rider => {
        const riderIcon = L.divIcon({
            html: `<div style="background-color: ${rider.status === 'available' ? '#06d6a0' : '#ef476f'}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.3);"></div>`,
            className: 'rider-marker',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });
        
        L.marker([rider.lat, rider.lng], { icon: riderIcon })
            .addTo(map)
            .bindPopup(`${rider.name} (${rider.status === 'available' ? 'Available' : 'Busy'})`);
    });
    
    // Initialize tracking map
    const trackingMap = L.map('map-tracking').setView([lat, lng], 13);
    
    // Add tile layer to tracking map
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(trackingMap);
    
    // Add route simulation (dummy data for demo)
    const routePoints = [
        [lat, lng],
        [lat + 0.002, lng + 0.001],
        [lat + 0.004, lng + 0.003],
        [lat + 0.006, lng + 0.005],
        [lat + 0.008, lng + 0.007]
    ];
    
    // Add route to tracking map
    L.polyline(routePoints, { color: '#3a86ff', weight: 5 }).addTo(trackingMap);
    
    // Add start and end markers
    L.marker(routePoints[0]).addTo(trackingMap)
        .bindPopup('Pickup Location');
        
    L.marker(routePoints[routePoints.length - 1]).addTo(trackingMap)
        .bindPopup('Destination');
        
    // Add moving rider marker (simulation)
    const riderIcon = L.divIcon({
        html: '<div style="background-color: #3a86ff; width: 25px; height: 25px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px;"><i class="fas fa-motorcycle"></i></div>',
        className: 'moving-rider',
        iconSize: [25, 25],
        iconAnchor: [12, 12]
    });
    
    const riderMarker = L.marker(routePoints[2], { icon: riderIcon }).addTo(trackingMap)
        .bindPopup('Rider - John D.');
    
    // Simulate rider movement
    let currentPoint = 2;
    const moveRider = () => {
        if (currentPoint < routePoints.length - 1) {
            currentPoint++;
            riderMarker.setLatLng(routePoints[currentPoint]);
            
            // Update tracking steps if rider is near destination
            if (currentPoint >= routePoints.length - 2) {
                document.querySelectorAll('.tracking-step')[3].classList.add('step-active');
            }
            
            setTimeout(moveRider, 3000);
        } else {
            // Delivery completed
            document.querySelectorAll('.tracking-step')[4].classList.add('step-completed');
            document.querySelectorAll('.tracking-step')[3].classList.remove('step-active');
            document.querySelectorAll('.tracking-step')[3].classList.add('step-completed');
        }
    };
    
    // Start rider movement after a delay
    setTimeout(moveRider, 2000);
    
    // Populate riders list
    const ridersList = document.getElementById('riders-list');
    ridersList.innerHTML = '';
    
    riders.forEach(rider => {
        const riderCard = document.createElement('div');
        riderCard.className = 'rider-card';
        
        riderCard.innerHTML = `
            <div class="rider-avatar">${rider.name.split(' ').map(n => n[0]).join('')}</div>
            <div class="rider-info">
                <div class="rider-name">${rider.name}</div>
                <div class="rider-details">
                    <span class="rider-rating"><i class="fas fa-star"></i> ${rider.rating}</span>
                    <span><i class="fas fa-clock"></i> 5 min away</span>
                </div>
            </div>
            <div class="rider-status ${rider.status === 'available' ? 'status-available' : 'status-busy'}">
                ${rider.status === 'available' ? 'Available' : 'Busy'}
            </div>
        `;
        
        ridersList.appendChild(riderCard);
    });
}

// Copy to clipboard functionality
document.querySelectorAll('.copy-btn').forEach(button => {
    button.addEventListener('click', function() {
        const targetId = this.getAttribute('data-target');
        const textToCopy = document.getElementById(targetId).textContent;
        
        navigator.clipboard.writeText(textToCopy).then(() => {
            // Show notification
            const notification = document.getElementById('notification');
            notification.textContent = `${targetId.charAt(0).toUpperCase() + targetId.slice(1)} copied to clipboard!`;
            notification.classList.add('show');
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        });
    });
});

// Form submission
document.getElementById('delivery-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // In a real app, this would send the request to a backend
    // For demo, we'll just show a confirmation
    alert('Delivery request submitted! We are finding the best rider for you.');
});

// Initialize the app
getUserLocation();