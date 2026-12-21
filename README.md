# ServiceConnect

## Project Overview

**ServiceConnect** helps people discover local service providers and contact them directly. Providers can publish a profile and list services, while visitors can browse publicly without an account. The platform is designed for direct connections: it does not implement bookings, payments, quotations, or an admin approval workflow.

**Author:** Pratik Vishnu Jadhav

## Live Application

- **Frontend:** [serviceconnect-1-anm8.onrender.com](https://serviceconnect-1-anm8.onrender.com)
- **Backend API:** [serviceconnect-4wxd.onrender.com](https://serviceconnect-4wxd.onrender.com)
- **GitHub repository:** [Pratik9370/ServiceConnect](https://github.com/Pratik9370/ServiceConnect)

The API is mounted under `/api` (for example, `/api/health`).

## Features

### Public discovery

- Browse active service categories.
- Search services by title or description, filter by category, and paginate results.
- View service details and discover the provider offering a service.
- Search providers by name and browse paginated public provider profiles.
- View provider service listings, location, portfolio, and available phone or WhatsApp contact details.

### Authentication

- Register as a regular user or provider; public admin registration is rejected.
- Log in and log out with an HTTP-only `token` cookie.
- Restore the current session through the authenticated current-user endpoint.
- Restrict provider and admin operations using backend role middleware.

### Providers

- Create and update a provider profile.
- List, create, update, and delete services owned by the authenticated provider.
- Create services only after the provider has an active, complete profile.
- Assign only active categories when creating or updating a service.

### Admin

- Create and edit service categories.
- Activate or deactivate categories.
- Open a simple admin dashboard. No analytics API is currently implemented, so the dashboard does not display analytics.

## Technology Stack

| Area | Technologies verified in project manifests/source |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React |
| Backend | Node.js, Express, Mongoose, MongoDB, JSON Web Token (`jsonwebtoken`), `bcryptjs` |
| Backend middleware/libraries | `cors`, `cookie-parser`, `helmet`, `dotenv` |

## Application Architecture

```mermaid
flowchart LR
    Browser[Browser]
    Frontend["React Frontend<br/>Vite and Tailwind CSS"]
    API["Express REST API<br/>Authentication and role middleware"]
    Database[(MongoDB)]

    Browser --> Frontend
    Frontend -->|HTTP requests with credentials| API
    API -->|Mongoose models| Database
```

The frontend makes requests to the Express API. The API validates requests, applies cookie authentication and role checks to protected routes, and uses Mongoose to read or update MongoDB documents.

### Backend organization

- `server/server.js` loads environment variables, connects to MongoDB, then starts the HTTP server.
- `server/app.js` configures Express middleware and mounts API routers.
- `server/config/` contains the MongoDB connection helper.
- `server/models/` contains the Mongoose models.
- `server/controllers/` contains request handlers and business logic.
- `server/routes/` maps HTTP routes to controllers and middleware.
- `server/middleware/` contains authentication, role, not-found, and error handlers.

### Frontend organization

- `client/src/main.jsx` mounts React, the router, and the auth context.
- `client/src/App.jsx` defines application routes.
- `client/src/pages/` contains public, authentication, provider, and admin pages.
- `client/src/components/` contains shared layout and UI components.
- `client/src/context/` manages the authenticated user and session state.
- `client/src/services/api.js` configures Axios and user-facing API error messages.

## Application Workflows

1. **Discover services:** a visitor browses active categories, searches or filters services, and opens a service detail page.
2. **Register and log in:** a user or provider registers with a name, email, password, and allowed role, or logs in with email and password. The API sets an HTTP-only cookie.
3. **Create a provider profile:** an authenticated provider supplies a display name, slug, headline, bio, categories, location, and phone. The API derives profile completeness.
4. **Manage services:** a provider with an active and complete profile can add services, then view, edit, or delete their own services.
5. **Contact a provider:** a visitor opens a public provider profile and uses its available phone or WhatsApp contact details.
6. **Manage categories:** an authenticated admin creates or edits categories and changes category status.

## API Documentation

All paths below are relative to the backend base URL and include the `/api` prefix. Protected endpoints use the HTTP-only `token` cookie. Role requirements are enforced by backend middleware.

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a regular user or provider. Request fields: `name`, `email`, `password`, optional `role` (`user` or `provider`; defaults to `user`). Password must have at least 12 characters and no more than 72 UTF-8 bytes. |
| POST | `/api/auth/login` | Public | Log in with `email` and `password`; sets the auth cookie. |
| POST | `/api/auth/logout` | Public | Clear the auth cookie. |
| GET | `/api/auth/me` | Authenticated | Return the currently authenticated user. |

### Public Categories

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/categories` | Public | List active categories. |
| GET | `/api/categories/:id` | Public | Retrieve one active category by its MongoDB ID. |

### Admin Categories

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/admin/categories` | Admin | Create a category. Request uses `name` and optional `description`, `sortOrder`; the API generates the slug and creates it active. |
| PUT | `/api/admin/categories/:id` | Admin | Update category `name`, `description`, and/or `sortOrder`. Renaming regenerates its slug. |
| PATCH | `/api/admin/categories/:id/status` | Admin | Set `isActive` to a boolean. |

### Provider Profile

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/providers/profile` | Provider | Create the provider's profile. Required fields include `displayName`, `slug`, `headline`, `bio`, at least one active category ID in `categoryIds`, `location.city`, `location.area`, and `phone`. Supported optional fields include `services`, `experienceYears`, `whatsappPhone`, and `portfolio` items (`imageUrl`, optional `caption`). |
| GET | `/api/providers/profile/me` | Provider | Retrieve the logged-in provider's profile. |
| PUT | `/api/providers/profile` | Provider | Update supported profile fields on the logged-in provider's own profile. |

Profile ownership comes from the authenticated user, not a request-supplied user ID. The API calculates `isComplete` from the required profile fields.

### Provider Services

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/providers/services` | Provider | Create a service using `title`, `description`, `category` (category ID), `price`, and `priceType` (`fixed` or `startingFrom`). Requires an active, complete provider profile and active category. |
| GET | `/api/providers/services` | Provider | List the authenticated provider's services. |
| GET | `/api/providers/services/:id` | Provider | Retrieve one of the authenticated provider's services. |
| PUT | `/api/providers/services/:id` | Provider | Update supported service fields. |
| DELETE | `/api/providers/services/:id` | Provider | Delete one of the authenticated provider's services. |

### Public Service Discovery

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/services` | Public | List available services. Supports `search` (title/description), `category` (category ID), `page`, and `limit` query parameters. Pagination defaults to page 1 and limit 10; maximum limit is 50. |
| GET | `/api/services/:id` | Public | Retrieve one publicly discoverable service. |

### Public Provider Discovery

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/providers` | Public | List complete, active provider profiles with active categories. Supports `search` by user name and `page`/`limit` pagination (default 1/10; maximum limit 50). |
| GET | `/api/providers/:id` | Public | Retrieve a provider's public profile and services for active categories. |

### Health

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Return the API health response. |

The discovery controllers return wrapper objects such as `{ services, pagination }`, `{ providers, pagination }`, `{ service }`, and `{ provider, services }`; category endpoints return `{ categories }` or `{ category }`. Other responses include messages or wrapped resources as implemented by their controllers.

## Database Design

The backend uses four Mongoose models:

| Model | Purpose and relationships |
|---|---|
| `User` | Account name, normalized unique email, hidden password hash, role (`user`, `provider`, or `admin`), and active status. A provider profile and services reference a user. |
| `ProviderProfile` | Public-facing provider information, including display name, unique slug, headline, bio, category references, location, contact details, services, portfolio, and active/completeness flags. `userId` is a unique reference to `User`; `categoryIds` reference `Category`. |
| `Service` | A provider's listed service with title, description, price, price type, category, and timestamps. `provider` references `User`; `category` references `Category`. |
| `Category` | Unique name and slug, optional description, sort order, and active status. Categories are referenced by provider profiles and services. |

## Project Structure

The following tree omits dependency directories, generated build output, and lockfile contents:

```text
ServiceConnect/
├── .gitignore
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       │   ├── common/
│       │   ├── layout/
│       │   ├── providers/
│       │   └── services/
│       ├── context/
│       ├── pages/
│       │   ├── admin/
│       │   ├── auth/
│       │   ├── provider/
│       │   └── public/
│       └── services/
└── server/
    ├── app.js
    ├── server.js
    ├── package.json
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    └── routes/
```

## Installation and Setup

### Prerequisites

- Node.js and npm.
- A MongoDB deployment available to the backend.

### Clone the repository

```bash
git clone https://github.com/Pratik9370/ServiceConnect.git
cd ServiceConnect
```

### Configure and run the backend

Create a local `server/.env` file using the variable table below. Do not commit this file.

```bash
cd server
npm install
npm run dev
```

The backend scripts are `npm start` (`node server.js`) and `npm run dev` (`node --watch server.js`). The server connects to MongoDB before it starts listening.

### Configure and run the frontend

In another terminal, from the project root:

```bash
cd client
npm install
npm run dev
```

The frontend Vite development server uses port `5173`. Create `client/.env.local` only if you need to override `VITE_API_URL`. For a production build, run `npm run build`; `npm run preview` serves the built application locally.

## Environment Variables

The names and defaults below were checked against the source. Values shown are placeholders; configure private values in your deployment environment and never commit real secrets.

### Backend (`server/.env`)

| Variable | Purpose | Value/default |
|---|---|---|
| `MONGODB_URI` | MongoDB connection string used by Mongoose. | `<your MongoDB connection string>` |
| `JWT_SECRET` | Secret used to sign and verify auth JWTs. | `<set a strong private secret>` |
| `PORT` | HTTP port. | Optional; defaults to `5000`. |
| `JWT_EXPIRES_IN` | JWT lifetime. | Optional; defaults to `7d`. |
| `NODE_ENV` | Runtime environment; production enables the cookie's `Secure` option. | Set to `production` when deployed. |
| `CLIENT_ORIGIN` | CORS-allowed frontend origin; credentialed requests are enabled. | Optional; defaults to `http://localhost:5173`. |

### Frontend (`client/.env.local`)

| Variable | Purpose | Value/default |
|---|---|---|
| `VITE_API_URL` | Axios API base URL, including `/api`. | Optional; defaults to `http://localhost:5000/api`. |

For the deployed frontend/backend, set `VITE_API_URL` to `https://serviceconnect-4wxd.onrender.com/api` and configure backend `CLIENT_ORIGIN` to `https://serviceconnect-1-anm8.onrender.com`. Ensure the deployment's cookie and CORS settings continue to allow credentialed requests.

## Testing and Verification

The following checks were performed during development. API coverage was manual; no automated test suite or exhaustive end-to-end run is claimed.

| Check | Result |
|---|---|
| Backend syntax, startup, and route loading | JavaScript syntax checks and Express route loading passed. Backend startup and the health endpoint were checked during development. |
| Manual API endpoint testing | Endpoints were manually exercised during development, including authentication, role access, provider profile/service operations, public discovery, and category operations. This is not an exhaustive scenario-by-scenario test suite. |
| Frontend production build | Passed with Vite during frontend development; not re-run after the later dependency update. |
| Frontend development server | Started successfully during frontend development; not re-run after the later dependency update. |
| Cookie authentication configuration | Reviewed in source: Axios sends credentialed requests and the backend uses an HTTP-only `token` cookie. |
| Malformed JSON error handling | Direct middleware checks confirmed malformed JSON maps to HTTP 400, existing validation responses are preserved, and internal errors return a generic HTTP 500. |
| Public provider category filtering | The active-category filters for provider list and detail were reviewed in source. |
| Dependency audit after `npm audit fix --force` | The current manifests and lockfiles were inspected. A post-fix `npm audit` result has not been recorded here, so no claim is made that all vulnerabilities are resolved. |

Important limitations:

- No admin analytics endpoint is implemented.
- Provider discovery supports name search and pagination but no location/category filters.
- A service detail response does not itself contain provider contact information; the frontend requests provider details using the returned provider ID.
- The backend has no service availability field, so it cannot expose an independent active/inactive service status.

## Demo Data

The backend includes an insert-only demo seed script for fictional categories, provider accounts, profiles, and services. Demo provider contact numbers use reserved fictional examples; these records do not represent real businesses or contact details. The script reuses matching records and skips conflicts; it does not delete or update existing records.

Set `DEMO_PROVIDER_PASSWORD` in the local process environment before running the seeder. Use a password at least 12 characters long and no more than 72 UTF-8 bytes. The seed script hashes it with bcrypt and does not print it. Demo account emails use `@serviceconnect.example`.

Run from `server/`:

```bash
npm run seed:demo
```

The script uses the configured `MONGODB_URI`, so review which database that variable targets before running. It reports inserted, reused, and skipped record counts and verifies the seeded model relationships.

## AI Development Experience - Code0

I used Code0 as a development assistant while building ServiceConnect. I made the project decisions, reviewed the suggested changes against the code, and ran checks on the parts that mattered; I did not treat generated changes as automatically correct.

| Development activity | How I used Code0 | What I checked myself | Result |
|---|---|---|---|
| Project planning and backend setup | I used Code0 to work through the initial project structure, Express setup, MongoDB models, routes, and middleware. | I reviewed the folder layout and API wiring, then checked backend startup and health during development. | The backend foundation was set up around the ServiceConnect requirements. |
| Authentication and provider functionality | I used it while building registration, login, role checks, provider profiles, and provider-owned service management. | I reviewed the request fields, cookie and role behavior, ownership checks, and manually tried important auth/provider operations. | Providers can manage their own profiles and services under the implemented rules. |
| Public discovery and category management | I used Code0 to connect service/provider discovery and add the public and admin category operations. | I checked the route mounts, response fields used by the client, active-category filtering, and admin middleware. | Visitors can browse public listings; admins can manage categories using the available endpoints. |
| Debugging and improving backend behavior | I asked it to investigate malformed JSON returning the wrong status and providers appearing without active categories. | I checked the error middleware behavior for parse, validation, and internal errors, and reviewed the provider list/detail queries. | Malformed JSON is handled as HTTP 400; providers without an active associated category are filtered from discovery. |
| React frontend development | I used Code0 to build the React/Vite/Tailwind pages and connect them to the existing API rather than inventing new endpoints. | I checked the API paths and cookie configuration, reviewed the routes and forms, and ran the production build. | The frontend build succeeds and the development server starts; this does not replace live testing of every user journey. |

## Screenshots and Demonstration

Screenshots are planned for the paths below. The image files will be added before the final repository push; they are not included yet.

![ServiceConnect home page](docs/screenshots/home.png)
*Home page and service discovery entry point.*

![Service discovery page](docs/screenshots/service-discovery.png)
*Search and browse services.*

![Provider profile page](docs/screenshots/provider-profile.png)
*Public provider profile and contact details.*

![Provider dashboard](docs/screenshots/provider-dashboard.png)
*Provider profile and service management.*

![Admin categories page](docs/screenshots/admin-categories.png)
*Admin category management.*

**Demonstration video:** `[Add a demo video link when available]`

## Future Improvements

The following are possible future enhancements, not implemented features:

- Provider reviews and ratings.
- Additional search filters for location and category.
- Admin platform analytics.
- Expanded provider portfolio management.

## Author

**Pratik Vishnu Jadhav**

- GitHub: [Pratik9370](https://github.com/Pratik9370)
