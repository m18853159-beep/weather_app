const API_BASE_URL = 'http://localhost:5000/api/weather';
let currentCity = null;
let currentCoordinates = null;
let isCelsius = true;

const elements = {
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    locationBtn: document.getElementById('locationBtn'),
    currentWeather: document.getElementById('currentWeather'),
    weatherDetails: document.getElementById('weatherDetails'),
    forecastSection: document.getElementById('forecastSection'),
    hourlyForecast: document.getElementById('hourlyForecast'),
    dailyForecast: document.getElementById('dailyForecast'),
    errorMessage: document.getElementById('errorMessage'),
    recentCities: document.getElementById('recentCities'),
    themeToggle: document.getElementById('themeToggle'),
    alertsSection: document.getElementById('alertsSection'),
    alertsContainer: document.getElementById('alertsContainer'),
    lastUpdate: document.getElementById('lastUpdate')
};

const forecastTabs = document.querySelectorAll('.forecast-tab');

init();

function init() {
    setupEventListeners();
    loadTheme();
    loadRecentCities();
    getDefaultLocation();
}

function setupEventListeners() {
    elements.searchBtn.addEventListener('click', handleSearch);
    elements.locationBtn.addEventListener('click', handleGeolocation);
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    forecastTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            forecastTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            
            const tabName = e.target.dataset.tab;
            document.getElementById('hourlyForecast').style.display = 
                tabName === 'hourly' ? 'grid' : 'none';
            document.getElementById('dailyForecast').style.display = 
                tabName === 'daily' ? 'grid' : 'none';
        });
    });
}

function handleSearch() {
    const city = elements.searchInput.value.trim();
    if (city) {
        fetchWeatherByCity(city);
        saveRecentCity(city);
    }
}

function handleGeolocation() {
    if ('geolocation' in navigator) {
        showError('');
        elements.locationBtn.textContent = '⏳';
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                currentCoordinates = { lat: latitude, lon: longitude };
                fetchWeatherByCoordinates(latitude, longitude);
                elements.locationBtn.textContent = '📍';
            },
            (error) => {
                showError('Unable to access your location. Please enable location services.');
                elements.locationBtn.textContent = '📍';
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
}

async function fetchWeatherByCity(city) {
    try {
        showError('');
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/current?city=${encodeURIComponent(city)}`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        const data = await response.json();
        currentCity = data;
        currentCoordinates = { lat: data.timezone, lon: data.timezone };
        
        displayCurrentWeather(data);
        await fetchForecast(city);
        await fetchAlerts(data);
        
        elements.searchInput.value = '';
    } catch (error) {
        showError(error.message || 'Failed to fetch weather data');
    } finally {
        showLoading(false);
    }
}

async function fetchWeatherByCoordinates(lat, lon) {
    try {
        showError('');
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/current?lat=${lat}&lon=${lon}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch weather');
        }
        
        const data = await response.json();
        currentCity = data;
        currentCoordinates = { lat: lat, lon: lon };
        
        displayCurrentWeather(data);
        await fetchForecast(null, lat, lon);
        await fetchAlerts(data, lat, lon);
        
        elements.searchInput.value = '';
    } catch (error) {
        showError(error.message || 'Failed to fetch weather data');
    } finally {
        showLoading(false);
    }
}

async function fetchForecast(city, lat, lon) {
    try {
        let url = `${API_BASE_URL}/forecast`;
        
        if (city) {
            url += `?city=${encodeURIComponent(city)}`;
        } else {
            url += `?lat=${lat}&lon=${lon}`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch forecast');
        }
        
        const data = await response.json();
        displayForecast(data);
    } catch (error) {
        console.error('Forecast fetch error:', error);
    }
}

async function fetchAlerts(weatherData, lat, lon) {
    try {
        if (!lat || !lon) {
            return;
        }
        
        const response = await fetch(`${API_BASE_URL}/alerts?lat=${lat}&lon=${lon}`);
        
        if (!response.ok) {
            return;
        }
        
        const data = await response.json();
        displayAlerts(data.alerts);
    } catch (error) {
        console.error('Alerts fetch error:', error);
    }
}

function displayCurrentWeather(data) {
    const temp = isCelsius ? Math.round(data.temperature) : Math.round((data.temperature * 9/5) + 32);
    const feelsLike = isCelsius ? Math.round(data.feels_like) : Math.round((data.feels_like * 9/5) + 32);
    const unit = isCelsius ? '°C' : '°F';
    
    const weatherIcon = getWeatherIcon(data.icon);
    const sunrise = new Date(data.sunrise * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const sunset = new Date(data.sunset * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    elements.currentWeather.innerHTML = `
        <div class="city-name">${data.city}, ${data.country}</div>
        <div class="weather-icon">${weatherIcon}</div>
        <div>
            <div class="temperature-display">
                ${temp}${unit}
                <button class="temperature-toggle" onclick="toggleTemperatureUnit()">°${isCelsius ? 'F' : 'C'}</button>
            </div>
        </div>
        <div class="weather-description">${data.description}</div>
    `;
    
    updateWeatherDetails({
        feelsLike,
        humidity: data.humidity,
        pressure: data.pressure,
        windSpeed: data.wind_speed,
        windDeg: data.wind_deg,
        visibility: data.visibility,
        uvIndex: data.uvi,
        sunrise,
        sunset,
        rain: data.rain,
        clouds: data.clouds,
        unit
    });
    
    elements.weatherDetails.style.display = 'grid';
    elements.forecastSection.style.display = 'block';
    updateLastUpdate();
}

function updateWeatherDetails(data) {
    document.getElementById('feelsLike').textContent = `${data.feelsLike}${data.unit}`;
    document.getElementById('humidity').textContent = `${data.humidity}%`;
    document.getElementById('pressure').textContent = `${data.pressure} hPa`;
    document.getElementById('windSpeed').textContent = `${data.windSpeed.toFixed(1)} m/s`;
    document.getElementById('windDirection').textContent = getWindDirection(data.windDeg);
    document.getElementById('visibility').textContent = data.visibility ? `${(data.visibility / 1000).toFixed(1)} km` : 'N/A';
    document.getElementById('uvIndex').textContent = data.uvIndex ? data.uvIndex.toFixed(1) : 'N/A';
    document.getElementById('sunrise').textContent = data.sunrise;
    document.getElementById('sunset').textContent = data.sunset;
    document.getElementById('rainProb').textContent = `${data.rain}mm`;
    document.getElementById('clouds').textContent = `${data.clouds}%`;
}

function displayForecast(data) {
    displayHourlyForecast(data.hourly);
    displayDailyForecast(data.daily);
}

function displayHourlyForecast(hourly) {
    elements.hourlyForecast.innerHTML = hourly.map(item => {
        const temp = isCelsius ? Math.round(item.temp) : Math.round((item.temp * 9/5) + 32);
        const time = new Date(item.dt * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const icon = getWeatherIcon(item.icon);
        
        return `
            <div class="forecast-card">
                <div class="forecast-time">${time}</div>
                <div class="forecast-icon">${icon}</div>
                <div class="forecast-temp">${temp}°</div>
                <div class="forecast-desc">${item.description}</div>
                <div class="forecast-details">
                    <div>💧 ${item.humidity}%</div>
                    <div>💨 ${item.wind_speed.toFixed(1)}m/s</div>
                </div>
            </div>
        `;
    }).join('');
}

function displayDailyForecast(daily) {
    elements.dailyForecast.innerHTML = daily.map(item => {
        const minTemp = isCelsius ? Math.round(item.min_temp) : Math.round((item.min_temp * 9/5) + 32);
        const maxTemp = isCelsius ? Math.round(item.max_temp) : Math.round((item.max_temp * 9/5) + 32);
        const unit = isCelsius ? '°C' : '°F';
        const icon = getWeatherIcon(item.icon);
        const date = new Date(item.date).toLocaleDateString([], {weekday: 'short', month: 'short', day: 'numeric'});
        
        return `
            <div class="forecast-card">
                <div class="forecast-time">${date}</div>
                <div class="forecast-icon">${icon}</div>
                <div class="forecast-temp">${minTemp}${unit} - ${maxTemp}${unit}</div>
                <div class="forecast-desc">${item.description}</div>
                <div class="forecast-details">
                    <div>💧 ${Math.round(item.humidity)}%</div>
                    <div>💨 ${item.wind_speed.toFixed(1)}m/s</div>
                    <div>🌧️ ${item.rain.toFixed(1)}mm</div>
                </div>
            </div>
        `;
    }).join('');
}

function displayAlerts(alerts) {
    if (alerts && alerts.length > 0) {
        elements.alertsSection.style.display = 'block';
        elements.alertsContainer.innerHTML = alerts.map(alert => `
            <div class="alert-card ${alert.severity}">
                <div class="alert-title">${alert.type}</div>
                <div class="alert-message">${alert.message}</div>
                <div class="alert-description">${alert.description}</div>
            </div>
        `).join('');
    } else {
        elements.alertsSection.style.display = 'none';
    }
}

function saveRecentCity(city) {
    let recent = JSON.parse(localStorage.getItem('recentCities')) || [];
    recent = recent.filter(c => c.toLowerCase() !== city.toLowerCase());
    recent.unshift(city);
    recent = recent.slice(0, 5);
    localStorage.setItem('recentCities', JSON.stringify(recent));
    loadRecentCities();
}

function loadRecentCities() {
    const recent = JSON.parse(localStorage.getItem('recentCities')) || [];
    elements.recentCities.innerHTML = recent.map(city => `
        <div class="recent-city" onclick="fetchWeatherByCity('${city}')">${city}</div>
    `).join('');
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
}

function loadTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    updateThemeIcon();
}

function updateThemeIcon() {
    const icon = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    elements.themeToggle.querySelector('.theme-icon').textContent = icon;
}

function toggleTemperatureUnit() {
    isCelsius = !isCelsius;
    if (currentCity) {
        displayCurrentWeather(currentCity);
    }
}

function getWeatherIcon(iconCode) {
    const iconMap = {
        '01d': '☀️', '01n': '🌙',
        '02d': '⛅', '02n': '🌤️',
        '03d': '☁️', '03n': '☁️',
        '04d': '☁️', '04n': '☁️',
        '09d': '🌧️', '09n': '🌧️',
        '10d': '🌦️', '10n': '🌧️',
        '11d': '⛈️', '11n': '⛈️',
        '13d': '❄️', '13n': '❄️',
        '50d': '🌫️', '50n': '🌫️'
    };
    return iconMap[iconCode] || '🌡️';
}

function getWindDirection(degrees) {
    if (!degrees) return 'N/A';
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 
                       'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round((degrees % 360) / 22.5);
    return directions[index % 16];
}

function getDefaultLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                currentCoordinates = { lat: latitude, lon: longitude };
                fetchWeatherByCoordinates(latitude, longitude);
            },
            () => {
                fetchWeatherByCity('New York');
            }
        );
    } else {
        fetchWeatherByCity('New York');
    }
}

function showError(message) {
    const errorEl = elements.errorMessage;
    if (message) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
        setTimeout(() => {
            errorEl.style.display = 'none';
        }, 5000);
    } else {
        errorEl.style.display = 'none';
    }
}

function showLoading(show) {
    if (show) {
        elements.currentWeather.innerHTML = '<div class="loading">Loading weather data...</div>';
        elements.weatherDetails.style.display = 'none';
    }
}

function updateLastUpdate() {
    const now = new Date();
    elements.lastUpdate.textContent = now.toLocaleTimeString([], {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
