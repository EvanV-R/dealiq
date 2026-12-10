module.exports = async function geocode(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET to look up an address." });
  }

  const address = req.query.address;

  if (typeof address !== "string" || address.trim().length < 6 || address.length > 200) {
    return res.status(400).json({
      error: "Enter a US street address with a city and state."
    });
  }

  const url = new URL(
    "https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress"
  );

  url.search = new URLSearchParams({
    address: address.trim(),
    benchmark: "Public_AR_Current",
    vintage: "Current_Current",
    format: "json"
  }).toString();

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      return res.status(502).json({
        error: "Census could not complete the lookup. Try again shortly."
      });
    }

    const data = await response.json();
    const match = data.result?.addressMatches?.[0];

    if (!match) {
      return res.status(404).json({
        error: "No matching address found. Check the street, city, state, and ZIP."
      });
    }

    const tract = match.geographies?.["Census Tracts"]?.[0];

    return res.status(200).json({
      address: match.matchedAddress,
      latitude: match.coordinates?.y,
      longitude: match.coordinates?.x,
      tract: tract?.GEOID ?? null
    });
  } catch {
    return res.status(503).json({
      error: "The Census service is taking too long or is unavailable. Please retry."
    });
  }
};