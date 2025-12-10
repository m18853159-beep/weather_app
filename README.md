# Weather Forecast Web Application

A modern, responsive weather forecast application built with HTML5, CSS3, JavaScript (frontend) and Python Flask (backend). Features real-time weather data, hourly & daily forecasts, weather alerts, dark mode, and more.

## 🌟 Features

- **Current Weather**: Real-time temperature, humidity, wind speed, pressure, and more
- **Weather Forecasts**: 
  - Hourly forecast (next 24 hours)
  - 7-day daily forecast
- **Weather Alerts**: Heatwaves, cold warnings, storms, rainfall, high humidity, UV index alerts
- **Smart Search**: Search weather by city name
- **Auto-Detection**: Auto-detect user location using browser geolocation
- **Recent Cities**: Save and quickly access recently searched cities
- **Dark Mode**: Toggle between light and dark themes
- **Temperature Units**: Switch between Celsius and Fahrenheit
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Real-time Updates**: Shows last update timestamp
- **Dynamic Icons**: Weather icons change based on conditions
- **Error Handling**: Comprehensive error messages for invalid inputs and API failures

## 📁 Folder Structure

```
app weather/
│
├── frontend/                 # Frontend files
│   ├── index.html           # Main HTML file
│   ├── style.css            # Styling and responsive design
│   └── script.js            # Frontend logic and API interactions
│
├── backend/                  # Backend files
│   ├── app.py               # Flask application with API endpoints
│   ├── requirements.txt      # Python dependencies
│   └── .env.example          # Environment variables template
│
└── README.md                # Project documentation
```

## 🔧 Prerequisites

- **Python 3.7+**
- **pip** (Python package manager)
- **Web Browser** (Chrome, Firefox, Safari, Edge - any modern browser)
- **OpenWeatherMap API Key** (free tier available)

## 📝 Getting API Key

### Step 1: Create OpenWeatherMap Account
1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Click on "Sign Up" to create a free account
3. Verify your email

### Step 2: Get API Key
1. Log in to your OpenWeatherMap account
2. Go to API keys section
3. Copy your default API key (or create a new one)
4. You'll use this key in the `.env` file

### Step 3: Check API Availability
- The free tier includes:
  - Current weather data
  - 5-day forecast
  - Sufficient for this application

## 🚀 Installation & Setup

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create virtual environment** (recommended):
   ```bash
   python -m venv venv
   
   # On Windows:
   venv\Scripts\activate
   
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Create `.env` file**:
   - Copy `.env.example` to `.env`
   - Replace `your_api_key_here` with your actual OpenWeatherMap API key
   
   ```bash
   # Windows:
   copy .env.example .env
   
   # macOS/Linux:
   cp .env.example .env
   ```

5. **Edit `.env` file**:
   ```
   OPENWEATHER_API_KEY=your_actual_api_key_here
   ```

### Frontend Setup

No installation needed! The frontend uses vanilla HTML, CSS, and JavaScript.

## ▶️ Running the Application

### 1. Start the Flask Backend

From the `backend/` directory:

```bash
python app.py
```

You should see:
```
Running on http://127.0.0.1:5000
```

### 2. Open Frontend in Browser

1. Open the `frontend/index.html` file in your web browser
   - Double-click the file, or
   - Right-click → Open with Browser, or
   - Use a local server (recommended):
   
   ```bash
   # From frontend directory
   # Using Python 3:
   python -m http.server 8000
   
   # Or using Python 2:
   python -m SimpleHTTPServer 8000
   ```
   
   Then visit: `http://localhost:8000`

### 3. Allow Location Access
- When prompted, allow the browser to access your location
- This enables auto-detection of your weather

## 🔌 API Endpoints

The Flask backend provides the following REST API endpoints:

### 1. Get Current Weather
- **Endpoint**: `GET /api/weather/current`
- **Parameters**:
  - `city` (string): City name OR
  - `lat` (float): Latitude and `lon` (float): Longitude
- **Response**: Current weather data with temperature, humidity, wind, etc.

```bash
# By city name
GET http://localhost:5000/api/weather/current?city=London

# By coordinates
GET http://localhost:5000/api/weather/current?lat=51.5074&lon=-0.1278
```

### 2. Get Weather Forecast
- **Endpoint**: `GET /api/weather/forecast`
- **Parameters**:
  - `city` (string): City name OR
  - `lat` (float): Latitude and `lon` (float): Longitude
- **Response**: Hourly (24-hour) and daily (7-day) forecast data

```bash
# By city name
GET http://localhost:5000/api/weather/forecast?city=London

# By coordinates
GET http://localhost:5000/api/weather/forecast?lat=51.5074&lon=-0.1278
```

### 3. Get Weather Alerts
- **Endpoint**: `GET /api/weather/alerts`
- **Parameters**:
  - `lat` (float): Latitude
  - `lon` (float): Longitude
- **Response**: Array of weather alerts based on current conditions

```bash
GET http://localhost:5000/api/weather/alerts?lat=51.5074&lon=-0.1278
```

### 4. Health Check
- **Endpoint**: `GET /api/health`
- **Response**: `{"status": "healthy"}`

## 📊 API Response Examples

### Current Weather Response
```json
{
  "city": "London",
  "country": "GB",
  "temperature": 15.2,
  "feels_like": 14.8,
  "humidity": 72,
  "pressure": 1013,
  "description": "partly cloudy",
  "icon": "02d",
  "wind_speed": 4.5,
  "wind_deg": 230,
  "visibility": 10000,
  "sunrise": 1635062400,
  "sunset": 1635107200,
  "timezone": 3600,
  "uvi": 2.5,
  "clouds": 40,
  "rain": 0,
  "snow": 0,
  "dt": 1635084000
}
```

### Forecast Response
```json
{
  "hourly": [
    {
      "dt": 1635084000,
      "temp": 15.2,
      "feels_like": 14.8,
      "humidity": 72,
      "pressure": 1013,
      "description": "partly cloudy",
      "icon": "02d",
      "wind_speed": 4.5,
      ...
    }
  ],
  "daily": [
    {
      "date": "2024-11-27",
      "min_temp": 12.1,
      "max_temp": 18.5,
      "avg_temp": 15.3,
      "description": "partly cloudy",
      "icon": "02d",
      "humidity": 68,
      "wind_speed": 4.2,
      "rain": 0,
      "snow": 0
    }
  ]
}
```

## 🎨 Frontend Features Explanation

### Search Functionality
- **City Search**: Type a city name and press Enter or click the search button
- **Geolocation**: Click the location button to auto-detect your current location
- **Recent Cities**: Click on recently searched cities to quickly view their weather

### Display Features
- **Temperature Toggle**: Click the temperature display to switch between Celsius and Fahrenheit
- **Weather Details**: View comprehensive weather metrics including humidity, wind, pressure, etc.
- **Hourly Forecast**: See weather conditions for the next 24 hours
- **Daily Forecast**: View 7-day weather forecast
- **Dark Mode**: Toggle between light and dark themes for comfortable viewing
- **Weather Alerts**: Automatic alerts for extreme weather conditions

### Data Storage
- **Recent Cities**: Stored in browser localStorage
- **Theme Preference**: Saved in localStorage

## 🌡️ Weather Alerts

The application automatically detects and displays alerts for:
- **Heatwave**: Temperature > 35°C
- **Extreme Cold**: Temperature < -10°C
- **Heavy Rainfall**: Rain > 10mm
- **Strong Winds**: Wind speed > 10 m/s
- **High Humidity**: Humidity > 80%
- **High UV Index**: UV index > 8

## 🐛 Troubleshooting

### Issue: "Failed to fetch weather data"
- **Solution**: Check that the Flask backend is running on `http://localhost:5000`
- Verify your OpenWeatherMap API key is correct in `.env`

### Issue: "City not found"
- **Solution**: Ensure you're searching with the correct city name
- Try searching with country code, e.g., "London, GB"

### Issue: Geolocation not working
- **Solution**: 
  - Check browser permissions for location access
  - Use HTTPS (some browsers require this)
  - Check browser console for error messages

### Issue: Port 5000 already in use
- **Solution**: Change the port in `app.py` line 134 to an available port
- Update the `API_BASE_URL` in `script.js` accordingly

### Issue: Module not found error
- **Solution**: Ensure all dependencies are installed: `pip install -r requirements.txt`

## 📱 Responsive Design

The application is fully responsive and optimized for:
- **Desktop**: Full feature display with grid layouts
- **Tablet**: Adjusted layouts and touch-friendly buttons
- **Mobile**: Single-column layout, optimized for small screens

## 🔐 Security Features

- **API Key Protection**: API key is stored in `.env` (server-side only, never exposed to frontend)
- **CORS Enabled**: Frontend can communicate with backend securely
- **Input Validation**: All user inputs are validated
- **Error Handling**: Comprehensive error messages without exposing sensitive data

## 🎯 Future Enhancements

Potential features for future versions:
- Weather history/trends
- Multiple city comparison
- Integration with weather maps
- Push notifications for alerts
- Social media sharing
- Export weather reports as PDF
- Weather radar integration
- Air quality index (AQI)
- Precipitation probability visualization

## 📄 License

This project is open source and available under the MIT License.

## 👤 Author

Built as a comprehensive weather application showcasing full-stack web development.

## 🤝 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review browser console for error messages
3. Verify all dependencies are installed
4. Check that the API key is valid

---

Enjoy your weather application! 🌤️
