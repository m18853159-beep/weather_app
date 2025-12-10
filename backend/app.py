from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

API_KEY = os.getenv('OPENWEATHER_API_KEY')
BASE_URL = 'https://api.openweathermap.org/data/2.5'
ONE_CALL_URL = 'https://api.openweathermap.org/data/3.0/onecall'

if not API_KEY:
    raise ValueError("OPENWEATHER_API_KEY not found in environment variables")


@app.route('/api/weather/current', methods=['GET'])
def get_current_weather():
    city = request.args.get('city')
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    
    if not city and not (lat and lon):
        return jsonify({'error': 'City name or coordinates required'}), 400
    
    try:
        if city:
            url = f'{BASE_URL}/weather?q={city}&appid={API_KEY}&units=metric'
        else:
            url = f'{BASE_URL}/weather?lat={lat}&lon={lon}&appid={API_KEY}&units=metric'
        
        response = requests.get(url, timeout=5)
        
        if response.status_code == 404:
            return jsonify({'error': 'City not found'}), 404
        if response.status_code != 200:
            return jsonify({'error': 'Failed to fetch weather data'}), response.status_code
        
        data = response.json()
        
        weather_info = {
            'city': data['name'],
            'country': data['sys']['country'],
            'temperature': data['main']['temp'],
            'feels_like': data['main']['feels_like'],
            'humidity': data['main']['humidity'],
            'pressure': data['main']['pressure'],
            'description': data['weather'][0]['description'],
            'icon': data['weather'][0]['icon'],
            'wind_speed': data['wind']['speed'],
            'wind_deg': data['wind'].get('deg', None),
            'visibility': data.get('visibility', None),
            'sunrise': data['sys']['sunrise'],
            'sunset': data['sys']['sunset'],
            'timezone': data['timezone'],
            'uvi': data.get('uvi', None),
            'clouds': data['clouds']['all'],
            'rain': data.get('rain', {}).get('1h', 0),
            'snow': data.get('snow', {}).get('1h', 0),
            'dt': data['dt']
        }
        
        return jsonify(weather_info), 200
    
    except requests.exceptions.RequestException as e:
        return jsonify({'error': f'API request failed: {str(e)}'}), 500


@app.route('/api/weather/forecast', methods=['GET'])
def get_forecast():
    city = request.args.get('city')
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    
    if not city and not (lat and lon):
        return jsonify({'error': 'City name or coordinates required'}), 400
    
    try:
        if city:
            geo_url = f'{BASE_URL}/weather?q={city}&appid={API_KEY}&units=metric'
            geo_response = requests.get(geo_url, timeout=5)
            
            if geo_response.status_code != 200:
                return jsonify({'error': 'City not found'}), 404
            
            geo_data = geo_response.json()
            lat = geo_data['coord']['lat']
            lon = geo_data['coord']['lon']
        
        url = f'{BASE_URL}/forecast?lat={lat}&lon={lon}&appid={API_KEY}&units=metric'
        response = requests.get(url, timeout=5)
        
        if response.status_code != 200:
            return jsonify({'error': 'Failed to fetch forecast data'}), response.status_code
        
        data = response.json()
        
        hourly_forecast = []
        daily_forecast = {}
        
        for item in data['list']:
            dt = item['dt']
            forecast_item = {
                'dt': dt,
                'temp': item['main']['temp'],
                'feels_like': item['main']['feels_like'],
                'humidity': item['main']['humidity'],
                'pressure': item['main']['pressure'],
                'description': item['weather'][0]['description'],
                'icon': item['weather'][0]['icon'],
                'wind_speed': item['wind']['speed'],
                'wind_deg': item['wind'].get('deg', None),
                'clouds': item['clouds']['all'],
                'rain': item.get('rain', {}).get('3h', 0),
                'snow': item.get('snow', {}).get('3h', 0),
                'visibility': item.get('visibility', None),
                'uvi': item.get('uvi', None)
            }
            
            hourly_forecast.append(forecast_item)
            
            date_key = datetime.fromtimestamp(dt).strftime('%Y-%m-%d')
            if date_key not in daily_forecast:
                daily_forecast[date_key] = []
            daily_forecast[date_key].append(forecast_item)
        
        daily_summary = []
        for date, items in sorted(daily_forecast.items())[:7]:
            temps = [item['temp'] for item in items]
            daily_summary.append({
                'date': date,
                'min_temp': min(temps),
                'max_temp': max(temps),
                'avg_temp': sum(temps) / len(temps),
                'description': items[len(items)//2]['description'],
                'icon': items[len(items)//2]['icon'],
                'humidity': sum(item['humidity'] for item in items) / len(items),
                'wind_speed': sum(item['wind_speed'] for item in items) / len(items),
                'rain': sum(item['rain'] for item in items),
                'snow': sum(item['snow'] for item in items)
            })
        
        return jsonify({
            'hourly': hourly_forecast[:24],
            'daily': daily_summary
        }), 200
    
    except requests.exceptions.RequestException as e:
        return jsonify({'error': f'API request failed: {str(e)}'}), 500


@app.route('/api/weather/alerts', methods=['GET'])
def get_weather_alerts():
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    
    if not (lat and lon):
        return jsonify({'error': 'Coordinates required'}), 400
    
    try:
        url = f'{BASE_URL}/weather?lat={lat}&lon={lon}&appid={API_KEY}&units=metric'
        response = requests.get(url, timeout=5)
        
        if response.status_code != 200:
            return jsonify({'error': 'Failed to fetch data'}), response.status_code
        
        data = response.json()
        alerts = []
        
        temp = data['main']['temp']
        humidity = data['main']['humidity']
        wind_speed = data['wind']['speed']
        rain = data.get('rain', {}).get('1h', 0)
        clouds = data['clouds']['all']
        uvi = data.get('uvi', 0)
        
        if temp > 35:
            alerts.append({
                'type': 'heatwave',
                'severity': 'high',
                'message': f'Extreme heat warning: {temp}°C',
                'description': 'High temperature detected. Stay hydrated and avoid prolonged sun exposure.'
            })
        
        if temp < -10:
            alerts.append({
                'type': 'cold',
                'severity': 'high',
                'message': f'Extreme cold warning: {temp}°C',
                'description': 'Dangerously low temperature. Limit outdoor exposure.'
            })
        
        if rain > 10:
            alerts.append({
                'type': 'rainfall',
                'severity': 'medium',
                'message': f'Heavy rainfall: {rain}mm',
                'description': 'Heavy rain expected. Be careful while traveling.'
            })
        
        if wind_speed > 10:
            alerts.append({
                'type': 'storm',
                'severity': 'high',
                'message': f'Strong winds: {wind_speed}m/s',
                'description': 'High wind speed detected. Secure loose objects.'
            })
        
        if humidity > 80:
            alerts.append({
                'type': 'humidity',
                'severity': 'low',
                'message': f'High humidity: {humidity}%',
                'description': 'High humidity levels. May feel uncomfortable.'
            })
        
        if uvi > 8:
            alerts.append({
                'type': 'uvi',
                'severity': 'medium',
                'message': f'High UV index: {uvi}',
                'description': 'High UV radiation. Use sunscreen and protective clothing.'
            })
        
        return jsonify({'alerts': alerts}), 200
    
    except requests.exceptions.RequestException as e:
        return jsonify({'error': f'API request failed: {str(e)}'}), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy'}), 200


if __name__ == '__main__':
    app.run(debug=True, port=5000)
