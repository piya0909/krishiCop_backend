// Import Twilio using ES module syntax
import twilio from "twilio";

import { loadConfig } from "./app/common/helper/config.helper";
loadConfig();

// Read credentials from environment variables
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

// Initialize Twilio client
const client = twilio(accountSid, authToken);

async function createMessage() {
  const message = await client.messages.create({
    body: "Hello, there!",
    from: "whatsapp:+14155238886", // Twilio Sandbox number
    to: "whatsapp:+15005550006",   // Replace with verified WhatsApp number
  });

   console.log(message.body);
}

 createMessage();
