const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

function describeWeather(code) {
    if (code === 0) {
        return "Clear sky";
    } else if (code <= 3) {
        return "Partly cloudy";
    } else if (code === 45 || code === 48) {
        return "Foggy";
    } else if (code >= 51 && code <= 57) {
        return "Drizzle";
    } else if (code >= 61 && code <= 67) {
        return "Rain";
    } else if (code >= 71 && code <= 77) {
        return "Snow";
    } else if (code >= 80 && code <= 82) {
        return "Rain showers";
    } else if (code === 85 || code === 86) {
        return "Snow showers";
    } else if (code >= 95) {
        return "Thunderstorm";
    }
    return "Unknown conditions";
}

function toFahrenheit(celsius) {
    return celsius * 9 / 5 + 32;
}

class WeatherNow extends HTMLElement {
    static get observedAttributes() {
        return ["units"];
    }

    constructor() {
        super();
        this.isLoading = false;
        this.temperatureC = null;
        this.daily = null;
        this.handleRefreshClick = this.handleRefreshClick.bind(this);
    }

    connectedCallback() {
        if (!this.status) {
            this.buildInterface();
        }
        this.refreshButton.addEventListener("click", this.handleRefreshClick);
        this.loadWeather();
    }

    disconnectedCallback() {
        this.refreshButton.removeEventListener("click", this.handleRefreshClick);
    }

    attributeChangedCallback() {
        this.showTemperature();
        this.showForecast();
    }

    buildInterface() {
        const fragment = document.createDocumentFragment();

        const heading = document.createElement("h3");
        heading.textContent = "Weather right now in " + this.getAttribute("city");

        this.temperature = document.createElement("p");
        this.temperature.className = "weather-temp";

        this.conditions = document.createElement("p");
        this.conditions.className = "weather-conditions";

        this.updated = document.createElement("p");
        this.updated.className = "weather-updated";

        this.forecastHeading = document.createElement("h4");
        this.forecastHeading.textContent = "5-day forecast";

        this.forecastList = document.createElement("ul");
        this.forecastList.className = "weather-forecast";

        this.refreshButton = document.createElement("button");
        this.refreshButton.type = "button";
        this.refreshButton.textContent = "Check again";

        this.status = document.createElement("p");
        this.status.className = "weather-status";
        this.status.setAttribute("role", "status");

        fragment.appendChild(heading);
        fragment.appendChild(this.temperature);
        fragment.appendChild(this.conditions);
        fragment.appendChild(this.updated);
        fragment.appendChild(this.forecastHeading);
        fragment.appendChild(this.forecastList);
        fragment.appendChild(this.refreshButton);
        fragment.appendChild(this.status);
        this.appendChild(fragment);
    }

    formatTemperature(celsius) {
        if (this.getAttribute("units") === "celsius") {
            return Math.round(celsius) + "°C";
        }
        return Math.round(toFahrenheit(celsius)) + "°F";
    }

    showTemperature() {
        if (!this.temperature || this.temperatureC === null) {
            return;
        }
        this.temperature.textContent = this.formatTemperature(this.temperatureC);
    }

    showForecast() {
        if (!this.forecastList || this.daily === null) {
            return;
        }
        this.forecastList.textContent = "";
        for (let i = 0; i < this.daily.time.length; i++) {
            const item = document.createElement("li");
            const day = new Date(this.daily.time[i] + "T00:00");
            const dayName = day.toLocaleDateString("en-US", { weekday: "short" });
            item.textContent = dayName + ": " + describeWeather(this.daily.weather_code[i]) +
                ", high " + this.formatTemperature(this.daily.temperature_2m_max[i]) +
                ", low " + this.formatTemperature(this.daily.temperature_2m_min[i]);
            this.forecastList.appendChild(item);
        }
    }

    handleRefreshClick() {
        if (this.isLoading) {
            return;
        }
        this.loadWeather();
    }

    async loadWeather() {
        const city = this.getAttribute("city");
        this.isLoading = true;
        this.setAttribute("aria-busy", "true");
        this.refreshButton.textContent = "Checking the weather";
        this.status.textContent = "Loading the current weather in " + city + "...";

        const url = new URL(WEATHER_API_URL);
        url.searchParams.set("latitude", this.getAttribute("latitude"));
        url.searchParams.set("longitude", this.getAttribute("longitude"));
        url.searchParams.set("current", "temperature_2m,weather_code");
        url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min");
        url.searchParams.set("forecast_days", "5");
        url.searchParams.set("timezone", "auto");

        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
            if (!response.ok) {
                throw new Error("Weather request failed with status " + response.status);
            }

            const data = await response.json();
            const temp = data?.current?.temperature_2m;
            const code = data?.current?.weather_code;
            const time = data?.current?.time;

            if (typeof temp !== "number" || typeof code !== "number" || typeof time !== "string") {
                throw new Error("Weather data was missing or in the wrong format");
            }

            const daily = data?.daily;
            if (!Array.isArray(daily?.time) || !Array.isArray(daily?.weather_code) ||
                !Array.isArray(daily?.temperature_2m_max) || !Array.isArray(daily?.temperature_2m_min)) {
                throw new Error("Forecast data was missing or in the wrong format");
            }

            this.temperatureC = temp;
            this.showTemperature();
            this.conditions.textContent = describeWeather(code);
            this.updated.textContent = "Last updated " + time.slice(11) + " local time in " + city;
            this.daily = daily;
            this.showForecast();
            this.status.textContent = "Weather loaded for " + city + ".";
        } catch (error) {
            console.error(error);
            this.status.textContent = "Sorry, couldn't load the weather. Check your connection and select Check again.";
        } finally {
            this.isLoading = false;
            this.removeAttribute("aria-busy");
            this.refreshButton.textContent = "Check again";
        }
    }
}

customElements.define("weather-now", WeatherNow);

// Page control: switch between Fahrenheit and Celsius and remember the choice
const weatherCard = document.querySelector("weather-now");
const unitsToggle = document.querySelector("#units-toggle");
const UNITS_KEY = "hw6-weather-units";

function getSavedUnits() {
    try {
        const savedUnits = localStorage.getItem(UNITS_KEY);
        if (savedUnits === "fahrenheit" || savedUnits === "celsius") {
            return savedUnits;
        }
        return "fahrenheit";
    } catch (error) {
        console.warn("Could not read the saved units. Using Fahrenheit.", error);
        return "fahrenheit";
    }
}

function saveUnits(units) {
    try {
        localStorage.setItem(UNITS_KEY, units);
    } catch (error) {
        console.warn("Could not save the units. The toggle still works on this page.", error);
    }
}

function updateUnitsLabel() {
    if (weatherCard.getAttribute("units") === "celsius") {
        unitsToggle.textContent = "Show °F";
    } else {
        unitsToggle.textContent = "Show °C";
    }
}

function applyUnits(units) {
    weatherCard.setAttribute("units", units);
    updateUnitsLabel();
}

if (weatherCard !== null && unitsToggle !== null) {
    applyUnits(getSavedUnits());
    unitsToggle.hidden = false;
    unitsToggle.addEventListener("click", function () {
        let newUnits;
        if (weatherCard.getAttribute("units") === "celsius") {
            newUnits = "fahrenheit";
        } else {
            newUnits = "celsius";
        }
        applyUnits(newUnits);
        saveUnits(newUnits);
    });
}