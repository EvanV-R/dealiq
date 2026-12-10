export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET to request the mortgage rate." });
  }

  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "The mortgage rate lookup is missing its FRED_API_KEY setting."
    });
  }

  const url = new URL("https://api.stlouisfed.org/fred/series/observations");
  url.search = new URLSearchParams({
    series_id: "MORTGAGE30US",
    api_key: apiKey,
    file_type: "json",
    sort_order: "desc",
    limit: "10"
  }).toString();

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      return res.status(502).json({
        error: "FRED could not complete the mortgage rate lookup.",
        providerStatus: response.status
      });
    }

    const data = await response.json();

    // FRED uses "." for missing values. Use the newest available rate.
    const latest = data.observations?.find(({ value }) =>
      typeof value === "string" &&
      value.trim() !== "" &&
      Number.isFinite(Number(value))
    );

    if (!latest) {
      return res.status(502).json({
        error: "FRED returned no recent mortgage rate."
      });
    }

    res.setHeader("Cache-Control", "public, s-maxage=3600");
    return res.status(200).json({
      rate: Number(latest.value),
      date: latest.date,
      unit: "percent",
      label: "US 30-year fixed mortgage average",
      source: "Freddie Mac via FRED"
    });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return res.status(504).json({
        error: "FRED took too long to respond. Please retry."
      });
    }

    return res.status(502).json({
      error: "The mortgage rate lookup is unavailable. Please retry."
    });
  }
}