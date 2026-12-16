# bhakti: BhaktiGuru home page + Razorpay on Vercel

This is the BhaktiGuru 3D temple home page (`/`) and its "Founding Member" Razorpay
checkout, ported from `BhaktiGuru/VedicScan-v1` (CRA frontend + Express backend) into a
single **Next.js** app. Vercel deploys the page and the payment API together.

```
app/
  page.jsx                              → /  (temple home page)
  [slug]/page.jsx                       → /privacy /terms /refund /disclaimer /cookies /data-deletion
  api/supporters/order/route.js         → POST  create Razorpay order
  api/supporters/verify/route.js        → POST  verify Checkout signature, mark paid
  api/supporters/leaderboard/route.js   → GET   public leaderboard
  api/supporters/webhooks/razorpay/route.js → POST  Razorpay webhook (backup confirmation)
src/
  views/            TempleHome + LegalPage (client components)
  temple/, landing/ the home page sections, CSS, Three.js world (unchanged from the original)
  server/           MongoDB connection, Supporter model, Razorpay client, service logic
  legal/*.md        legal documents
public/assets/      images + video used by the page
```

## How a payment works

1. Visitor fills the Founding Member dialog → `POST /api/supporters/order`.
   The server validates the amount (₹11 to ₹1,00,000), saves a `created` row in MongoDB
   and creates a Razorpay order for exactly that amount.
2. The browser opens Razorpay Checkout with the order id and the **public** key id.
3. After paying, Checkout returns `order_id | payment_id | signature` → `POST /api/supporters/verify`.
   The server checks the HMAC signature with your **secret** key and marks the row `paid`.
4. The Razorpay webhook (`payment.captured`) does the same thing as a backup, in case the
   visitor closed the tab. Both paths are idempotent. `refund.processed` (full refund)
   removes the row from the leaderboard.

The key secret and webhook secret never reach the browser.

---

## Run locally

```bash
cd /Users/shivam/MY-PROJECT/bhakti
npm install
# edit .env.local: put in MONGODB_URI and your Razorpay TEST keys
npm run dev               # http://localhost:3000
npm run check:razorpay    # offline signature-verification check (6 PASS)
```

---

## Deploy to Vercel: step by step

### Step 1: Create a MongoDB Atlas database (free)

Vercel has no database of its own for this, and `localhost` Mongo won't be reachable.

1. Go to <https://cloud.mongodb.com>, sign up, and **Create** a free **M0** cluster.
   Pick region **Mumbai (ap-south-1)** if offered (closest to Vercel's `bom1`).
2. **Database Access** → Add New Database User → username + strong password
   (role: *Read and write to any database*).
3. **Network Access** → Add IP Address → **Allow access from anywhere** (`0.0.0.0/0`).
   Vercel functions have no fixed IPs, so this is required.
4. **Connect** → *Drivers* → copy the connection string, put your password in it, and add a
   database name before the `?`:
   ```
   mongodb+srv://bhakti:<PASSWORD>@cluster0.abcde.mongodb.net/bhakti?retryWrites=true&w=majority
   ```
   This is your `MONGODB_URI`.

> You can point this at the same database the old Express backend used. The
> `supporters` collection and fields are identical, so existing supporters carry over.

### Step 2: Get Razorpay API keys

1. Log in at <https://dashboard.razorpay.com>.
2. Switch the toggle at the top to **Test Mode** first.
3. **Account & Settings → API Keys → Generate Key**. Copy:
   - `Key Id` (starts `rzp_test_`) → `RAZORPAY_KEY_ID`
   - `Key Secret` → `RAZORPAY_KEY_SECRET` (shown only once; save it)

### Step 3: Push the code to GitHub

```bash
cd /Users/shivam/MY-PROJECT/bhakti
git init
git add .
git commit -m "BhaktiGuru home page + Razorpay on Next.js"
# create an empty PRIVATE repo on github.com (e.g. bhakti), then:
git remote add origin https://github.com/<your-username>/bhakti.git
git branch -M main
git push -u origin main
```

`.env.local` is in `.gitignore`, so your secrets are not pushed.

### Step 4: Import the project in Vercel

1. Go to <https://vercel.com/new> and sign in with GitHub.
2. **Import** the `bhakti` repo.
3. Framework preset: **Next.js** (auto-detected). Leave Root Directory, build command and
   output directory at their defaults.
4. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `MONGODB_URI` | your Atlas string from Step 1 |
   | `RAZORPAY_KEY_ID` | `rzp_test_…` |
   | `RAZORPAY_KEY_SECRET` | the test key secret |
   | `RAZORPAY_WEBHOOK_SECRET` | any long random string; you'll type the same one in Step 6 (e.g. run `openssl rand -hex 32`) |

   Do **not** set `NEXT_PUBLIC_BACKEND_URL`. Empty means "use this site's own `/api`".
5. Click **Deploy**. After about 1–2 minutes you get a URL like `https://bhakti-xyz.vercel.app`.

### Step 5 (recommended): Put the functions in Mumbai

Vercel → your project → **Settings → Functions → Function Region** → choose
**Mumbai, India (bom1)**, then **Deployments → ⋯ → Redeploy**.
This puts the API next to Razorpay and your Atlas cluster, so checkout is faster.

### Step 6: Add the Razorpay webhook

1. Razorpay Dashboard (still Test Mode) → **Account & Settings → Webhooks → + Add New Webhook**.
2. **Webhook URL:** `https://<your-vercel-domain>/api/supporters/webhooks/razorpay`
3. **Secret:** exactly the same value as `RAZORPAY_WEBHOOK_SECRET` in Vercel.
4. **Active events:** tick `payment.captured`, `payment.failed`, `refund.processed`.
5. Save.

### Step 7: Test a payment (test mode, no real money)

1. Open your Vercel URL. Wait about 10 s for the dialog, or click **Founding Member**.
2. Pick ₹51, enter a name and email, tick "Show my name", click **Contribute**.
3. In Razorpay Checkout use a test method, for example:
   - **UPI:** `success@razorpay`
   - **Card:** `4111 1111 1111 1111`, any future expiry, any CVV, OTP from the test page
4. You should see **"Dhanyavaad!"**, and your name appears under **Founding Supporters**.
5. Check:
   - Razorpay → **Transactions → Payments**: the payment is *Captured*.
   - Razorpay → **Webhooks → your webhook**: deliveries show **200**.
   - Atlas → Browse Collections → `bhakti.supporters`: the row has `status: "paid"`.
   - Vercel → **Logs** (or Observability): no errors from `/api/supporters/*`.

Quick API checks from a terminal:
```bash
curl https://<your-domain>/api/supporters/leaderboard
# → {"success":true,...,"data":{"open":true,...}}   ("open": false means the keys are missing)
```

### Step 8: Custom domain (optional, needed before going live)

Vercel → project → **Settings → Domains** → add `bhaktiguru.in` (or yours) and set the DNS
records Vercel shows at your registrar. Then:
- add env var `NEXT_PUBLIC_SITE_URL=https://bhaktiguru.in` (used for share-preview images), and redeploy;
- update the webhook URL in Razorpay to the new domain.

### Step 9: Go live with real payments

1. Razorpay must **activate** your account (KYC: business details, bank account, PAN).
   During review they check your website, so these pages must be live on your domain:
   `/terms`, `/privacy`, `/refund`, plus a contact email (in the footer). These pages are
   already included. Review the text in `src/legal/*.md` first, since it mentions the
   company name and app subscriptions.
2. Once activated, switch the Razorpay dashboard to **Live Mode**:
   - **API Keys → Generate Key** → new `rzp_live_…` id + secret.
   - **Webhooks → Add** the same URL and events again (live mode has its own webhooks),
     with a **new** secret.
3. Vercel → **Settings → Environment Variables** → edit the **Production** values of
   `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` to the live ones.
   (Keep the test keys on the *Preview* environment so preview deploys stay in test mode.)
4. **Redeploy** (env var changes only take effect on a new deployment).
5. Make one real ₹11 payment and refund it from the Razorpay dashboard. The leaderboard
   should drop it after the `refund.processed` webhook.

---

## Things to know

- **Changing amounts:** keep `src/landing/config.js → SUPPORT` and
  `src/server/constants.js` in sync (the server value is the one enforced).
- **Rate limiting:** the API allows 10 order/verify calls per minute per IP per warm
  function instance. For a strict global limit, add a rule in Vercel → **Firewall**.
- **Closing contributions:** remove `RAZORPAY_KEY_ID`/`SECRET` in Vercel and redeploy.
  The dialog then says contributions aren't open yet.
- **Hiding a name:** set `nameHidden: true` on that row in Atlas. It still counts but shows
  as anonymous.
- **Asset size:** `public/assets` is ~31 MB (mostly `temple/flight.mp4`). Vercel serves it
  from its CDN; the cache headers are in `next.config.mjs`.
