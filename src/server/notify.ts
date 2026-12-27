import "server-only";

export const telegramReady = Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

/** Sends a message to the shop owner on Telegram. "off" means Telegram is not set up. */
export async function notifyOwner(message: string): Promise<"sent" | "off" | "failed"> {
  if (!telegramReady) return "off";
  try {
    const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: message.slice(0, 4000) }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Telegram refused the message, status", res.status);
    return res.ok ? "sent" : "failed";
  } catch {
    console.error("Telegram could not be reached");
    return "failed";
  }
}
