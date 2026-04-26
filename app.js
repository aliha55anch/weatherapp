// ─────────────────────────────────────────────
//  1. CONFIG (API)
// ─────────────────────────────────────────────
const API_KEY = "5b4230f971144769bc372524262203";

const WEATHER_URL = "https://api.weatherapi.com/v1/current.json";
const SEARCH_URL  = "https://api.weatherapi.com/v1/search.json";


// ─────────────────────────────────────────────
//  2. HTML ELEMENTS
// ─────────────────────────────────────────────
const cityInput     = document.getElementById("cityInput");
const searchBtn     = document.getElementById("searchBtn");
const suggestionBox = document.getElementById("suggestionBox");

const weatherCard = document.getElementById("weatherCard");
const errorMsg    = document.getElementById("errorMsg");

const cityName    = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const condition   = document.getElementById("condition");
const temperature = document.getElementById("temperature");
const humidity    = document.getElementById("humidity");
const wind        = document.getElementById("wind");


// ─────────────────────────────────────────────
//  3. HELPER (DEBOUNCE)
// ─────────────────────────────────────────────
function debounce(fn, delay) {
  let timer;

  return function (...args) {
    clearTimeout(timer);

    timer = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}


// ─────────────────────────────────────────────
//  4. API FUNCTIONS
// ─────────────────────────────────────────────

// 🔍 Fetch city suggestions
function fetchSuggestions(query) {
  if (query.length < 2) {
    hideSuggestions();
    return;
  }

  const url = `${SEARCH_URL}?key=${API_KEY}&q=${query}`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      showSuggestions(data);
    })
    .catch(err => console.error(err));
}


// 🌦️ Fetch weather
function fetchWeather(city) {
  const url = `${WEATHER_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=yes`;

  fetch(url)
    .then(res => {
      if (!res.ok) throw new Error("City not found");
      return res.json();
    })
    .then(data => {
      showWeather(data);
    })
    .catch(() => {
      showError();
    });
}


// ─────────────────────────────────────────────
//  5. UI FUNCTIONS
// ─────────────────────────────────────────────

// Show suggestions dropdown
function showSuggestions(cities) {
  suggestionBox.innerHTML = "";

  if (cities.length === 0) {
    hideSuggestions();
    return;
  }

  cities.forEach(city => {
    const item = document.createElement("div");
    item.classList.add("suggestion-item");
    item.textContent = city.name + ", " + city.country;

    item.addEventListener("click", () => {
      cityInput.value = city.name;
      hideSuggestions();
      fetchWeather(city.name);
    });

    suggestionBox.appendChild(item);
  });

  suggestionBox.classList.remove("hidden");
}


// Hide suggestions
function hideSuggestions() {
  suggestionBox.classList.add("hidden");
  suggestionBox.innerHTML = "";
}


// Show weather data
function showWeather(data) {
  hideError();

  cityName.textContent    = data.location.name + ", " + data.location.country;
  condition.textContent   = data.current.condition.text;
  temperature.textContent = data.current.temp_c + "°C";
  humidity.textContent    = "Humidity: " + data.current.humidity + "%";
  wind.textContent        = "Wind: " + data.current.wind_kph + " kph";
  weatherIcon.src         = "https:" + data.current.condition.icon;

  weatherCard.classList.remove("hidden");
}


// Show error
function showError() {
  weatherCard.classList.add("hidden");
  errorMsg.classList.remove("hidden");
}


// Hide error
function hideError() {
  errorMsg.classList.add("hidden");
}


// ─────────────────────────────────────────────
//  6. EVENTS (USER ACTIONS)
// ─────────────────────────────────────────────

// Debounced version of suggestion fetch
const debouncedSearch = debounce(fetchSuggestions, 300);


// Typing in input
cityInput.addEventListener("input", () => {
  debouncedSearch(cityInput.value.trim());
});


// Button click
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();

  if (!city) return;

  hideSuggestions();
  fetchWeather(city);
});


// Press Enter
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});


// Click outside
document.addEventListener("click", (e) => {
  if (!cityInput.contains(e.target) && !suggestionBox.contains(e.target)) {
    hideSuggestions();
  }
});