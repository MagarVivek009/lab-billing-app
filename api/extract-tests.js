export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { imageBase64, mimeType } = req.body;

    // Send to Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inline_data: {
                    mime_type: mimeType || "image/jpeg",
                    data: imageBase64,
                  },
                },
                {
                  text: `This is a doctor's prescription. Extract all blood test or lab test names mentioned. 
                  
                  Important rules:
                  - Treat each line in the prescription as one test — do not split a single line into multiple tests
                  - If multiple test names are written together on one line, return them as one combined entry exactly as written
                  - Only extract test names, ignore doctor name, patient name, date, medications, and other non-test content
                  - Return ONLY a JSON array of test names, nothing else
                  - Only extract pathology tests (blood, urine, stool). Ignore radiology tests (USG, X-Ray, MRI, CT Scan),    medications,  and doctor instructions.
                  Example: ["CBC", "T3 T4 TSH", "HbA1C", "FBS"]
                  If no tests found, return an empty array: []`,
                },
              ],
            },
          ],
        }),
      },
    );

    const data = await response.json();
    if (!data.candidates || data.candidates.length === 0) {
      console.error("No candidates in response:", JSON.stringify(data));
      return res.status(500).json({ error: "Gemini returned no results" });
    }
    // Extract the text response from Gemini
    const text = data.candidates[0].content.parts[0].text;

    // Clean and parse the JSON array
    const cleaned = text.replace(/```json|```/g, "").trim();
    const tests = JSON.parse(cleaned);

    return res.status(200).json({ tests });
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ error: "Failed to extract tests" });
  }
}
