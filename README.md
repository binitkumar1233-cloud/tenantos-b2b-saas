# TenantOS: Multi-Tenant B2B SaaS

TenantOS is a multi-tenant B2B SaaS app built with the MERN stack (MongoDB, Express, React, Node.js). Many companies (tenants) use the same code, but each company has its own subdomain, its own database, its own branding, its own roles and its own billing.

## Features

- **Tenant detection:** the company is found from the subdomain (for example `company-a.localhost`) using a master database.
- **Data separation:** every company has its own MongoDB database (database-per-tenant, using one Mongoose connection with `useDb`).
- **Dynamic theming:** each company has its own logo and colour. The same React code shows different branding through React Context and a CSS variable.
- **Login and security:** JWT login with bcrypt passwords. A token from one company is blocked on another company.
- **Roles and permissions (RBAC):** built-in roles (admin, manager, viewer) with permission strings, checked by Express middleware.
- **Custom roles:** admins can create and delete roles and pick permissions for each role.
- **Team management:** admins can invite users, with a temporary password, and change roles.
- **Feature flags:** each company can turn features (invites, analytics) on and off.
- **Permission-based menu:** menu links (Team, Roles, Settings, Billing) show only if the user has the permission.
- **Metered billing:** every API request of a company on the metered plan is counted. The Billing page shows usage and estimated cost.
- **Billing sync job:** a `node-cron` job runs every 2 minutes and sends new usage to the billing provider. A Sync now button does it on demand.

## Tech stack

- Frontend: React (Vite), React Context
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Auth: JWT, bcryptjs
- Jobs: node-cron
- Billing: Stripe-style metered billing (simulated mode, see below)

## How multi-tenancy works

1. The browser opens a company address such as `http://company-a.localhost:5173`.
2. The API reads the subdomain from `req.hostname` and looks up the company in the master database (`tenantos`).
3. The company record holds the database name, colour, logo, feature flags and billing data.
4. Users, roles and other company data are stored in that company's own database, so one company can never read another company's data.
5. The JWT contains the company name. If it does not match the address, the API answers 403.

## Project structure

```
tenantos/
  client/          React app (Vite)
    src/
      App.jsx        login, permission-based menu
      ThemeContext.jsx
      Users.jsx, Roles.jsx, Features.jsx, Billing.jsx
  server/          Express API
    index.js         routes and cron schedule
    db.js            per-company database models
    rbac.js          roles and permissions
    billing.js       billing provider (Stripe or simulated)
    seed.js          creates the sample companies
    middleware/      tenant, auth, permission, usage
    models/          Tenant, user, role
    routes/          auth, users, roles, features, billing
    jobs/            syncUsage (billing sync)
```

## Setup

You need Node.js and MongoDB (running locally).

1. Install packages:
   ```
   cd server
   npm install
   cd ../client
   npm install
   ```
2. Create `server/.env`:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/tenantos
   PORT=5000
   JWT_SECRET=choose-a-long-secret
   ```
   Optional: `BILLING_CRON` (default `*/2 * * * *`), and `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` for real Stripe test mode.
3. Create the sample companies:
   ```
   cd server
   node seed.js
   ```
4. Start the API and the client in two terminals:
   ```
   cd server
   node index.js
   ```
   ```
   cd client
   npm run dev
   ```
5. Open `http://company-a.localhost:5173` and `http://company-b.localhost:5173`. Plain `localhost` shows "Company not found".

## API

All routes except `/api/tenant` and `/api/auth/*` need a login token.

| Method | Route | What it does | Permission |
|---|---|---|---|
| GET | /api/tenant | Company name, colour and logo | none |
| POST | /api/auth/register | Create an account | none |
| POST | /api/auth/login | Log in, returns a token | none |
| GET | /api/me | Current user and permissions | logged in |
| GET | /api/users | List team members | users:read |
| PATCH | /api/users/:id | Change a user's role | users:update |
| POST | /api/users/invite | Invite a user | users:invite |
| GET | /api/roles | Built-in and custom roles | users:read |
| POST | /api/roles | Create a custom role | roles:manage |
| DELETE | /api/roles/:id | Delete a custom role | roles:manage |
| GET | /api/features | Feature flags | logged in |
| PATCH | /api/features | Change feature flags | settings:edit |
| GET | /api/billing | Plan, usage and cost | billing:edit |
| POST | /api/billing/subscribe | Start the metered plan | billing:edit |
| POST | /api/billing/cancel | Cancel the plan | billing:edit |
| POST | /api/billing/sync | Send unreported usage now | billing:edit |

## Roles

| Role | Permissions |
|---|---|
| admin | users:read, users:update, users:invite, roles:manage, billing:edit, settings:edit |
| manager | users:read |
| viewer | users:read |
| custom roles | any mix of the permissions above |

## Billing

Each request of a company on the metered plan adds 1 to its usage counter in the master database. The cron job sends only the difference between "counted" and "already sent" to the billing provider, then updates the sent number. If sending fails, the number is not updated, so the next run tries again.

Stripe is invite-only in India, so the project runs in **simulated mode**: the same flow (customer, subscription, meter events) is logged on the server instead of being sent to Stripe. If `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` are set in `.env`, the same code calls the real Stripe API. The real Stripe branch has not been tested yet.

## Security tests

- A token from Company A used on Company B returns 403 "Token belongs to another company".
- Company B shows only its own users, roles and billing numbers.
- A viewer or manager cannot call the billing, roles or feature routes (403).
- Menu links are hidden without the permission, and the server still checks every request.

## Roadmap

- Test real Stripe test-mode keys
- Send invites by email
- Password reset
- Automated tests