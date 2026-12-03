# Backend companion files

These files accompany the student kiosk frontend. They are not a standalone backend.

Use the existing EmeterioF/askNEU backend on its dev branch. Copy the three files from this folder's server/routes directory into the backend's server/routes directory, reviewing any existing versions before replacing them.

In the backend's server/app.ts, add:

```ts
import { kioskRoutes } from './routes/kiosk.js'
```

Before `export default app`, register:

```ts
app.route('/api/kiosk', kioskRoutes)
```

Run `npm run typecheck` and `node --import tsx --test server/routes/kiosk.test.ts` from the backend, then restart its development server. No database migration or new dependency is required. Configure database/auth credentials privately in the backend as usual.

The routes intentionally expose only published FAQs and their linked office details to students without a staff session. The backend rechecks published status on every answer request. They implement exact matching or selection by FAQ ID, not semantic AI. Frontend fuzzy suggestions select IDs and still retrieve answers from this backend. Review KIOSK_TESTING.md in the repository root for the integration checklist and limitations. Coordinate these additions with the backend lead before deployment.

## Admin account management handoff

The frontend calls `GET /api/admin/users` and `POST /api/admin/users`. The session's `user` object must include a server-derived `role` value of `admin` or `user` (the frontend displays `user` as Staff); the UI only shows Accounts for admins, but that is not an authorization control. Both endpoints must independently require an admin.

Expected list response: `{ "users": [{ "id": "...", "name": "...", "email": "...", "role": "user", "createdAt": "..." }] }`.

Expected create request: `{ "name": "...", "email": "...", "password": "..." }`. The backend must validate input, create the account through Better Auth so its password is hashed, force `role: "user"`, return a sanitized user record, and never accept a role from the request. Keep open sign-up disabled. Provision the first admin through a backend-only seed or database operation and decide how existing staff are classified. Apply and document any schema migration in the backend repository.

Account management is not end-to-end until the backend developer implements the contract and tests admin, staff, duplicate-email, and unauthenticated requests.


Suggested fit for the current backend: add Better Auth's Admin plugin in `server/authConfig.ts`, apply its documented schema migration, and keep `DISABLE_SIGNUP=true`. The plugin provides server APIs for listing users and creating users; wrap those with `GET /api/admin/users` and `POST /api/admin/users` so the frontend's paths stay stable. Require an authenticated admin in these handlers and pass request headers into `auth.api.listUsers` / `auth.api.createUser`. Better Auth defaults to roles `admin` and `user`, which match this UI's behavior (the UI labels `user` as Staff).

Bootstrap the first admin with a backend-owner-controlled one-time admin creation/role assignment after migration. Never grant admin based on the first registration or a role value sent by the browser. For a small initial account list, use a bounded list query and return only id, name, email, role, and createdAt; Better Auth's list API is paginated.


The copyable backend source, migration, and rollout instructions are in [admin-account-management/README.md](admin-account-management/README.md). Merge those files into the backend repository before applying the migration.
