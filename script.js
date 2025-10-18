let map, marker;
const searchBox = document.getElementById('searchBox');
const searchBtn = document.getElementById('searchBtn');
const suggestions = document.getElementById('suggestions');
const details = document.getElementById('destination-details');
const gallery = document.getElementById('image-gallery');

// City list for autosuggest (add more if you like)
const cityList = [
    "Mumbai", "Delhi", "Bhopal", "Kolkata", "Pune", "Chennai", "Jaipur", "Lucknow", "Hyderabad", "Bangalore",
    "Agra", "Ahmedabad", "Patna", "Indore", "Nagpur", "Meerut", "Varanasi", "Goa"
];

// Major city coordinates
const cityCoords = {
    "Mumbai": [19.0760, 72.8777],
    "Delhi": [28.6139, 77.2090],
    "Bhopal": [23.2599, 77.4126],
    "Kolkata": [22.5726, 88.3639],
    "Pune": [18.5204, 73.8567],
    "Chennai": [13.0827, 80.2707],
    "Jaipur": [26.9124, 75.7873],
    "Lucknow": [26.8467, 80.9462],
    "Hyderabad": [17.3850, 78.4867],
    "Bangalore": [12.9716, 77.5946],
    "Agra": [27.1767, 78.0081],
    "Ahmedabad": [23.0225, 72.5714],
    "Patna": [25.5941, 85.1376],
    "Indore": [22.7196, 75.8577],
    "Nagpur": [21.1458, 79.0882],
    "Meerut": [28.9845, 77.7064],
    "Varanasi": [25.3176, 82.9739],
    "Goa": [15.2993, 74.1240]
};

// Working free public Pexels images (always load)
const galleryImages = [
  "https://images.pexels.com/photos/461940/pexels-photo-461940.jpeg",
  "https://images.pexels.com/photos/417173/pexels-photo-417173.jpeg",
  "https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg"
];

// Initialize Leaflet map
map = L.map('map').setView([20, 78], 4);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Autosuggest logic
function handleSearch() {
    const query = searchBox.value.trim().toLowerCase();
    if (query.length < 2) {
        suggestions.innerHTML = '';
        return;
    }
    const matching = cityList.filter(c => c.toLowerCase().includes(query));
    displaySuggestions(matching);
}

function displaySuggestions(results) {
    suggestions.innerHTML = '';
    results.forEach(item => {
        const div = document.createElement('div');
        div.textContent = item;
        div.classList.add('suggestion-item');
        div.addEventListener('click', () => selectDestination(item));
        suggestions.appendChild(div);
    });
}

// Select city, fetch info from Wikipedia, show map & gallery
async function selectDestination(city) {
    suggestions.innerHTML = '';
    searchBox.value = city;

    // 1. Wikipedia API
    let wiki;
    try {
        wiki = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`)
            .then(res => res.json());
    } catch (e) {
        wiki = {};
    }

    const coords = cityCoords[city] || [20, 78];
    updateMap(coords[0], coords[1], city);

    // 2. Main city info
    details.innerHTML = `
        <h2>${wiki.title || city}</h2>
        ${wiki.thumbnail ? `<img src="${wiki.thumbnail.source}" alt="${city}" style="width:100px;border-radius:8px;margin-bottom:7px;">` : ''}
        <p>${wiki.extract ? wiki.extract : "No description available."}</p>
        <p>Wikipedia page: <a href="https://en.wikipedia.org/wiki/${encodeURIComponent(city)}" target="_blank">Read more</a></p>
        <p>Latitude: ${coords[0]}, Longitude: ${coords[1]}</p>
    `;

    // 3. Always working Pexels travel gallery
    gallery.innerHTML = "";
    galleryImages.forEach(img => {
        const el = document.createElement('img');
        el.src = img;
        el.className = "gallery-img";
        el.alt = `Travel photo`;
        gallery.appendChild(el);
    });
}

// Map marker
function updateMap(lat, lng, name) {
    map.setView([lat, lng], 10);
    if (marker) map.removeLayer(marker);
    marker = L.marker([lat, lng]).addTo(map).bindPopup(name).openPopup();
}

// Event listeners
searchBox.addEventListener('input', handleSearch);
searchBtn.addEventListener('click', () => {
    // On Search: select first suggestion, or just run autosuggest
    if (suggestions.firstChild) {
        suggestions.firstChild.click();
    } else {
        handleSearch();
    }
});
