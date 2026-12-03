import { createMiddleware } from "hono/factory";
import { auth } from "../authConfig.js";

export type AuthEnv = {
  Variables: {
    session: typeof auth.$Infer.Session | null;
  };
};

// runs before a handler, lets everyone through
export const withSession = createMiddleware<AuthEnv>(async (c, next) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  c.set("session", session);
  await next();
});

// runs before a handler, stops anyone without a session
export const requireSession = createMiddleware<AuthEnv>(async (c, next) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  c.set("session", session);
  await next();
});

// Account administration is restricted to Better Auth administrators.
// Keep this check on the server; hiding the frontend link is not authorization.
export const requireAdmin = createMiddleware<AuthEnv>(async (c, next) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  if (session.user.role !== "admin") {
    return c.json({ error: "Forbidden" }, 403);
  }

  c.set("session", session);
  await next();
});
