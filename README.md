# Hobe

A clothes shop with an admin panel, made with Next.js and React.

## Run it on your computer

```
npm install
npm run dev
```

Shop: http://localhost:3000. Admin: http://localhost:3000/admin

The name and password of the test admin are in `.env.local`. If that file is missing, copy `.env.example` to `.env.local` and choose a password with at least 8 characters.

Products, orders, messages and uploaded photos are saved in the `data` folder. Back it up if you use the shop from this computer. Delete it to start again with the 15 example products.

## The admin panel

- **Today**: new orders, sales per day, sizes that run low.
- **Orders**: change the status, call or WhatsApp the customer, print a slip. Cancelling an order puts counted stock back.
- **Products**: add, edit, hide or delete. A saved product is in the shop right away. The stock number is per size, for all colours together.
- **Messages**: what people wrote on the Contact page.
- **Settings**: delivery charge, free delivery, contact details and the shop colour.

## Put it on Vercel

1. Put this folder in a GitHub repository. `.env.local` and `data` stay on your computer.
2. In Vercel choose Add New > Project and pick the repository.
3. In the project open Storage and add **Upstash for Redis** (it has a free plan). It fills in `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Without it nobody can order, because Vercel keeps no files.
4. In Settings > Environment Variables add `ADMIN_USER` and a new, long `ADMIN_PASSWORD`. Do not reuse the test password.
5. Deploy again, open `/admin` and place one test order.

The online shop starts with the example products. Products added on your computer are not copied to it. Vercel's free Hobby plan is for non-commercial use, so read their terms before you sell.

## A Telegram message for each order (optional)

1. In Telegram write to @BotFather, send `/newbot` and copy the token into `TELEGRAM_BOT_TOKEN`.
2. Send your new bot any message, then open `https://api.telegram.org/bot<token>/getUpdates` and copy the number after `"chat":{"id":` into `TELEGRAM_CHAT_ID`.
3. Restart the site, or deploy again on Vercel.

## The chat

Without any key it finds products by colour, size, age, price and type, answers questions about delivery and payment, and looks up orders. It understands English, Bangla and Banglish. With `GEMINI_API_KEY` it can talk more freely. If Gemini fails, the built-in answers take over. Phone numbers are removed before a message goes to Gemini.
