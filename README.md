# ProjectPulse

ProjectPulse is a full-stack community for discovering developer projects, sharing progress, and finding collaborators.

## Features

- Register, sign in, reset or change a password, and manage a developer profile.
- Create, edit, browse, search, filter, like, follow, comment on, and save projects.
- Request to join projects, invite collaborators, and track team membership.
- Publish progress updates and suggestions, vote, and view owner analytics.
- Receive notifications and use direct or project chat with real-time updates.
- View GitHub project information, upload images, and persist the selected theme.

## Technology

- **Client:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Socket.IO client.
- **Server:** Node.js ESM, Express 5, Mongoose 9, JWT, Socket.IO, Cloudinary.
- **Database and hosting:** MongoDB Atlas, Render, and Vercel.

## Architecture

| Path | Responsibility |
| --- | --- |
| `client/src/pages/` | Route-level screens |
| `client/src/components/` | Shared UI and feature components |
| `client/src/context/` | Authentication and socket state |
| `client/src/services/` | API client |
| `server/routes/` | HTTP endpoints and request validation |
| `server/controllers/` | Feature handlers |
| `server/models/` | Mongoose schemas and indexes |
| `server/middleware/` | Authentication, validation, and sanitization |
| `server/services/` | Socket.IO and external service integrations |
| `server/scripts/` | Local maintenance scripts, including demo data seeding |

## Local setup

Use Node.js 20.19 or newer (required by the installed Mongoose 9 / MongoDB driver versions) and a reachable MongoDB database.

1. Copy `server/.env.example` to `server/.env` and set the required values described below. Keep `.env` files private and out of version control.
2. In PowerShell, install and start the API:

   ```powershell
   Set-Location D:\projectpulse\server
   npm install
   npm run dev
   ```

3. In a second PowerShell window, copy `client/.env.example` to `client/.env`, then install and start the client:

   ```powershell
   Set-Location D:\projectpulse\client
   npm install
   npm run dev
   ```

4. Open the Vite URL shown in the client terminal. The client API URL must end in `/api`; the socket URL is the server origin without `/api`. When `VITE_SOCKET_URL` is unset, the client derives it from `VITE_API_URL`.
5. To populate a local database, set `SEED_DEMO_PASSWORD` in `server/.env` to a private password of at least six characters, then run `npm run seed` from `server/`. The script creates three demo accounts and one sample project per account, skips existing records, refuses production, and does not print passwords. Demo usernames are `alexmorgan`, `samrivera`, and `taylorchen`; use their `example.test` email addresses or usernames to sign in with the locally configured seed password.

Run the client production build with `npm run build` from `client/`. Run the API with `npm start` from `server/`.

## Environment variables

### Server

| Name | Purpose |
| --- | --- |
| `PORT` | HTTP port supplied by the host; defaults to 5000 locally. |
| `NODE_ENV` | Runtime environment; set to `production` when deployed. |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | Secret used to sign and verify authentication tokens. |
| `CLIENT_URL` | Exact client origin allowed by HTTP and Socket.IO CORS; no path or trailing slash. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for image uploads. |
| `CLOUDINARY_API_KEY` | Cloudinary API key for image uploads. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret for image uploads. |
| `GITHUB_TOKEN` | Optional GitHub token for higher API limits. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Optional SMTP connection used by password-reset email. |
| `MAIL_FROM` | Optional sender identity; defaults to `SMTP_USER`. |
| `SEED_DEMO_PASSWORD` | Local-only password used by the seed script; never set this in production. |

### Client

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL, including `/api`. |
| `VITE_SOCKET_URL` | Optional Socket.IO server origin; otherwise derived by removing `/api` from `VITE_API_URL`. |

Never put server credentials in client variables; Vite exposes `VITE_` variables in the built client.

## API routes

All API routes use the `/api` prefix. Protected routes require a bearer JWT.

| Area | Routes |
| --- | --- |
| Health | `GET /health` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token`, `PUT /auth/password` |
| Users | `GET /users`, `GET /users/:identifier`, `PUT /users/:id`, `POST /users/:id/follow`, `DELETE /users/:id/follow` |
| Projects | `GET /projects`, `GET /projects/:id`, `POST /projects`, `PUT /projects/:id`, `DELETE /projects/:id`, `POST /projects/:id/like`, `POST /projects/:id/follow` |
| Comments | `GET /projects/:id/comments`, `POST /projects/:id/comments`, `DELETE /comments/:id`, `POST /comments/:id/like` |
| Saved projects | `POST /projects/:id/save`, `GET /saved` |
| Join requests | `POST /projects/:id/join`, `GET /projects/:id/requests`, `GET /projects/:id/my-request`, `PUT /requests/:id` |
| Invites | `POST /projects/:id/invite`, `GET /invites`, `PUT /invites/:id` |
| Notifications | `GET /notifications`, `GET /notifications/unread-count`, `PUT /notifications/read-all`, `PUT /notifications/:id/read` |
| Updates | `GET /projects/:id/updates`, `POST /projects/:id/updates`, `DELETE /updates/:id`, `POST /updates/:id/like` |
| Suggestions | `GET /projects/:id/suggestions`, `POST /projects/:id/suggestions`, `POST /suggestions/:id/vote`, `PUT /suggestions/:id`, `DELETE /suggestions/:id` |
| Analytics and GitHub | `GET /projects/:id/analytics`, `GET /projects/:id/github` |
| Uploads | `POST /upload` |
| Chat | `GET /chat/conversations`, `POST /chat/conversations/direct`, `GET /chat/conversations/project/:projectId`, `GET /chat/conversations/:id/messages`, `POST /chat/conversations/:id/messages`, `PUT /chat/conversations/:id/read`, `POST /chat/messages/:id/react`, `DELETE /chat/messages/:id`, `GET /chat/unread-count` |

## Deployment

### MongoDB Atlas

1. Create a cluster and database user.
2. Configure Atlas Network Access for the Render service (use a secure, appropriately restricted network policy).
3. Copy the application connection string into Render's `MONGO_URI` environment variable. Do not commit it or put it in a `VITE_` variable.

### Render (API)

1. Create a Web Service from the repository with the root directory set to `server`.
2. Use `npm install` as the build command and `npm start` as the start command.
3. Set `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`; set `CLIENT_URL` to the exact deployed Vercel origin without a trailing slash.
4. Configure Cloudinary variables to enable uploads. Configure SMTP variables to enable password-reset email. `PORT` is supplied by Render.
5. Verify the service's `/api/health` endpoint reports `status: "ok"` and `database: "connected"`.

### Vercel (client)

1. Import the repository and set the project root directory to `client`.
2. Set `VITE_API_URL` to the Render API origin followed by `/api`.
3. Optionally set `VITE_SOCKET_URL` to the Render origin; if omitted, it is derived from `VITE_API_URL`.
4. Deploy. `client/vercel.json` rewrites deep links to `index.html` so browser refreshes work.

After deployment, set Render's `CLIENT_URL` to the Vercel production origin and redeploy/restart the API. If using a Vercel preview deployment, its origin must also be explicitly allowed by the server before preview requests can use the API.

## Troubleshooting

- **CORS errors:** Confirm Render's `CLIENT_URL` exactly matches the deployed client origin (scheme and hostname, no path/trailing slash), then restart the API. The server allows one exact origin.
- **Free-tier cold starts:** The first request after inactivity may take longer while the API service wakes. Retry after the service becomes available.
- **404 after refreshing a deep link:** Confirm the Vercel project root is `client` and `client/vercel.json` is deployed.
- **Database unavailable:** Check Atlas network access, database user permissions, and the Render `MONGO_URI` setting; use `/api/health` for current connection state.
- **Password reset email unavailable:** Configure all SMTP variables; the API explicitly reports when email delivery is not configured.
