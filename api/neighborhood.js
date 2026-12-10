module.exports = async function neighborhood(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET for neighborhood research." });
  }

  const tract = req.query.tract;

  if (typeof tract !== "string" || !/^\d{11}$/.test(tract)) {
    return res.status(400).json({ error: "A valid 11-digit census tract is required." });
  }

  const key = process.env.CENSUS_API_KEY;
  if (!key) {
    return res.status(503).json({ error: "The Census key is missing from this deployment." });
  }

  // An 11-digit tract ID contains state, county, and tract codes.
  // Keep them as strings so leading zeros are preserved.
  const state = tract.slice(0, 2);
  const county = tract.slice(2, 5);
  const tractCode = tract.slice(5);

  const url = new URL("https://api.census.gov/data/2023/acs/acs5");
  url.searchParams.set("get", "NAME,B25064_001E");
  url.searchParams.set("for", `tract:${tractCode}`);
  url.searchParams.set("in", `state:${state} county:${county}`);
  url.searchParams.set("key", key);

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000)
    });

    if (response.status === 204) {
      return res.status(404).json({ error: "No ACS data was returned for this tract." });
    }

    if (!response.ok) {
      return res.status(502).json({
        error: `Census returned HTTP ${response.status}. Check the activated key and retry.`
      });
    }

    const rows = await response.json();
    if (!Array.isArray(rows) || !Array.isArray(rows[0]) || !Array.isArray(rows[1])) {
      return res.status(404).json({ error: "No ACS estimate was returned for this tract." });
    }

    const headers = rows[0];
    const values = rows[1];
    const rawRent = values[headers.indexOf("B25064_001E")];

    // Census can return negative placeholder codes for missing estimates.
    const medianRent = Number(rawRent);
    if (rawRent == null || rawRent === "" || !Number.isFinite(medianRent) || medianRent <= 0) {
      return res.status(404).json({ error: "Census has no usable rent estimate for this tract." });
    }

    res.setHeader("Cache-Control", "public, s-maxage=86400");
    return res.status(200).json({
      area: values[headers.indexOf("NAME")],
      medianRent,
      period: "2019–2023"
    });
  } catch {
    return res.status(503).json({
      error: "The Census rent lookup could not finish. Check the key or retry shortly."
    });
  }
};