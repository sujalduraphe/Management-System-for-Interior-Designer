const TIMEOUT_MS = 8000;

const fetchJson = async (url, res, options = {}) => {
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), ...options });
  } catch (error) {
    res.status(502);
    throw new Error(`External service unreachable: ${error.message}`);
  }
  if (!response.ok) {
    res.status(502);
    throw new Error(`External service responded with ${response.status}`);
  }
  return response.json();
};

const WEATHER_CODES = [
  [0, "Clear sky"],
  [3, "Partly cloudy"],
  [48, "Fog"],
  [57, "Drizzle"],
  [67, "Rain"],
  [77, "Snow"],
  [82, "Rain showers"],
  [86, "Snow showers"],
  [99, "Thunderstorm"],
];

const describeWeather = (code) => (WEATHER_CODES.find(([max]) => code <= max) || [0, "Unknown"])[1];

// GET /api/external/weather
const getSiteWeather = async (req, res) => {
  const location = (req.query.location || "").trim();
  if (!location) {
    res.status(400);
    throw new Error("Project has no location");
  }

  const parts = location.split(",").map((p) => p.trim()).filter(Boolean);
  const candidates = [...new Set([location, ...parts.reverse()])];
  let place = null;
  for (const name of candidates) {
    const geo = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`, res);
    if (geo.results?.length) {
      place = geo.results[0];
      break;
    }
  }
  if (!place) {
    res.status(404);
    throw new Error(`Could not find "${location}" on the map`);
  }

  const daily = "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max";
  const data = await fetchJson(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&daily=${daily}&timezone=auto&forecast_days=7`,
    res
  );

  const days = data.daily.time.map((date, i) => ({
    date,
    weather: describeWeather(data.daily.weather_code[i]),
    max: Math.round(data.daily.temperature_2m_max[i]),
    min: Math.round(data.daily.temperature_2m_min[i]),
    rainChance: data.daily.precipitation_probability_max[i] ?? 0,
  }));

  res.json({ place: [place.name, place.admin1].filter(Boolean).join(", "), days });
};

const PALETTE_MODES = ["monochrome", "analogic", "complement", "analogic-complement", "triad", "quad"];

// GET /api/external/palette
const getColorPalette = async (req, res) => {
  const hex = String(req.query.hex || "").replace("#", "");
  const mode = req.query.mode || "analogic";
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
    res.status(400);
    throw new Error("Pick a valid colour");
  }
  if (!PALETTE_MODES.includes(mode)) {
    res.status(400);
    throw new Error("Unknown palette type");
  }

  const data = await fetchJson(`https://www.thecolorapi.com/scheme?hex=${hex}&mode=${mode}&count=5&format=json`, res);
  if (!Array.isArray(data.colors) || data.colors.length === 0) {
    res.status(502);
    throw new Error("Colour service returned no colours");
  }

  res.json({ colors: data.colors.map((c) => ({ hex: c.hex.value, name: c.name.value })) });
};

module.exports = { getSiteWeather, getColorPalette };
