# EasyKart with Easy

## Start on Windows

1. Install Node.js 24 and run MongoDB Community Server locally on port 27017. Compass lets you view the database. The MongoDB service must be running.
2. Extract the entire archive into a new folder. Double-click **Start-EasyKart.cmd**. The first run needs internet access to install packages. Keep the terminal open.
3. Wait for **EasyKart is ready**. Use the address printed on that line. The launcher tries http://127.0.0.1:5186/ first and automatically tries the next port if needed. The API gets its own free local port. Keep this one terminal open.
4. Sign up or sign in and save an address in **Addresses** for hands-free checkout. You can browse as a guest.

The launcher uses the existing local `easykart` database and adds 45 sample products only if the catalog is empty. A new port can require signing in again and allowing microphone access for that address.

### PowerShell

For a fresh copy, open the folder containing **Start-EasyKart.cmd**, then run `npm.cmd ci --include=dev` once. Run `npm.cmd run local` in just one terminal to start the app. After installation this also works inside `client` or `client/backend`. Press Ctrl+C in that terminal to stop both servers.

### If startup fails

- If you see **API port 5000 is already in use** or Vite has switched to 5174, press Ctrl+C in your EasyKart terminals. Run `npm.cmd run local` once. You can leave other applications running.
- If you see **Cannot connect to MongoDB**, press Win+R, enter `services.msc` and start **MongoDB Server** if you installed it as a Windows service. If you use a different database, check `MONGO_URI` in `client/backend/.env`. A Compass window is optional.
- To use your own development database, run `npm run setup` first and edit your private backend settings. A local database and a remote database can contain different accounts.

## Shop with Easy

### Talk directly on the homepage

1. If you already enabled the homepage microphone at this address, wait for **Listening…**. Otherwise, select **Hands-free** → **Enable voice** once and allow microphone access in your browser.
2. Say “Show me phones” directly. Easy opens the results, speaks the answer and listens for your next request. You can also say “Hi Easy” for a greeting.
3. When **Listening…** returns, try “Under twenty five thousand rupees” and “Open the cheapest”.

On future visits to the same address, the usual EasyKart intro plays first. Easy starts listening automatically when the homepage opens. Keep the page visible. You can speak without opening chat. Any speech the microphone picks up can become a request, including background conversation.

**Off** or “Stop listening” disables hands-free mode for future visits. Closing or minimizing the conversation pauses the mic for this visit. Choose **Resume mic** on the homepage to continue. The mic stops when you hide the tab. Returning to a visible homepage with chat closed restores listening if hands-free mode is still on.

**Ask Easy** also accepts typing and one-off microphone use. If your browser blocks speech or startup, check the microphone permission for this address and use **Try again** or **Play reply**. A different local port counts as a new address.

### Speak or type in six languages

The storefront and initial greeting start in English on every visit. Easy checks the language of each request. You can switch languages without changing a setting or saying “Hi Easy”. When you see **Listening…**, try any of these requests.

| Language | Ask for phones |
| --- | --- |
| English | Show me phones |
| Telugu | నాకు ఫోన్ కావాలి |
| Hindi | मुझे फ़ोन चाहिए |
| Tamil | எனக்கு போன் வேண்டும் |
| Malayalam | എനിക്ക് ഫോൺ വേണം |
| Kannada | ನನಗೆ ಫೋನ್ ಬೇಕು |

You can also type “Naku phone kavali” or “నాకు 20000 లోపు ఫోన్ కావాలి”. Easy uses the current catalog and can respond to common greetings and product requests in the detected language. Product names, some advice and checkout stay in English. Use English and the on-screen code to confirm an order. If your device has no matching voice, Easy can read the English reply instead.

On the deployed site, first microphone use downloads [Whisper Small](https://huggingface.co/onnx-community/whisper-small) and its runtime (around 270 MB) to your browser. The browser runs recognition in a worker and can cache the model. It takes a capable device with enough free memory. Wait for **Listening…** before speaking. Short phrases, accents and background noise can affect recognition. The transcript may show English search terms or another script.

With the Windows launcher, the local Node server downloads about 250 MB to `.easykart/speech` under your user profile. The development site sends clips of up to 12 seconds to that server. It processes clips in memory without saving recordings. Neither setup requires an API key. If the model is unavailable, Easy can switch to the browser’s English speech service, which may process audio online. Typing still works in all six languages.

### Find products by describing what you need

Say “Hi Easy” to hear “Hi, I’m Easy! How can I help you today?” You can also greet Easy and ask for an item in one sentence. If speech recognition writes “Hi Zee” or “Hey Izzy”, Easy can still understand the request.

- “I am looking for a phone” opens the available smartphones. Try “Under twenty five thousand rupees”, “Best battery”, then “Open the first one”.
- “I need something for listening to music” looks for audio products.
- “I need a laptop for college” or “Something for my home workout” shows related products.
- “Yes” can open a single item Easy has just offered to show. Checkout always requires a separate review and confirmation code.

Built-in matching uses common phrases, catalog details, and the current results. Battery comparisons use listed capacity. Camera comparisons use megapixels. Real performance can vary.

### Phones and computers

On smaller screens, Easy folds down when showing results. Use the up arrow in the header to read the full conversation. On a wide screen the panel sits alongside results. If browser audio is blocked, tap **Play reply**.

To preview the phone layout on Windows, open the site in Chrome, press F12, then Ctrl+Shift+M and set the viewport width to 390. The launcher runs on this computer. To use voice on a separate phone, deploy the app and API on HTTPS and allow microphone access on the phone.

### Find a gift

Easy opens a page with in-stock products, prices and a personal idea for each gift. For example, put a photo of a favourite day together in the wall frame. The built-in suggestions use catalog matches, the occasion, your budget and interests you mention. Try “No perfume”, “She loves music”, “More ideas”, “All interests” or “All budgets”. Close the chat to clear the conversation.

A product badge can say “Tomorrow” even when checkout estimates five days. Easy warns you when you mention tomorrow. Check delivery before ordering. Prices on the cards exclude checkout charges.

### Voice and text commands

| Say | What happens |
| --- | --- |
| “Hi Easy” | Easy greets you. |
| “Show me smart phones” | The matching products open on the search page. |
| “Under 25,000 rupees” | Results narrow to your budget. |
| “Open the second one” or “Open the cheapest” | EasyKart opens the product page. |
| “Tell me more” | Easy reads key features. |
| “Add it to my cart” | A signed-in customer adds one unit. |
| “Show my cart” then “Checkout” | See the total including shipping and tax. |
| “Use the first address” | Select a saved address. Enter new addresses in the checkout form. |
| “Cash on delivery” then “Review order” | Easy reads the cart and shows a four-digit confirmation code. |
| “Confirm order” followed by the digits on screen | Places a cash-on-delivery order in your EasyKart database. |
| “Cancel” before confirming | Discards the pending confirmation and keeps your cart. |

Review the products, total and address before confirming. The code expires after 90 seconds and is tied to that checkout review. It is a guard against accidental speech, not a substitute for signing in. The normal **Place Order** button also works. Check **My Orders** if a request is interrupted. The demo does not charge a card or send anything to a courier.

## Optional generative advice

Voice, gift ideas, search, cart and ordering work without a model key. For optional generative recommendations and comparisons, set `OPENAI_API_KEY` in `client/backend/.env` after the first startup, restart, sign in and enable **AI advice** inside Easy. The default model is `gpt-4.1-mini`. API usage can incur charges. Keep the key on the backend. Never add it to Vite, chat, source control or screenshots.

Try “Which of these phones should I consider for photography and why?” The Express route passes the question, current product identifiers and limited catalog details to the OpenAI Responses API. For gifts, the app first filters by availability, budget and stated interests. The model can recommend products from that shortlist. Built-in suggestions still work if the service is unavailable. The server accepts a text answer and known product IDs only. Product cards and checkout use database prices. Generative answers can be wrong. The model cannot place orders. Turn AI advice off to use built-in commands only.

Voice requires a supported browser on localhost or HTTPS. Keep personal details, login information and payment data out of voice and chat. Use text if speech is unsupported or microphone permission is denied.

## Developer setup

EasyKart runs a React storefront in `client` and an Express API in `client/backend`. Use Node.js 22.12+ or 24, npm and MongoDB. The commands below work in PowerShell from the project root.

### Separate frontend and backend terminals

1. Start MongoDB on port 27017 or prepare a separate development database.
2. Open the folder containing this README in VS Code. In the terminal, run the following commands.

   ```sh
   npm ci
   npm run setup
   ```

   Setup creates `client/backend/.env` with a new random JWT secret and a local database URL. It keeps an existing file unchanged. For a remote development database, edit `MONGO_URI` before running the next commands.

3. Load the example catalog and start the API.

   ```sh
   npm run seed
   npm run server
   ```

   The seed command inserts missing products by slug and keeps existing products. The sample catalog has 45 products. Leave this terminal running.

4. Once the API reports that it is ready, open a second terminal in the project root and run `npm run dev`. Use the URL printed by Vite, usually [the storefront](http://localhost:5173). Register an account, search for a product and test checkout with cash on delivery. The [API status page](http://localhost:5000/) should report a successful start.

If the catalog fails to load, verify the backend is running and the database URL is correct. The dev server proxies `/api` to port 5000. Set `VITE_API_URL` in `client/.env.local` to specify a different API URL including the `/api` suffix, then restart Vite.

## Checks

- Run `npm run lint`, `npm test` and `npm run build` at the root.
- To include the API integration tests in PowerShell, set `$env:TEST_MONGO_URI = "mongodb://127.0.0.1:27017/easykart_test"` before running `npm test`. These tests use a unique temporary database on local MongoDB, then drop that database.
- For a local production preview, set `$env:VITE_API_URL = "/api"` before running `npm run build` and `npm run preview`. Keep the API running. Without an override the production build uses the project's original Render API.

## Deployment and credentials

Replace the previously committed MongoDB password and JWT signing secret before deploying. The previous values remain in Git history. Keep all secrets in backend environment settings. Rotating the JWT secret will require users to sign in again.

Deploy the backend and frontend together. The API now requires a bearer token for account operations and checks the admin role for management routes. Registration creates a customer. Use an existing admin account or assign the admin role to a trusted account in your own development database.

Open `/admin` to sign in and reach the dashboard with an admin account. The production storefront shows a labeled sample catalog to signed-out visitors if the live catalog is slow or offline. The live response replaces it automatically, or you can select **Retry**. Sign-in, administration and checkout always use the backend.

On Render, the server retries failed initial MongoDB connections after 30 seconds. Check `/api/assistant/status` for the database connection flag. While it is false, the root and database routes return HTTP 503. Sign-ins, admin changes and orders are never queued during an outage. Check `/api/products` for live inventory before accepting orders.

- Backend root is `client/backend`. Install with `npm ci`, start with `npm start`, and set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`. Use the exact storefront origin for `CLIENT_URL` with no trailing slash.
- Frontend root is `client`. Install with `npm ci`, build with `npm run build`, and publish `dist`. Set `VITE_API_URL` to the deployed API URL including `/api`. Vite includes this value in the browser bundle. Never put private keys in Vite variables.

## Scope

Cash on delivery creates an order with payment pending. The online option records a pending demo order and does not collect money. Google sign-in and password reset emails are unconfigured. This is a development project. Test stock management, concurrent orders and any payment provider separately before accepting live transactions.
