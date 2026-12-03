# Admin account management

## Backend changes

- `server/authConfig.ts` enables Better Auth's Admin plugin while preserving `DISABLE_SIGNUP`.
- `server/db/tables/auth.ts` adds the role and the user/session fields required by the plugin.
- `drizzle/0009_admin_plugin_fields.sql` adds those columns. Existing accounts default to the Better Auth `user` role; the frontend labels this role Staff.
- `server/middleware/session.ts` adds `requireAdmin`, returning 401 without a session and 403 unless the authenticated user's role is `admin`.
- `server/routes/admin/users.ts` adds admin-only `GET /api/admin/users` and `POST /api/admin/users`. Creation uses Better Auth, always assigns the `user` role, rejects extra fields (including a client supplied role), and returns sanitized user records.
- `server/app.ts` registers these routes while preserving the local kiosk route changes.
- `scripts/promote-admin.ts` and `npm run promote:admin -- <email>` promote an existing account. The command does not create accounts or automatically promote the first account.

## Apply locally

1. Confirm the local backend environment's database URL points to the intended development database.
2. From the `be` folder, run `npm exec -- drizzle-kit migrate` to apply the new migration.
3. Keep `DISABLE_SIGNUP=true` for normal application use.
4. If no account exists, use the existing controlled `npm run seed:staff` flow to create one, then run `npm run promote:admin -- <email>` for the chosen administrator.
5. Restart the backend and sign out and back in so Better Auth returns the current role in the session.

The migration and seed/promotion commands have not been run against a database. Staff accounts retain access to the existing FAQ and office routes; only account management requires the admin role.

## API contract

- `GET /api/admin/users` returns `{ users: [{ id, name, email, role, createdAt }] }`, capped at 100 records.
- `POST /api/admin/users` accepts `{ name, email, password }` and returns `{ user }` with HTTP 201.
- The backend never accepts the role from the form, never returns password hashes, and keeps public sign-up disabled.
