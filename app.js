const form = document.querySelector("#weather-form");
const cityInput = document.querySelector("#city-input");
const apiKeyInput = document.querySelector("#api-key-input");
const searchButton = document.querySelector("#search-button");
const loadingState = document.querySelector("#loading-state");
const errorState = document.querySelector("#error-state");
const errorMessage = document.querySelector("#error-message");
const emptyState = document.querySelector("#empty-state");
const weatherCard = document.querySelector("#weather-card");

const weatherFields = {
  location: document.querySelector("#location-name"),
  description: document.querySelector("#weather-description"),
  icon: document.querySelector("#weather-icon"),
  temperature: document.querySelector("#temperature"),
  feelsLike: document.querySelector("#feels-like"),
  date: document.querySelector("#weather-date"),
  humidity: document.querySelector("#humidity"),
  windSpeed: document.querySelector("#wind-speed"),
  sunrise: document.querySelector("#sunrise"),
  sunset: document.querySelector("#sunset"),
};

function showState(state) {
  loadingState.hidden = state !== "loading";
  errorState.hidden = state !== "error";
  emptyState.hidden = state !== "empty";
  weatherCard.hidden = state !== "weather";
}

function formatTime(unixTime, timezoneOffset) {
  const localTime = new Date((unixTime + timezoneOffset) * 1000);
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(localTime);
}

function formatDate(unixTime, timezoneOffset) {
  const localTime = new Date((unixTime + timezoneOffset) * 1000);
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(localTime);
}

function displayWeather(data) {
  const condition = data.weather && data.weather[0];
  if (!condition || !data.main || !data.wind || !data.sys) {
    throw new Error("The weather service returned incomplete data. Please try again.");
  }

  const timezoneOffset = Number(data.timezone) || 0;
  const city = [data.name, data.sys.country].filter(Boolean).join(", ");

  weatherFields.location.textContent = city;
  weatherFields.description.textContent = condition.description || condition.main;
  weatherFields.icon.src = `https://openweathermap.org/img/wn/${encodeURIComponent(condition.icon)}@2x.png`;
  weatherFields.icon.alt = condition.description
    ? `${condition.description} icon`
    : `${condition.main} icon`;
  weatherFields.temperature.textContent = `${Math.round(data.main.temp)}°`;
  weatherFields.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
  weatherFields.date.textContent = formatDate(data.dt, timezoneOffset);
  weatherFields.humidity.textContent = `${data.main.humidity}%`;
  weatherFields.windSpeed.textContent = `${data.wind.speed} m/s`;
  weatherFields.sunrise.textContent = formatTime(data.sys.sunrise, timezoneOffset);
  weatherFields.sunset.textContent = formatTime(data.sys.sunset, timezoneOffset);
}

function getErrorMessage(status, responseMessage) {
  if (status === 401) {
    return "That API key was not accepted. Check the key and try again.";
  }
  if (status === 404) {
    return "We couldn't find that city. Check the spelling and try again.";
  }
  if (status === 429) {
    return "The weather service is receiving too many requests. Please wait a moment and retry.";
  }
  if (status >= 500) {
    return "The weather service is temporarily unavailable. Please try again shortly.";
  }
  return responseMessage || "We couldn't load the weather. Please try again.";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  const apiKey = apiKeyInput.value.trim();

  if (!city || !apiKey) {
    errorMessage.textContent = "Enter both a city and your OpenWeatherMap API key.";
    showState("error");
    return;
  }

  searchButton.disabled = true;
  searchButton.querySelector("span:first-child").textContent = "Loading...";
  errorMessage.textContent = "";
  showState("loading");

  try {
    const params = new URLSearchParams({
      q: city,
      appid: apiKey,
      units: "metric",
    });
    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?${params}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(getErrorMessage(response.status, data.message));
    }

    displayWeather(data);
    showState("weather");
  } catch (error) {
    errorMessage.textContent = error instanceof TypeError
      ? "Couldn't connect to the weather service. Check your internet connection and try again."
      : error.message || "Something went wrong while loading the weather. Please try again.";
    showState("error");
  } finally {
    searchButton.disabled = false;
    searchButton.querySelector("span:first-child").textContent = "Get weather";
  }
});
