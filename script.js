'use strict';
const API_KEY = 'd52b6dd4e12649a5930172152261204';
const API_BASE = 'https://api.weatherapi.com/v1/current.json';

const searchInput    = document.getElementById('search-input');
const searchBtn      = document.getElementById('search-btn');
const searchError    = document.getElementById('search-error');
const cityChips      = document.querySelectorAll('.city-chip');

const placeholderState = document.getElementById('placeholder-state');
const loadingState     = document.getElementById('loading-state');
const weatherCard      = document.getElementById('weather-card');

// Hero fields
const elCityName      = document.getElementById('city-name');
const elRegionName    = document.getElementById('region-name');
const elLocalTime     = document.getElementById('local-time');
const elTempC         = document.getElementById('temp-c');
const elTempF         = document.getElementById('temp-f');
const elFeelsLikeC    = document.getElementById('feelslike-c');
const elFeelsLikeF    = document.getElementById('feelslike-f');
const elCondIcon      = document.getElementById('condition-icon');
const elCondText      = document.getElementById('condition-text');
const elUvIndex       = document.getElementById('uv-index');

// Stat fields
const elHumidity      = document.getElementById('humidity');
const elWindKph       = document.getElementById('wind-kph');
const elWindDir       = document.getElementById('wind-dir');
const elPressureMb    = document.getElementById('pressure-mb');
const elVisKm         = document.getElementById('vis-km');
const elCloud         = document.getElementById('cloud');
const elPrecipMm      = document.getElementById('precip-mm');
const elGustKph       = document.getElementById('gust-kph');
const elDewpointC     = document.getElementById('dewpoint-c');
const elWindchillC    = document.getElementById('windchill-c');
const elHeatindexC    = document.getElementById('heatindex-c');
const elCoords        = document.getElementById('coords');

const elLastUpdated   = document.getElementById('last-updated-time');
const elRawJson       = document.getElementById('raw-json');

let activeChip = null;

async function fetchWeather(location) {
  showLoading();
  hideError();

  try {
    const url = `${API_BASE}?key=${API_KEY}&q=${encodeURIComponent(location)}&aqi=no`;
    const res  = await fetch(url);
    const data = await res.json();

    if (!res.ok) {
      const msg = data?.error?.message || `HTTP error ${res.status}`;
      throw new Error(msg);
    }

    renderWeather(data);
  } catch (err) {
    showError(err.message || 'Failed to fetch weather data. Check your API key or city name.');
    showPlaceholder();
  }
}
function renderWeather(data) {
  const { location, current } = data;

  // Hero — location
  elCityName.textContent   = location.name;
  elRegionName.textContent = [location.region, location.country].filter(Boolean).join(', ');
  elLocalTime.textContent  = `⏱ ${location.localtime}`;

  // Temp
  elTempC.textContent       = Math.round(current.temp_c);
  elTempF.textContent       = Math.round(current.temp_f);
  elFeelsLikeC.textContent  = Math.round(current.feelslike_c);
  elFeelsLikeF.textContent  = Math.round(current.feelslike_f);

  // Condition
  elCondIcon.src    = `https:${current.condition.icon}`;
  elCondIcon.alt    = current.condition.text;
  elCondText.textContent = current.condition.text;

  // UV
  elUvIndex.textContent = current.uv ?? '—';

  // Stats
  elHumidity.textContent    = `${current.humidity}%`;
  elWindKph.textContent     = current.wind_kph;
  elWindDir.textContent     = current.wind_dir;
  elPressureMb.textContent  = current.pressure_mb;
  elVisKm.textContent       = current.vis_km;
  elCloud.textContent       = current.cloud;
  elPrecipMm.textContent    = `${current.precip_mm} mm`;
  elGustKph.textContent     = current.gust_kph;
  elDewpointC.textContent   = current.dewpoint_c ?? '—';
  elWindchillC.textContent  = current.windchill_c ?? '—';
  elHeatindexC.textContent  = current.heatindex_c ?? '—';
  elCoords.innerHTML        = `${location.lat}° N<br>${location.lon}° E`;

  // Last updated
  elLastUpdated.textContent = current.last_updated;

  // Raw JSON
  elRawJson.textContent = JSON.stringify(data, null, 2);

  showCard();
  coloriseBackground(current.condition.code, current.is_day);
}

function showLoading() {
  placeholderState.classList.add('hidden');
  weatherCard.classList.add('hidden');
  loadingState.classList.remove('hidden');
}

function showPlaceholder() {
  loadingState.classList.add('hidden');
  weatherCard.classList.add('hidden');
  placeholderState.classList.remove('hidden');
}

function showCard() {
  loadingState.classList.add('hidden');
  placeholderState.classList.add('hidden');
  weatherCard.classList.remove('hidden');
}

function showError(msg) {
  searchError.textContent = `⚠ ${msg}`;
  searchError.classList.remove('hidden');
}

function hideError() {
  searchError.classList.add('hidden');
}

searchBtn.addEventListener('click', () => {
  const q = searchInput.value.trim();
  if (!q) return;
  clearActiveChip();
  fetchWeather(q);
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchBtn.click();
});

cityChips.forEach(chip => {
  chip.addEventListener('click', () => {
    setActiveChip(chip);
    searchInput.value = '';
    fetchWeather(chip.dataset.city);
  });
});

function setActiveChip(chip) {
  clearActiveChip();
  chip.classList.add('active');
  activeChip = chip;
}

function clearActiveChip() {
  if (activeChip) {
    activeChip.classList.remove('active');
    activeChip = null;
  }
}

function coloriseBackground(conditionCode, isDay) {
  let hue = 210; // default cool blue
  if (conditionCode >= 1000 && conditionCode <= 1003) hue = isDay ? 42 : 220; // sunny/partly cloudy
  else if (conditionCode >= 1006 && conditionCode <= 1030) hue = 200; // overcast/misty
  else if (conditionCode >= 1063 && conditionCode <= 1201) hue = 200; // rain
  else if (conditionCode >= 1204 && conditionCode <= 1282) hue = 195; // snow/sleet
  else if (conditionCode >= 1273 && conditionCode <= 1282) hue = 260; // thunder
  particleHue = hue;
}

const canvas = document.getElementById('bg-canvas');
const ctx    = canvas.getContext('2d');
let W, H, particles = [], particleHue = 210;
const PARTICLE_COUNT = 90;

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

class Particle {
  constructor() { this.reset(true); }
  reset(init = false) {
    this.x   = Math.random() * W;
    this.y   = init ? Math.random() * H : H + 10;
    this.r   = Math.random() * 1.5 + 0.4;
    this.vx  = (Math.random() - 0.5) * 0.3;
    this.vy  = -(Math.random() * 0.6 + 0.1);
    this.op  = Math.random() * 0.5 + 0.1;
    this.dop = (Math.random() * 0.003 + 0.001) * (Math.random() < 0.5 ? 1 : -1);
  }
  update() {
    this.x  += this.vx;
    this.y  += this.vy;
    this.op += this.dop;
    if (this.op > 0.7 || this.op < 0.05) this.dop *= -1;
    if (this.y < -10) this.reset();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${particleHue}, 80%, 70%, ${this.op})`;
    ctx.fill();
  }
}

function initParticles() {
  particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
}

function animate() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animate);
}

window.addEventListener('resize', resize);
resize();
initParticles();
animate();
