import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || "whatsapp:+14155238886";

const client = accountSid && authToken ? twilio(accountSid, authToken) : null;

const formatPhoneNumber = (phone: string): string => {
  if (!phone) return "whatsapp:+15005550006";
  if (phone.startsWith("whatsapp:")) return phone;
  const cleaned = phone.replace(/^\+?/, "");
  return `whatsapp:+${cleaned}`;
};

export const sendCropRecommendations = async (
  farmerPhone: string,
  farmerName: string,
  recommendations: any
) => {
  const bodyText = `Hi ${farmerName},\n\nHere are your crop recommendations:\n${typeof recommendations === "string" ? recommendations : JSON.stringify(recommendations, null, 2)}`;
  if (!client) {
    console.log("Twilio client not initialized. Message:", bodyText);
    return { success: true, mock: true, bodyText };
  }
  const to = formatPhoneNumber(farmerPhone);
  const message = await client.messages.create({
    body: bodyText,
    from: fromNumber,
    to,
  });
  return message;
};

export const sendWeatherAlert = async (
  farmerPhone: string,
  farmerName: string,
  weather: any,
  affectedCrops: string[]
) => {
  const bodyText = `Alert for ${farmerName}!\nWeather: ${typeof weather === "string" ? weather : JSON.stringify(weather)}\nAffected Crops: ${affectedCrops.join(", ")}`;
  if (!client) {
    console.log("Twilio client not initialized. Message:", bodyText);
    return { success: true, mock: true, bodyText };
  }
  const to = formatPhoneNumber(farmerPhone);
  const message = await client.messages.create({
    body: bodyText,
    from: fromNumber,
    to,
  });
  return message;
};

export const sendDailyCropUpdate = async (
  farmerPhone: string,
  farmerName: string,
  guidance: any
) => {
  const bodyText = `Daily Update for ${farmerName}:\n${typeof guidance === "string" ? guidance : JSON.stringify(guidance, null, 2)}`;
  if (!client) {
    console.log("Twilio client not initialized. Message:", bodyText);
    return { success: true, mock: true, bodyText };
  }
  const to = formatPhoneNumber(farmerPhone);
  const message = await client.messages.create({
    body: bodyText,
    from: fromNumber,
    to,
  });
  return message;
};
