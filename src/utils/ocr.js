const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export const extractReceiptData = async (base64Image) => {
  const base64Data = base64Image.includes(",")
    ? base64Image.split(",")[1]
    : base64Image;

  const mediaType = base64Image.includes("data:image/png") ? "image/png" : "image/jpeg";

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: base64Data },
            },
            {
              type: "text",
              text: `Analyze this receipt image and extract information. Return ONLY a valid JSON object with these fields:
{
  "productName": "main product or store name",
  "store": "store/retailer name",
  "price": numeric value only (no currency symbol),
  "currency": "₹" or "$" or appropriate symbol,
  "purchaseDate": "YYYY-MM-DD format",
  "category": one of [Electronics, Appliances, Computers, Furniture, Clothing, Food & Grocery, Health & Beauty, Sports, Books, Other],
  "warrantyMonths": numeric months if mentioned else 12,
  "notes": "any other relevant details",
  "extractedText": "brief summary of receipt content"
}
If a field is not found, use sensible defaults. Return only the JSON, no markdown.`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.content[0]?.text || "{}";

  try {
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return { productName: "Unknown Product", store: "Unknown Store", price: 0, category: "Other" };
  }
};