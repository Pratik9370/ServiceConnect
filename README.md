# ServiceConnect

ServiceConnect is a MERN service-discovery application. The repository keeps the existing Express/MongoDB API in `server/` and the React client in `client/`.

## Run locally

1. Start the backend using its existing setup and configure its private environment values locally. The API listens on port `5000` by default.
2. In a separate terminal:

   ```sh
   cd client
   npm install
   npm run dev
   ```

3. Open the Vite URL (normally `http://localhost:5173`).

The client uses `VITE_API_URL`, defaulting to `http://localhost:5000/api`. Copy `client/.env.example` to `client/.env.local` if you need to override it, for example:

```env
VITE_API_URL=https://api.example.com/api
```

For deployment, set `VITE_API_URL` to the deployed API base URL and configure the backend's `CLIENT_ORIGIN` to the deployed frontend origin. The backend must allow credentialed CORS requests from that origin. Authentication is held by the backend's HTTP-only `token` cookie; the client sends credentialed requests and never reads or stores that token.

## Frontend commands

Run these from `client/`:

```sh
npm run dev
npm run build
npm run preview
```

## Current API limitations

- The backend returns only active categories from the public category endpoint. The admin interface can re-activate a category after deactivating it within the current page session, but cannot discover previously inactive categories after a page reload.
- There is no admin analytics endpoint; the admin landing page does not display fabricated metrics.
- The provider directory searches provider names and paginates, but the backend does not expose location/category filters there.
- Service detail responses do not contain provider phone/WhatsApp details. The client follows the returned provider ID to the public provider detail endpoint to retrieve those contact fields.

The UI displays only backend-returned content and provides loading, empty, and error states. Live authenticated provider/admin flows require a reachable backend and appropriate test accounts.
