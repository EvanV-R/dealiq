async function fetchReviewWithBackup(url, options) {
  const firstResponse = await fetch(url, options);

  // OpenRouter already handles provider errors using the models list.
  if (!firstResponse.ok) return firstResponse;

  // Read a copy so the existing handler can still read the original.
  const firstData = await firstResponse.clone().json();
  const firstText = firstData.choices?.[0]?.message?.content;

  if (typeof firstText === "string" && firstText.trim()) {
    return firstResponse;
  }

  // A successful response with empty content needs an explicit second try.
  const payload = JSON.parse(options.body);
  const servedProvider = firstData.model?.split("/")[0];
  const backup = payload.models?.find(
    model => model.split("/")[0] !== servedProvider
  );

  if (!servedProvider || !backup || options.signal.aborted) {
    return firstResponse;
  }

  const { models, ...backupPayload } = payload;
  backupPayload.model = backup;

  try {
    const secondResponse = await fetch(url, {
      ...options,
      body: JSON.stringify(backupPayload)
    });

    if (!secondResponse.ok) return firstResponse;

    const secondData = await secondResponse.clone().json();
    const secondText = secondData.choices?.[0]?.message?.content;

    if (typeof secondText === "string" && secondText.trim()) {
      return secondResponse;
    }
  } catch {
    // The original empty response still triggers the labeled calculator summary.
  }

  return firstResponse;
}
module.exports = async function review(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: "Use the Generate AI review button to submit a scenario."
    });
  }

  const scenario = req.body;

  // Accept the same scenario that index.html builds in readScenario().
  const limits = {
    price: [1, 1000000000],
    rent: [0, 10000000],
    expenses: [0, 100000000],
    vacancy: [0, 100],
    down: [0.01, 100],
    rate: [0, 50],
    term: [1, 50],
    closing: [0, 100000000]
  };

  const inputs = {};

  for (const [name, [min, max]] of Object.entries(limits)) {
    const value = scenario?.inputs?.[name];

    if (!Number.isFinite(value) || value < min || value > max) {
      return res.status(400).json({
        error: `Check the ${name} assumption and try again.`
      });
    }

    inputs[name] = value;
  }

  if (!Number.isInteger(inputs.term)) {
    return res.status(400).json({
      error: "Enter the loan term in whole years."
    });
  }

  const rentReduction = scenario.rentReduction;

  if (!Number.isFinite(rentReduction) || rentReduction < 0 || rentReduction > 50) {
    return res.status(400).json({
      error: "Enter a downside rent reduction between 0% and 50%."
    });
  }

  // Only send the expected numeric fields to the model.
  const deal = { inputs, rentReduction };

  for (const side of ["base", "downside"]) {
    deal[side] = {};

    for (const metric of ["noi", "debt", "cash", "cap", "coc"]) {
      const value = scenario[side]?.[metric];

      if (!Number.isFinite(value)) {
        return res.status(400).json({
          error: "Calculate both scenarios before requesting a review."
        });
      }

      deal[side][metric] = value;
    }
  }

  const key = process.env.OPENROUTER_API_KEY?.trim();

  if (!key) {
    return res.status(503).json({
      error: "AI review is unavailable because the OpenRouter key is missing."
    });
  }

  try {
    const response = await fetchReviewWithBackup(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        signal: AbortSignal.timeout(50000),
        body: JSON.stringify({
         models: [
  "google/gemma-4-31b-it:free",
  "liquid/lfm-3-1.7b:free"
],
max_tokens: 1200,
          messages: [
            {
              role: "system",
              content: [
                "Write a brief rental-property review for a real estate student.",
                "Write exactly three short sentences, under 75 words total, in plain English.",
                "First, compare base and downside annual cash flow in dollars.",
                "Then explain one risk using the supplied assumptions.",
                "Finish with one specific question the student should investigate.",
                "Rent is total monthly rent for all units. Expenses are annual.",
                "NOI is annual net operating income. Debt is annual debt service.",
                "Cash is annual cash flow after debt service.",
                "Cap and coc are percentages. Down is the down payment percentage.",
                "A 100% down payment means an all-cash purchase.",
                "Use the supplied results. Round dollar figures to whole dollars.",
                "Do not invent listings, market rents, lender quotes, or property facts."
              ].join(" ")
            },
            {
              role: "user",
              content: JSON.stringify(deal)
            }
          ]
        })
      }
    );

    if (response.status === 429) {
      return res.status(429).json({
        error: "The free AI service has reached a request limit. Try again later."
      });
    }

    if (response.status === 401 || response.status === 403) {
      return res.status(503).json({
        error: "OpenRouter rejected the DealIQ key. Check its Vercel setting."
      });
    }

    if (!response.ok) {
      const details = await response.json().catch(() => null);
      const message = details?.error?.message;

      console.error("OpenRouter review request failed", {
        status: response.status,
        message: typeof message === "string"
          ? message.slice(0, 300)
          : "No error details returned"
      });

      return res.status(502).json({
        error: `OpenRouter returned HTTP ${response.status}. Check the DealIQ runtime log for details.`
      });
    }

    const data = await response.json();
    const message = data.choices?.[0]?.message?.content;

    if (typeof message !== "string" || !message.trim()) {
      console.warn("OpenRouter returned no review text", {
        model: data.model,
        finishReason: data.choices?.[0]?.finish_reason,
        completionTokens: data.usage?.completion_tokens
      });

      const dollars = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      });

      const summary = [
        "Calculator summary (AI review unavailable)",
        `Base annual cash flow is ${dollars.format(deal.base.cash)}. ` +
          `With a ${rentReduction}% rent reduction, annual cash flow is ` +
          `${dollars.format(deal.downside.cash)}.`,
        "Question to investigate: What do recent signed leases support " +
          "for monthly rent across all units?"
      ].join("\n\n");

      return res.status(200).json({ review: summary });
    }

    return res.status(200).json({ review: message.trim() });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return res.status(504).json({
        error: "The AI review took too long. Please try again."
      });
    }

    return res.status(502).json({
      error: "DealIQ could not reach OpenRouter. Please try again later."
    });
  }
};
