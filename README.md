# TenantOS: Multi-Tenant B2B SaaS Architecture

TenantOS is a multi-tenant SaaS app built with the MERN stack. Each company (tenant) gets its own subdomain, its own database, its own branding, its own users and roles, and its own feature flags, all from the same code.

## Features

- **Tenant resolution:** the company is found from the subdomain (for example `company-a.localhost`), using a master database that maps each subdomain to its tenant settings.
- **Data separation:** each company has its own MongoDB database, so one company cannot read another's data.
- **Security:** login tokens (JWT) carry the company name. A token from Company A is rejected on Company B with a 403 error.
- **Theming:** a React Context reads the company's color and logo and sets a CSS variable (`--primary`), so the same React code shows different branding per company.
- **Roles and permissions (RBAC):** Admin, Manager and Viewer roles with permission checks on the Express server and in the UI.
- **Team management:** admins can see all users, change roles and invite new users with a temporary password.
- **Feature flags:** admins switch features on or off per company (Invite users, Analytics).

## Tech stack

- React (Vite) for the frontend
- Node.js and Express for the API
- MongoDB with Mongoose (database per tenant)
- JWT and bcryptjs for authentication

## How multi-tenancy works

1. The browser opens `company-a.localhost:5173`.
2. The frontend and API read the first part of the hostname (`company-a`).
3. The API looks it up in the master database (`tenantos`) to find the company's settings and its database name.
4. Users are stored in that company's own database (for example `tenant_company_a`).
5. Every protected request must carry a JWT, and its `tenant` value must match the subdomain of the request.

## Project structure

```
tenantos/
  client/                 React app
    src/
      App.jsx             Login, top bar, dashboard
      ThemeContext.jsx    Per-company theme and logo
      Users.jsx           Team list, invite form, analytics card
      Features.jsx        Feature flag switches
  server/
    index.js              API entry point
    db.js                 Gets the models for a tenant's database
    rbac.js               Roles and permissions
    seed.js               Creates the demo companies
    middleware/           tenant, auth, permission checks
    models/               Tenant and user schemas
    routes/               auth, users, features
```

## Setup

You need Node.js and MongoDB running on your computer.

1. Create `server/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/tenantos
PORT=5000
JWT_SECRET=choose_a_long_secret
```

2. Install and seed the server:

```
cd server
npm install
node seed.js
node index.js
```

3. Install and run the client:

```
cd client
npm install
npm run dev
```

4. Open these addresses in Chrome:

- http://company-a.localhost:5173 (blue)
- http://company-b.localhost:5173 (green)

The first user to register in a company becomes its Admin. Later users become Viewers.

## API overview

| Method | Path | Who | Purpose |
|---|---|---|---|
| GET | /api/tenant | anyone | Company name, color and logo |
| POST | /api/auth/register | anyone | Create an account |
| POST | /api/auth/login | anyone | Log in and get a token |
| GET | /api/me | logged in | Current user and permissions |
| GET | /api/users | users:read | List team members |
| POST | /api/users/invite | users:invite | Invite a user |
| PATCH | /api/users/:id/role | users:update | Change a role |
| GET | /api/features | logged in | Feature flags |
| PATCH | /api/features | settings:edit | Change feature flags |

## Roles

| Role | Permissions |
|---|---|
| Admin | users:read, users:update, users:invite, billing:edit, settings:edit |
| Manager | users:read |
| Viewer | users:read |

## Security tests

- Logging in to Company A and sending that token to Company B returns `403 Token belongs to another company`.
- A user registered in Company A cannot log in to Company B.
- A Viewer cannot change roles or invite users (the server returns 403).

## Roadmap

- Custom roles and a role management screen
- Stripe metered billing with API usage tracking per tenant and a cron job
- Hiding navigation links the user has no permission for