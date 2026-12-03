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

The frontend calls \`GET /api/admin/users\` and \`POST /api/admin/users\`. The session's \`user\` object must include a server-derived \`role\` value of \`admin\` or \`staff\`; the UI only shows Accounts for admins, but that is not an authorization control. Both endpoints must independently require an admin.

Expected list response: \`{ "users": [{ "id": "...", "name": "...", "email": "...", "role": "staff", "createdAt": "..." }] }\`.

Expected create request: \`{ "name": "...", "email": "...", "password": "..." }\`. The backend must validate input, create the account through Better Auth so its password is hashed, force \`role: "staff"\`, return a sanitized user record, and never accept a role from the request. Keep open sign-up disabled. Provision the first admin through a backend-only seed or database operation and decide how existing staff are classified. Apply and document any schema migration in the backend repository.

Account management is not end-to-end until the backend developer implements the contract and tests admin, staff, duplicate-email, and unauthenticated requests.
