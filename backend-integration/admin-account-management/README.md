# AskNEU admin account-management backend patch

This folder contains the backend code and migration that the frontend in this branch expects. The actual backend is maintained separately in `EmeterioF/askNEU`; these files are packaged here so its developer can copy or merge them into that backend.

## Copy/merge map

- `server/authConfig.ts` → backend `server/authConfig.ts`
- `server/db/tables/auth.ts` → backend `server/db/tables/auth.ts`
- `server/middleware/session.ts` → backend `server/middleware/session.ts`
- `server/routes/admin/users.ts` → backend `server/routes/admin/users.ts` (new route)
- `server-app-registration.txt` → merge the import and route registration into the backend's existing `server/app.ts`; preserve other routes such as the kiosk route
- `drizzle/0009_admin_plugin_fields.sql` → backend `drizzle/0009_admin_plugin_fields.sql`
- `drizzle/meta/0009_snapshot.json` → backend `drizzle/meta/0009_snapshot.json`
- `drizzle/meta/journal-entry.json` → append this entry to the backend's `drizzle/meta/_journal.json`
- `scripts/promote-admin.ts` → backend `scripts/promote-admin.ts`
- `package-script.txt` → add this script entry to the backend `package.json` scripts

Merge carefully if the backend files changed since this patch was prepared. Do not replace the entire backend `server/app.ts` or `package.json`.

## Apply and provision

1. Confirm the backend's local `.env` points to the intended development database.
2. Add/merge the source and migration files above in the backend checkout.
3. Run `npm exec -- drizzle-kit migrate` from that backend checkout. This applies the migration and records it in Drizzle's migration history. Do not paste the SQL and also run the migration command.
4. Keep `DISABLE_SIGNUP=true` for normal application use.
5. If `admin@gmail.com` is the existing account in that same database, run `npm run promote:admin -- admin@gmail.com`. Otherwise create the intended first account through the controlled `seed:staff` flow, then promote that account.
6. Restart the backend and sign out/in on the frontend so Better Auth returns the updated role.

The migration and account promotion are not run automatically by this frontend branch. No `.env`, password, or database credential is included here.
