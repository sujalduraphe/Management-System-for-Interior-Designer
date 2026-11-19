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

module.exports = { lookupPincode };
