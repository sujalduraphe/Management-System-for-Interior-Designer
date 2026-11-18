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

// GET /api/external/pincode/:pincode  -> India Post API, used to auto-fill city/state on address forms
const lookupPincode = async (req, res) => {
  const { pincode } = req.params;
  if (!/^\d{6}$/.test(pincode)) {
    res.status(400);
    throw new Error("Pincode must be 6 digits");
  }

  const [result] = await fetchJson(`https://api.postalpincode.in/pincode/${pincode}`, res);
  if (result?.Status !== "Success" || !result.PostOffice?.length) {
    res.status(404);
    throw new Error("No location found for this pincode");
  }

  const first = result.PostOffice[0];
  res.json({
    pincode,
    city: first.District,
    state: first.State,
    country: first.Country,
    areas: result.PostOffice.map((office) => office.Name),
  });
};

// GET /api/external/currency?amount=500000&from=INR&to=USD  -> Frankfurter (ECB rates), for NRI / foreign clients
const convertCurrency = async (req, res) => {
  const amount = Number(req.query.amount || 1);
  const from = (req.query.from || "INR").toUpperCase();
  const to = (req.query.to || "USD").toUpperCase();
  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || Number.isNaN(amount)) {
    res.status(400);
    throw new Error("Use a numeric amount and 3-letter currency codes");
  }

  const data = await fetchJson(`https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`, res);
  const rate = data.rates?.[to];
  if (!rate) {
    res.status(404);
    throw new Error(`No rate available for ${from} to ${to}`);
  }
  res.json({ from, to, amount, rate, converted: Math.round(amount * rate * 100) / 100, date: data.date });
};

// GET /api/external/currencies -> list of supported currency codes
const listCurrencies = async (req, res) => {
  const data = await fetchJson("https://api.frankfurter.dev/v1/currencies", res);
  res.json(data);
};

module.exports = { lookupPincode, convertCurrency, listCurrencies };
