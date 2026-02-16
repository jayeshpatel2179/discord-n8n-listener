import { Client, GatewayIntentBits, Partials } from "discord.js";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

client.once("ready", () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  try {
    // Ignore bot messages
    if (message.author.bot) return;

    // Only accept DMs
    if (message.channel.type !== 1) return;

    console.log("📩 Message received:", message.content);

    // Send data to n8n webhook
    await axios.post(process.env.N8N_WEBHOOK_URL, {
      message_id: message.id,
      content: message.content,
      author: {
        id: message.author.id,
        username: message.author.username
      },
      channel_id: message.channel.id,
      timestamp: message.createdTimestamp
    });

    console.log("✅ Forwarded to n8n");

  } catch (error) {
    console.error("❌ Error forwarding message:", error.message);
  }
});

client.login(process.env.DISCORD_BOT_TOKEN);
