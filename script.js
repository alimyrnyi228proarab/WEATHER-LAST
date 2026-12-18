const STORAGE_KEY = 'aeropulse_favorites_v1';
const DEFAULT_FAVORITES = [
  { name: 'Bishkek', country: 'Kyrgyzstan', lat: 42.8746, lon: 74.5698, tempC: 22 },
  { name: 'Almaty', country: 'Kazakhstan', lat: 43.2389, lon: 76.8897, tempC: 18 }
];

let state = {
  unit: 'C',
  favorites: loadFavorites(),
  currentCity: null,
  weatherData: null,
  aqiData: null
};

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [...DEFAULT_FAVORITES];
  } catch {
    return [...DEFAULT_FAVORITES];
  }
}

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.favorites));
}

function convertTemp(tempC) {
  if (tempC == null || Number.isNaN(tempC)) return '--';
  return state.unit === 'C' ? Math.round(tempC) : Math.round(tempC * 9 / 5 + 32);
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('opacity-0', 'translate-y-4');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4');
  }, 2400);
}

function showError(msg) {
  const el = document.getElementById('errorBanner');
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  el.textContent = msg;
  el.classList.remove('hidden');
}

function getWeatherInfo(code) {
  const map = {
    0: ['Clear Sky', 'sun'],
    1: ['Mainly Clear', 'sun'],
    2: ['Partly Cloudy', 'partly'],
    3: ['Overcast', 'cloud'],
    45: ['Foggy', 'cloud'],
    48: ['Rime Fog', 'cloud'],
    51: ['Light Drizzle', 'rain'],
    53: ['Drizzle', 'rain'],
    55: ['Heavy Drizzle', 'rain'],
    61: ['Light Rain', 'rain'],
    63: ['Rain', 'rain'],
    65: ['Heavy Rain', 'rain'],
    71: ['Light Snow', 'snow'],
    73: ['Snowfall', 'snow'],
    75: ['Heavy Snow', 'snow'],
    80: ['Rain Showers', 'rain'],
    81: ['Showers', 'rain'],
    82: ['Heavy Showers', 'rain'],
    95: ['Thunderstorm', 'storm'],
    96: ['Thunderstorm', 'storm'],
    99: ['Thunderstorm', 'storm']
  };
  return map[code] || ['Cloudy', 'cloud'];
}

function getClothingAdvice(tempC, weatherCode, windKmh) {
  const isRain = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(weatherCode);
  const isSnow = [71, 73, 75].includes(weatherCode);
  const isWindy = windKmh >= 20;

  let icon = '👕';
  let text = '';

  if (tempC <= 0) {
    icon = '🧥';
    text = 'На улице мороз — советую надеть тёплую зимнюю куртку, шапку, шарф и перчатки.';
  } else if (tempC <= 10) {
    icon = '🧣';
    text = 'Прохладно — лучше надеть куртку или пальто и тёплую кофту.';
  } else if (tempC <= 17) {
    icon = '🧥';
    text = 'Свежо — подойдёт лёгкая куртка, ветровка или худи.';
  } else if (tempC <= 24) {
    icon = '👕';
    text = 'Комфортная погода — можно идти в футболке, рубашке или лёгком лонгсливе.';
  } else {
    icon = '😎';
    text = 'Тепло и жарко — надевай лёгкую одежду, шорты и не забудь воду с очками.';
  }

  if (isRain) {
    text += ' И возьми с собой зонт или дождевик!';
  } else if (isSnow) {
    text += ' На улице снег — лучше выбрать непромокаемую обувь.';
  } else if (isWindy) {
    text += ' Также довольно ветрено.';
  }

  return { icon, text };
}

function getWeatherSVG(type, large = false) {
  const size = large ? 'h-24 w-24' : 'h-6 w-6';
  if (type === 'sun') {
    return `<svg class="${size}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="14" fill="#FBBF24"/><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M50.4 13.6l-5 5M18.6 45.4l-5 5" stroke="#FBBF24" stroke-width="4" stroke-linecap="round"/></svg>`;
  }
  if (type === 'partly') {
    return `<svg class="${size}" viewBox="0 0 64 64" fill="none"><circle cx="38" cy="24" r="11" fill="#FBBF24"/><path d="M18 46h26a10 10 0 0 0 1.4-19.9A13 13 0 0 0 20.3 29 8.5 8.5 0 0 0 18 46Z" fill="#E2E8F0"/></svg>`;
  }
  if (type === 'rain' || type === 'storm') {
    return `<svg class="${size}" viewBox="0 0 64 64" fill="none"><path d="M16 38h28a10 10 0 0 0 1.5-19.9A13 13 0 0 0 20.3 21 8.5 8.5 0 0 0 16 38Z" fill="#94A3B8"/><path d="M22 44l-3 8M32 44l-3 8M42 44l-3 8" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  }
  if (type === 'snow') {
    return `<svg class="${size}" viewBox="0 0 64 64" fill="none"><path d="M16 38h28a10 10 0 0 0 1.5-19.9A13 13 0 0 0 20.3 21 8.5 8.5 0 0 0 16 38Z" fill="#CBD5E1"/><circle cx="22" cy="48" r="2.5" fill="#E2E8F0"/><circle cx="32" cy="52" r="2.5" fill="#E2E8F0"/><circle cx="42" cy="48" r="2.5" fill="#E2E8F0"/></svg>`;
  }
  return `<svg class="${size}" viewBox="0 0 64 64" fill="none"><path d="M16 44h28a10 10 0 0 0 1.5-19.9A13 13 0 0 0 20.3 27 8.5 8.5 0 0 0 16 44Z" fill="#CBD5E1"/></svg>`;
}

function getWindDirection(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8] + ' direction';
}

function renderFavorites() {
  const container = document.getElementById('favoritesList');
  if (state.favorites.length === 0) {
    container.innerHTML = `<span class="text-xs italic text-[#94A3B8]">No favorite cities yet — click the star on any city to save it here.</span>`;
    return;
  }

  container.innerHTML = state.favorites.map((city, idx) => {
    const isActive = state.currentCity && state.currentCity.name.toLowerCase() === city.name.toLowerCase();
    const chipClass = isActive
      ? 'border-[#38BDF8]/70 bg-[#38BDF8]/15 text-[#F8FAFC]'
      : 'border-[#1F2937] bg-[#111827]/70 text-[#94A3B8] hover:border-[#38BDF8]/40 hover:text-[#F8FAFC]';
    const starColor = isActive ? 'text-[#FBBF24]' : 'text-[#94A3B8]';
    const starFill = isActive ? '#FBBF24' : 'none';

    return `
      <div class="group flex shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${chipClass}">
        <button type="button" onclick="selectFavorite(${idx})" class="flex items-center gap-1.5">
          <svg class="h-3 w-3 ${starColor}" viewBox="0 0 24 24" fill="${starFill}" stroke="currentColor" stroke-width="2">
            <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3Z" stroke-linejoin="round"/>
          </svg>
          <span>${city.name}</span>
          <span class="text-[#38BDF8]">${convertTemp(city.tempC)}°</span>
        </button>
        <button type="button" onclick="removeFavorite(${idx})" title="Remove" class="ml-0.5 rounded p-0.5 text-[#94A3B8] hover:bg-white/10 hover:text-red-400">×</button>
      </div>
    `;
  }).join('');
}

function updateFavStarButton() {
  const btn = document.getElementById('favToggleBtn');
  const icon = document.getElementById('favStarIcon');
  if (!state.currentCity) return;
  const exists = state.favorites.some(c => c.name.toLowerCase() === state.currentCity.name.toLowerCase());
  if (exists) {
    icon.setAttribute('fill', '#FBBF24');
    icon.setAttribute('stroke', '#FBBF24');
    btn.classList.add('border-[#FBBF24]/50', 'bg-[#FBBF24]/10');
  } else {
    icon.setAttribute('fill', 'none');
    icon.setAttribute('stroke', 'currentColor');
    btn.classList.remove('border-[#FBBF24]/50', 'bg-[#FBBF24]/10');
  }
}

window.selectFavorite = function(idx) {
  const city = state.favorites[idx];
  if (city) fetchWeatherForCity(city);
};

window.removeFavorite = function(idx) {
  const removed = state.favorites.splice(idx, 1)[0];
  saveFavorites();
  renderFavorites();
  updateFavStarButton();
  if (removed) showToast(`${removed.name} removed from Favorites`);
};

function toggleCurrentFavorite() {
  if (!state.currentCity) return;
  const idx = state.favorites.findIndex(c => c.name.toLowerCase() === state.currentCity.name.toLowerCase());
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
    showToast(`${state.currentCity.name} removed from Favorites`);
  } else {
    const tempC = state.weatherData?.current?.temperature_2m ?? 0;
    state.favorites.unshift({
      name: state.currentCity.name,
      country: state.currentCity.country,
      lat: state.currentCity.lat,
      lon: state.currentCity.lon,
      tempC: Math.round(tempC)
    });
    showToast(`${state.currentCity.name} added to Favorites`);
  }
  saveFavorites();
  renderFavorites();
  updateFavStarButton();
}

function renderWeather() {
  const data = state.weatherData;
  const city = state.currentCity;
  if (!data || !city) return;

  const cur = data.current;
  const [label, iconType] = getWeatherInfo(cur.weather_code);

  document.getElementById('cityName').textContent = city.name;
  document.getElementById('countryName').textContent = city.country || '';
  document.getElementById('heroTemp').textContent = `${convertTemp(cur.temperature_2m)}°`;
  document.getElementById('heroCondition').textContent = label;
  document.getElementById('feelsLikePill').textContent = `Feels like ${convertTemp(cur.apparent_temperature)}°`;
  document.getElementById('heroIcon').innerHTML = getWeatherSVG(iconType, true);

  // Update clothing advice
  const advice = getClothingAdvice(cur.temperature_2m, cur.weather_code, cur.wind_speed_10m);
  document.getElementById('clothingIcon').textContent = advice.icon;
  document.getElementById('clothingText').textContent = advice.text;

  // Update cached temp in favorites
  const fav = state.favorites.find(c => c.name.toLowerCase() === city.name.toLowerCase());
  if (fav) {
    fav.tempC = Math.round(cur.temperature_2m);
    saveFavorites();
  }
  renderFavorites();
  updateFavStarButton();

  // Date / Time
  const now = new Date();
  document.getElementById('currentDateTime').querySelector('span').textContent =
    now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) +
    ' • ' +
    now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  // UTC offset
  const offsetHrs = (data.utc_offset_seconds || 0) / 3600;
  const sign = offsetHrs >= 0 ? '+' : '-';
  const absHrs = String(Math.floor(Math.abs(offsetHrs))).padStart(2, '0');
  document.getElementById('utcOffset').querySelector('span').textContent = `UTC${sign}${absHrs}:00`;

  // Metrics
  document.getElementById('metricHumidity').textContent = Math.round(cur.relative_humidity_2m);
  document.getElementById('metricWind').textContent = Math.round(cur.wind_speed_10m);
  document.getElementById('windDir').textContent = getWindDirection(cur.wind_direction_10m);
  document.getElementById('metricPressure').textContent = Math.round(cur.pressure_msl);
  const visKm = data.hourly?.visibility?.[0] != null ? (data.hourly.visibility[0] / 1000).toFixed(0) : '10';
  document.getElementById('metricVisibility').textContent = visKm;

  // Hourly Forecast (next 12 hours)
  const hourlyList = document.getElementById('hourlyList');
  const nowHour = now.getHours();
  let startIdx = data.hourly.time.findIndex(t => Number(t.slice(11, 13)) === nowHour);
  if (startIdx < 0) startIdx = 0;

  let hourlyHTML = '';
  for (let i = 0; i < 12; i++) {
    const idx = startIdx + i;
    if (!data.hourly.time[idx]) break;
    const timeStr = i === 0 ? 'Now' : data.hourly.time[idx].slice(11, 16);
    const [, hIcon] = getWeatherInfo(data.hourly.weather_code[idx]);
    const temp = convertTemp(data.hourly.temperature_2m[idx]);
    const activeStyle = i === 0
      ? 'border-[#38BDF8]/60 bg-[#38BDF8]/15'
      : 'border-[#1F2937] bg-[#0B1120]/50';
    hourlyHTML += `
      <div class="flex min-w-[66px] flex-col items-center gap-2 rounded-xl border p-3 ${activeStyle}">
        <span class="text-[11px] font-medium ${i === 0 ? 'text-[#38BDF8]' : 'text-[#94A3B8]'}">${timeStr}</span>
        ${getWeatherSVG(hIcon, false)}
        <span class="text-sm font-bold text-[#F8FAFC]">${temp}°</span>
      </div>
    `;
  }
  hourlyList.innerHTML = hourlyHTML;

  // 5-Day Forecast
  const dailyList = document.getElementById('dailyList');
  let dailyHTML = '';
  for (let i = 0; i < 5; i++) {
    const dateStr = data.daily.time[i];
    if (!dateStr) break;
    const d = new Date(dateStr + 'T12:00:00');
    const dayName = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const [dLabel, dIcon] = getWeatherInfo(data.daily.weather_code[i]);
    const maxT = convertTemp(data.daily.temperature_2m_max[i]);
    const minT = convertTemp(data.daily.temperature_2m_min[i]);
    dailyHTML += `
      <div class="flex items-center justify-between px-2 py-3 text-sm">
        <span class="w-16 font-medium ${i === 0 ? 'text-[#38BDF8]' : 'text-[#F8FAFC]'}">${dayName}</span>
        <div class="flex flex-1 items-center gap-2.5 text-[#94A3B8]">
          ${getWeatherSVG(dIcon, false)}
          <span class="text-xs sm:text-sm">${dLabel}</span>
        </div>
        <div class="flex items-center gap-2.5 font-semibold">
          <span class="text-[#F8FAFC]">${maxT}°</span>
          <span class="text-[#94A3B8]">${minT}°</span>
        </div>
      </div>
    `;
  }
  dailyList.innerHTML = dailyHTML;

  // Daylight
  const sunrise = data.daily.sunrise?.[0]?.slice(11, 16) || '--:--';
  const sunset = data.daily.sunset?.[0]?.slice(11, 16) || '--:--';
  document.getElementById('sunriseTime').textContent = sunrise;
  document.getElementById('sunsetTime').textContent = sunset;

  if (sunrise !== '--:--' && sunset !== '--:--') {
    const [srH, srM] = sunrise.split(':').map(Number);
    const [ssH, ssM] = sunset.split(':').map(Number);
    const srMin = srH * 60 + srM;
    const ssMin = ssH * 60 + ssM;
    const totalMin = Math.max(ssMin - srMin, 1);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const pct = Math.min(100, Math.max(0, Math.round(((nowMin - srMin) / totalMin) * 100)));
    document.getElementById('daylightProgress').style.width = `${pct}%`;
    document.getElementById('daylightDot').style.left = `${pct}%`;
    document.getElementById('daylightElapsed').textContent = `${pct}% of daylight elapsed`;
    document.getElementById('daylightTotal').textContent = `${Math.floor(totalMin / 60)}h ${totalMin % 60}m total daylight`;
  }

  // AQI
  const aqiVal = state.aqiData?.current?.us_aqi ?? 28;
  let aqiStatus = 'Good';
  let badgeCls = 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400';
  if (aqiVal > 100) {
    aqiStatus = 'Poor';
    badgeCls = 'border-red-500/30 bg-red-500/15 text-red-400';
  } else if (aqiVal > 50) {
    aqiStatus = 'Moderate';
    badgeCls = 'border-amber-500/30 bg-amber-500/15 text-amber-400';
  }
  const badge = document.getElementById('aqiBadge');
  badge.className = `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badgeCls}`;
  badge.innerHTML = `<span class="h-1.5 w-1.5 rounded-full bg-current"></span>AQI: ${aqiStatus} (${aqiVal})`;
}

async function fetchWeatherForCity(city) {
  showError('');
  document.getElementById('loadingIndicator').classList.remove('hidden');
  try {
    const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,weather_code,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;
    const aUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=us_aqi`;

    const [wRes, aRes] = await Promise.all([fetch(wUrl), fetch(aUrl)]);
    if (!wRes.ok) throw new Error('Weather API error');
    state.weatherData = await wRes.json();
    state.aqiData = aRes.ok ? await aRes.json() : null;
    state.currentCity = city;
    renderWeather();
  } catch (err) {
    showError('Failed to fetch weather data. Please try again.');
  } finally {
    document.getElementById('loadingIndicator').classList.add('hidden');
  }
}

async function searchCity(query) {
  if (!query.trim()) return;
  showError('');
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      showError(`City "${query}" not found.`);
      return;
    }
    const r = data.results[0];
    await fetchWeatherForCity({ name: r.name, country: r.country || '', lat: r.latitude, lon: r.longitude });
  } catch {
    showError('Geocoding search failed.');
  }
}

// Event Listeners
document.getElementById('searchForm').addEventListener('submit', e => {
  e.preventDefault();
  searchCity(document.getElementById('cityInput').value);
});

document.getElementById('favToggleBtn').addEventListener('click', toggleCurrentFavorite);

document.getElementById('unitC').addEventListener('click', () => {
  state.unit = 'C';
  document.getElementById('unitC').className = 'h-full rounded-lg px-2.5 text-xs font-semibold transition bg-[#38BDF8]/20 text-[#38BDF8]';
  document.getElementById('unitF').className = 'h-full rounded-lg px-2.5 text-xs font-semibold transition text-[#94A3B8] hover:text-[#F8FAFC]';
  renderWeather();
});

document.getElementById('unitF').addEventListener('click', () => {
  state.unit = 'F';
  document.getElementById('unitF').className = 'h-full rounded-lg px-2.5 text-xs font-semibold transition bg-[#38BDF8]/20 text-[#38BDF8]';
  document.getElementById('unitC').className = 'h-full rounded-lg px-2.5 text-xs font-semibold transition text-[#94A3B8] hover:text-[#F8FAFC]';
  renderWeather();
});

document.getElementById('geoBtn').addEventListener('click', () => {
  if (!navigator.geolocation) {
    showError('Geolocation is not supported by your browser.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => fetchWeatherForCity({ name: 'My Location', country: 'Current Coordinates', lat: pos.coords.latitude, lon: pos.coords.longitude }),
    () => showError('Unable to retrieve your location.')
  );
});

// Init
renderFavorites();
fetchWeatherForCity(DEFAULT_FAVORITES[0]);