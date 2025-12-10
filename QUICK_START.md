# Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Get Your API Key (2 minutes)
1. Go to https://openweathermap.org/api
2. Sign up for a free account
3. Go to API Keys section and copy your key

### 2. Setup Backend (2 minutes)

**Windows:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

**Mac/Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

### 3. Configure API Key (1 minute)
1. Open `backend/.env` in a text editor
2. Replace `your_api_key_here` with your actual API key
3. Save the file

### 4. Run the Application

**Terminal 1 - Start Backend:**
```bash
cd backend
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate
python app.py
```

You should see: `Running on http://127.0.0.1:5000`

**Terminal 2 - Open Frontend:**

Option A (Direct):
- Navigate to the `frontend` folder
- Double-click `index.html`

Option B (Local Server - Recommended):
```bash
cd frontend
# Windows & Mac/Linux Python 3:
python -m http.server 8000
```
Then visit: http://localhost:8000

### 5. Done! 🎉

Your weather app is now running! Try:
- Searching for a city
- Clicking the location button
- Switching to dark mode
- Toggling between °C and °F

## 📋 File Overview

| File | Purpose |
|------|---------|
| `backend/app.py` | Flask server with weather API endpoints |
| `backend/requirements.txt` | Python dependencies |
| `backend/.env` | Your OpenWeatherMap API key |
| `frontend/index.html` | Main HTML structure |
| `frontend/style.css` | Styling & responsive design |
| `frontend/script.js` | Frontend logic & interactions |

## 🔗 API Base URL

The frontend communicates with: `http://localhost:5000/api/weather`

## 🐛 Common Issues

**"Failed to connect"**
- Make sure Flask backend is running on port 5000

**"API key not found"**
- Check your `.env` file has `OPENWEATHER_API_KEY=your_key`

**"Module not found"**
- Run: `pip install -r requirements.txt`

## 📚 Full Documentation

See `README.md` for comprehensive documentation including:
- Detailed API endpoint documentation
- Troubleshooting guide
- Feature explanations
- Responsive design info

## 🚀 Next Steps

1. Customize the app UI (colors, fonts in `style.css`)
2. Add more weather details from OpenWeatherMap API
3. Deploy to a web server
4. Add notifications for weather alerts

---

Happy weather forecasting! ☀️
