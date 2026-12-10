module.exports = async function rent(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET for rental research." });
  }

  const address = req.query.address;
  if (
    typeof address !== "string" ||
    address.trim().length < 6 ||
    address.length > 200
  ) {
    return res.status(400).json({ error: "Enter a full US street address." });
  }

  const key = process.env.RENTCAST_API_KEY;
  if (!key) {
    return res.status(503).json({
      error: "RentCast is not configured for this deployment."
    });
  }

  const url = new URL("https://api.rentcast.io/v1/avm/rent/long-term");
  url.searchParams.set("address", address.trim());
  url.searchParams.set("compCount", "3");

  try {
    const response = await fetch(url, {
      headers: { "X-Api-Key": key, Accept: "application/json" },
      signal: AbortSignal.timeout(12000)
    });

    if (response.status === 404) {
      return res.status(404).json({
        error: "RentCast found no estimate for this address. Try another residential address."
      });
    }

    if (response.status === 429) {
      return res.status(429).json({
        error: "RentCast's request limit was reached. Check your plan before retrying."
      });
    }

    if (!response.ok) {
      return res.status(502).json({
        error: `RentCast returned HTTP ${response.status}. Check the key and subscription in your dashboard.`
      });
    }

    const data = await response.json();
    const comps = Array.isArray(data.comparables) ? data.comparables : [];

    // Cache successful repeat lookups briefly to conserve provider requests.
    res.setHeader("Cache-Control", "public, s-maxage=3600");

    return res.status(200).json({
      estimatedRent: data.rent ?? null,
      comparables: comps.slice(0, 3).map(comp => ({
        address: comp.formattedAddress ?? "Address unavailable",
        askingRent: comp.price ?? null,
        latitude: comp.latitude ?? null,
        longitude: comp.longitude ?? null
      }))
    });
  } catch {
    return res.status(503).json({
      error: "RentCast could not be reached. Please retry shortly."
    });
  }
};