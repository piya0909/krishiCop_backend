
import fetch from "node-fetch";

const GROQ_API_KEY = process.env.GROQ_API_KEY!;

export const getCropGuidance = async (
  crops: string[],
  weather: any,
  soil: any
) => {
  if (!Array.isArray(crops) || crops.length === 0) {
    throw new Error("No crops provided");
  }

  const prompt = `You are an expert agricultural AI. Analyze these farming conditions and provide detailed guidance.

**Crops to analyze:** ${crops.join(", ")}

**Weather Conditions:**
- Temperature: ${weather?.temperature || "N/A"}°C
- Humidity: ${weather?.humidity || "N/A"}%
- Wind Speed: ${weather?.wind || "N/A"} m/s
- Conditions: ${weather?.conditions || "clear"}

**Soil Data:**
- Temperature: ${soil?.temperature || "N/A"}°C
- Moisture: ${soil?.moisture || "N/A"}
- Texture: ${soil?.texture || "N/A"}
- pH: ${soil?.ph || "7.0"}

Provide specific, actionable analysis for each crop based on these conditions.

Return ONLY a JSON array with this exact structure (no markdown, no explanation):
[
  {
    "crop": "crop name",
    "score": 0-100 number,
    "status": "Good" or "Moderate" or "Poor",
    "messages": ["specific observation 1", "specific observation 2"],
    "recommendation": "detailed farming recommendation"
  }
]`;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile", // Free, fast, powerful
        messages: [
          {
            role: "system",
            content: "You are an agricultural expert AI. Always return valid JSON arrays with accurate crop analysis. No markdown, no explanations, just JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.6,
        max_tokens: 1200,
        top_p: 1,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Groq API Error:", res.status, errorText);
      throw new Error(`Groq API returned ${res.status}: ${errorText}`);
    }

    const data = (await res.json()) as any;
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Invalid response format from Groq");
    }

    const content = data.choices[0].message.content.trim();
    console.log("Groq Response:", content);
    
    // Clean and extract JSON
    let jsonStr = content;
    
    // Remove markdown code blocks if present
    jsonStr = jsonStr.replace(/```json\s*/g, "").replace(/```\s*/g, "");
    
    // Find JSON array boundaries
    const start = jsonStr.indexOf("[");
    const end = jsonStr.lastIndexOf("]");
    
    if (start === -1 || end === -1) {
      throw new Error("No valid JSON array found in response");
    }

    const jsonContent = jsonStr.slice(start, end + 1);
    const parsed = JSON.parse(jsonContent);
    
    if (!Array.isArray(parsed)) {
      throw new Error("Response is not an array");
    }

    // Validate and normalize the response
    const normalized = parsed.map((item: any, index: number) => {
      if (!item.crop) {
        throw new Error(`Missing crop name at index ${index}`);
      }

      return {
        crop: String(item.crop),
        score: Math.min(100, Math.max(0, parseInt(item.score) || 50)),
        status: ["Good", "Moderate", "Poor"].includes(item.status) 
          ? item.status 
          : item.score >= 70 ? "Good" : item.score >= 50 ? "Moderate" : "Poor",
        messages: Array.isArray(item.messages) && item.messages.length >= 2
          ? item.messages.slice(0, 2).map(String)
          : ["Analysis completed", "Monitor crop conditions"],
        recommendation: item.recommendation 
          ? String(item.recommendation)
          : `Continue monitoring ${item.crop} and adjust based on conditions.`,
      };
    });

    console.log("Normalized Response:", JSON.stringify(normalized, null, 2));
    return normalized;

  } catch (error: any) {
    console.error("GROQ ERROR:", error.message);
    console.error("Full error:", error);
    throw new Error(`Crop guidance generation failed: ${error.message}`);
  }
};

export const getRecommendedCrops = async (
  weather: any,
  soil: any,
  farmSize?: number | Number | undefined, // in acres
  budget?: number | Number | undefined // in your currency
) => {
  const prompt = `You are an expert agricultural AI. Based on the given conditions, recommend the TOP 5 most profitable crops.

**Weather Conditions:**
- Temperature: ${weather?.temperature || "N/A"}°C
- Humidity: ${weather?.humidity || "N/A"}%
- Wind Speed: ${weather?.wind || "N/A"} m/s
- Conditions: ${weather?.conditions || "clear"}

**Soil Data:**
- Temperature: ${soil?.temperature || "N/A"}°C
- Moisture: ${soil?.moisture || "N/A"}
- Texture: ${soil?.texture || "N/A"}
- pH: ${soil?.ph || "7.0"}

**Farm Details:**
- Farm Size: ${farmSize || "N/A"} acres
- Budget: ${budget || "N/A"} INR

Consider:
1. Crops that thrive in these exact conditions
2. High profit potential
3. Suitability for the farm size and budget
4. Market demand
5. Growing season compatibility

Return ONLY a JSON array with TOP 5 recommended crops (no markdown, no explanation):
[
  {
    "crop": "crop name",
    "profitPotential": "High/Medium/Low",
    "estimatedROI": "percentage like 150%",
    "growingPeriod": "duration like 4-6 months",
    "initialInvestment": "amount needed to start",
    "reasons": ["reason 1 why this crop is perfect", "reason 2"],
    "suitabilityScore": 0-100 number
  }
]`;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are an agricultural economics expert. Provide accurate, profitable crop recommendations based on real farming conditions. Return only valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1500,
        top_p: 1,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Groq API Error:", res.status, errorText);
      throw new Error(`Groq API returned ${res.status}: ${errorText}`);
    }

    const data = (await res.json()) as any;
    const content = data.choices[0].message.content.trim();
    console.log("Groq Recommendations:", content);
    
    let jsonStr = content.replace(/```json\s*/g, "").replace(/```\s*/g, "");
    const start = jsonStr.indexOf("[");
    const end = jsonStr.lastIndexOf("]");
    
    if (start === -1 || end === -1) {
      throw new Error("No valid JSON array found in response");
    }

    const parsed = JSON.parse(jsonStr.slice(start, end + 1));
    
    return parsed.map((item: any) => ({
      crop: String(item.crop),
      profitPotential: ["High", "Medium", "Low"].includes(item.profitPotential) 
        ? item.profitPotential 
        : "Medium",
      estimatedROI: String(item.estimatedROI || "N/A"),
      growingPeriod: String(item.growingPeriod || "N/A"),
      initialInvestment: String(item.initialInvestment || "Varies"),
      reasons: Array.isArray(item.reasons) 
        ? item.reasons.slice(0, 2).map(String)
        : ["Suitable for current conditions", "Good market demand"],
      suitabilityScore: Math.min(100, Math.max(0, parseInt(item.suitabilityScore) || 75)),
    }));

  } catch (error: any) {
    console.error("GROQ RECOMMENDATION ERROR:", error.message);
    throw new Error(`Crop recommendation failed: ${error.message}`);
  }
};
