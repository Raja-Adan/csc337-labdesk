# CSC337 Labdesk

Adan Usman Raja · Fa23-bcs-010 · Variant 0

The final digit is 0, so the remainder after division by 4 is 0. Students borrow units of lab equipment. Pending and confirmed loans reserve stock. The API returns HTTP 409 when the requested quantity exceeds the remaining units.

## Run locally

Use Node.js 22 or 24 and npm. From the project root run the following commands.

```sh
npm ci
npm run setup
npm run build
npm start
```

Open http://localhost:3000. The setup command creates an ignored .env.local on first use and generates a random NextAuth secret. For development use npm run dev instead of building and starting.

Use student1 or staff1 with the password pass1234. These shared accounts are for assessment only. Choose an item under Equipment, request a loan, and open My loans to see its status. Try 999 units to verify rollback. Staff sign in to /staff. The API supports forward-only status updates via PATCH /api/v1/bookings/{id}/status with a staff bearer token and a JSON status field.

## Verification

```sh
npx playwright install chromium
npm test
curl -i -H "x-correlation-id: exam-Fa23-bcs-010" http://localhost:3000/api/health
```

Run tests after the production build. Playwright starts the server if needed. Set PW_CHANNEL to chrome to use installed Chrome. Each successful run adds a test loan. To start fresh, stop the local server and rename demo-data.json. The evidence directory contains screenshots and JSON logs. See [DECISIONS.md](DECISIONS.md) for rendering choices.

## API and hosting

The included /api/v1 routes implement the exam contract because no running midterm service was supplied. Local data lives in demo-data.json. Vercel uses temporary storage per function instance. Data can reset on cold starts or differ between instances. Use a durable external API for real multi-user use.

Import this repository into Vercel as a Next.js project. In project settings define API_BASE_URL as the public service origin followed by /api/v1, NEXTAUTH_URL as the public site origin, and NEXTAUTH_SECRET as an independently generated random secret. Redeploy after changing settings. When API_BASE_URL is absent on Vercel the client tries the deployment origin from VERCEL_URL. A protected deployment may reject this internal call. Confirm /api/health returns HTTP 200 and dependencies.api is up. An unreachable API yields HTTP 503.

The browser only receives the session role and account details. Server handlers read the backend token from the encrypted NextAuth cookie. The staff page checks the session role independently of middleware.