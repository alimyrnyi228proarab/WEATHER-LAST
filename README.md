# AeroPulse — Weather & Air Quality Dashboard

## 1. Project Description
**AeroPulse** is a modern, responsive weather dashboard that displays real-time conditions, hourly and 5-day forecasts, atmospheric metrics, daylight progress, air quality index (AQI), and smart clothing advice.

The main purpose of this project is to deliver accurate, easy-to-read weather data for any city in the world using open APIs, with saved favorite cities and instant `°C / °F` conversion.

- **FIGMA** - [CLICK ME](https://www.figma.com/design/dUUNinZNjc1Z280IcDPVZo/Weather-App--Community-?node-id=0-1&p=f&t=q88Up8ATExAGF1s0-0)
- **LIVE DEMO** - [CLICK ME](https://alimyrnyi228proarab.github.io/WEATHER-LAST/)
- **REPOSITORY** - [alimyrnyi228proarab/WEATHER-LAST](https://github.com/alimyrnyi228proarab/WEATHER-LAST)

## 2. Project Goals
- Display real-time weather conditions and extended forecasts (12-hour & 5-day).
- Provide atmospheric details (humidity, wind speed & direction, pressure, visibility) and air quality (`us_aqi`).
- Offer personalized clothing recommendations based on temperature, wind, and precipitation.
- Practice working with HTML5, Tailwind CSS, modern JavaScript (ES6+), and `localStorage`.
- Learn how to integrate multiple external REST APIs concurrently using `Promise.all`.

## 3. Technologies Used
- **HTML5** — semantic dashboard structure.
- **CSS3 & Tailwind CSS** — dark glassmorphism theme, responsive grid layout, and custom utility classes (`.glass-card`, `.daylight-bar`, `.no-scrollbar`).
- **JavaScript (ES6+)** — centralized state management, `async/await`, `Promise.all`, and dynamic SVG icon rendering.
- **Open-Meteo APIs** — free weather, geocoding, and air quality data without API keys.
- **Geolocation API** — automatic weather detection for the user's current coordinates.
- **Google Fonts (Inter)** — clean, modern typography.
- **GitHub & GitHub Pages** — source code hosting and live deployment.

## 4. API Integration
The project integrates three Open-Meteo endpoints:

### Geocoding API
- **API URL:** `https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=en&format=json`
- **Method:** `GET`
- **Purpose:** Convert a city name into geographic coordinates (`latitude`, `longitude`) and country name.

### Weather Forecast API
- **API URL:** `https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=...&hourly=...&daily=...&timezone=auto`
- **Method:** `GET`
- **Purpose:** Retrieve current conditions, 12-hour forecast, 5-day forecast, visibility, and sunrise/sunset times.

### Air Quality API
- **API URL:** `https://air-quality-api.open-meteo.com/v1/air-quality?latitude={lat}&longitude={lon}&current=us_aqi`
- **Method:** `GET`
- **Purpose:** Retrieve the US Air Quality Index (`us_aqi`) and display a color-coded status badge (`Good`, `Moderate`, `Poor`).

## 5. Main Features
- Real-time weather search for any city worldwide.
- **Use My Location** button powered by the browser's Geolocation API.
- **Favorites bar** saved in `localStorage` (`aeropulse_favorites_v1`) with quick switching, removal, and live cached temperatures.
- Instant `°C / °F` temperature unit toggle across all cards and forecasts.
- **Smart Clothing Advice** block recommending what to wear based on temperature, rain, snow, and wind.
- 12-hour scrollable hourly forecast and 5-day daily forecast with custom inline SVG weather icons.
- 2x2 atmospheric metrics grid: Humidity, Wind (with compass direction), Pressure, and Visibility.
- Interactive **Daylight Progress Bar** showing sunrise, sunset, elapsed daylight percentage, and total daylight duration.
- **Air Quality Index (AQI)** badge with color-coded status.
- Toast notifications and error banner for smooth user feedback.

## 6. Design
The interface uses a sleek dark-mode glassmorphism aesthetic based on the Figma design:
- Deep navy background (`#0B1120`) with subtle radial cyan and indigo ambient glows.
- Translucent glass cards (`.glass-card`) with blur effect and crisp slate borders (`#1F2937`).
- Sky blue (`#38BDF8`), indigo (`#818CF8`), and amber (`#F59E0B`) accent colors.
- Gradient daylight bar and clean `Inter` typography.

## 7. Project Structure
```text
WEATHER-LAST/
│
├── index.html
├── style.css
├── script.js
└── README.md
