export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET to load the map settings." });
  }

  const token = process.env.MAPBOX_PUBLIC_TOKEN?.trim();

  if (!token?.startsWith("pk.")) {
    return res.status(503).json({
      error: "Set MAPBOX_PUBLIC_TOKEN to a public Mapbox token in Vercel."
    });
  }

  return res.status(200).json({ publicToken: token });
}