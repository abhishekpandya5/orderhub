# OrderHub web client

A JavaScript React workspace for OrderHub's Express and PostgreSQL API. Uses Vite, Tailwind CSS v4, React Router, Axios, Redux Toolkit, React Redux, Zod, Lucide React and Sonner. See [the API plan](../FRONTEND_PLAN.md) and [learning guide](LEARNING_GUIDE.md).

## Start locally

Use Node 24 and npm in both terminals. With nvm run `nvm use 24`. Use an existing configured backend or prepare PostgreSQL and a backend-only environment from backend/.env.example. Configure PGHOST, PGPORT, PGUSER, PGDATABASE, PGPASSWORD and a private JWT_SECRET of 64 hex characters. Keep existing secrets in place. **Only for a new empty database**, point psql at that database with PG environment variables and apply the five SQL files in numerical order from the repository root.

```sh
for file in backend/migrations/*.sql; do psql -v ON_ERROR_STOP=1 -f "$file" || break; done
```

From the repository root in terminal one, with backend/.env configured, run

```sh
cd backend
npm ci
npm run dev
```

Check http://127.0.0.1:3000/ready for database readiness. In another terminal from the repository root run

```sh
cd frontend
npm ci
cp -n .env.example .env
npm run dev
```

Open the URL Vite prints (normally http://localhost:5173). VITE_API_BASE_URL defaults to /api/v1. Vite proxies /api to http://127.0.0.1:3000. To override that upstream use `API_TARGET=http://127.0.0.1:4000 npm run dev`. Restart after changes. All VITE_ values are public. Keep secrets out of this project.

## Workflows

- Register with a name, email and 15–128 character password. Sign in separately. The API registers customers only. An existing administrator account provisioned by the database operator is required for management.
- Admins can add a category in Products, then create, inspect, edit and delete products. Use Inventory to set an absolute quantity. Products referenced by orders cannot be deleted. The stock form rechecks the quantity before saving, but a concurrent update between read and write can still win.
- Customers can browse products, add active products to an order and review their own orders. Admins can inspect all orders. Only admins see inventory. Stock conflicts appear at checkout. No currency is specified, so amounts use two decimal places without a symbol.
- Dashboard counts reflect permissions. No low-stock threshold, status transitions, payments, refunds, order cancellation or reporting endpoints exist. Category maintenance beyond creation is outside this UI.

## Source map

- src/app contains the router, Redux store and providers. src/layouts holds the auth and workspace shells. src/components contains controls, dialogs and tables.
- src/features groups auth, dashboard, products, inventory and orders. Feature services use src/api/axios.js and src/config/env.js. Reads share Redux results. Mutations use explicit service calls and refresh or invalidate dependent reads.
- src/hooks handles cancellable reads, URL lists and controlled Zod forms. src/utils formats server dates and amounts. test.js covers validation, cart logic and reducer behavior.
- Bearer tokens live in module memory only. Redux holds the user. Focus and periodic checks call /auth/me. Reloading or opening a new tab requires signing in again. Local sign-out clears memory and cached data. Issued tokens remain valid until expiry (30 minutes). The backend has no refresh or revocation endpoint. Protect the page from injected scripts and serve over HTTPS.

## Verify and deploy

```sh
npm run lint
npm test
npm run build
npm run preview
```

Serve dist/ as static assets. Proxy /api to Express before falling back to index.html for browser routes. Preserve Authorization and use HTTPS. Preview is for local inspection. Never automatically replay a failed write. Check order history if a request times out.
