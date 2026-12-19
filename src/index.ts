import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const token = process.env.SLACK_BOT_TOKEN!;
const signingSecret = process.env.SLACK_SIGNING_SECRET!;
const channelId = process.env.CHANNEL_ID!;

const app = new App({
  token,
  signingSecret,
});
const botUserId = (await app.client.auth.test()).user_id;
app.message(async ({ message, say }) => {
  if (!("text" in message) || !message.text) return;
  const mentioned = message.text.includes(`<@${botUserId}>`);
  const random = /\bchoose random\b/i.test(
    message.text.replace(`<@${botUserId}>`, ""),
  );
  const askwhoami = /\bwho am i\??/i.test(
    message.text.replace(`<@${botUserId}>`, ""),
  );
  if (mentioned && askwhoami) {
    await say({
      text: `You are the greatest human in the this channel!!`,
      thread_ts: message.ts,
    });
  } else if (mentioned && random) {
    const randomnum = Math.floor(Math.random() * 10);
    await say({
      text: `${randomnum}`,
      thread_ts: message.ts,
    });
  }
});
(app.event("member_joined_channel", async ({ event, client, logger }) => {
  if (event.channel === channelId) {
    logger.info("MEMBER_JOINED_CHANNEL EVENT RECEIVED!");
    await client.chat.postMessage({
      channel: event.channel,
      text: `Welcome <@${event.user}> to my nest! I hope you find it familiar and useful!`,
    });
  }
}),
  (async () => {
    const port = Number(process.env.PORT) || 3000;

    await app.start(port);

    app.logger.info(`El-Qulzmy core is running on port ${port}!`);
  })());
