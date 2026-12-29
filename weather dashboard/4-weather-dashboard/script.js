const statusEl = document.getElementById("status");
const now = document.getElementById("now");
const days = document.getElementById("days");

function weather(code) {
  if (code === 0) return ["☀️", "Clear"];
  if (code <= 3) return ["⛅", "Cloudy"];
  if (code <= 48) return ["🌫️", "Fog"];
  if (code <= 67) return ["🌧️", "Rain"];
  if (code <= 77) return ["❄️", "Snow"];
  if (code <= 82) return ["🌦️", "Showers"];
  if (code <= 86) return ["❄️", "Snow showers"];
  return ["⛈️", "Thunderstorm"];
}

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not load data. Try again.");
  return res.json();
}

async function load(city) {
  statusEl.textContent = "Loading...";
  now.innerHTML = days.innerHTML = "";
  try {
    const geo = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city)}`);
    if (!geo.results) throw new Error("City not found. Check the spelling.");
    const { latitude, longitude, name, country } = geo.results[0];
    const data = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`);

    const [icon, text] = weather(data.current.weather_code);
    now.innerHTML = `<div class="card"><h2>${name}, ${country || ""}</h2>
      <p class="big">${icon} ${data.current.temperature_2m}°C</p><p>${text}</p></div>`;

    const d = data.daily;
    days.innerHTML = d.time.map((date, i) => {
      const [ic, tx] = weather(d.weather_code[i]);
      const day = new Date(date + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
      return `<div class="card"><b>${day}</b><p class="big">${ic}</p><p>${tx}</p>
        <p>${d.temperature_2m_max[i]}° / ${d.temperature_2m_min[i]}°</p></div>`;
    }).join("");
    statusEl.textContent = "";
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

document.getElementById("form").onsubmit = e => {
  e.preventDefault();
  load(document.getElementById("city").value.trim());
};
load("Chennai");
