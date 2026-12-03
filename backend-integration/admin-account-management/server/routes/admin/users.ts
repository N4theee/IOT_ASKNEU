import { Hono } from 'hono'
import { z } from 'zod'
import { auth } from '../../authConfig.js'
import { requireAdmin, type AuthEnv } from '../../middleware/session.js'

const createUserInput = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255).transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
}).strict()

function publicUser(user: {
  id: string
  name: string
  email: string
  role?: string | null
  createdAt: Date
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'admin' as const : 'user' as const,
    createdAt: user.createdAt,
  }
}

export const adminUsersRoutes = new Hono<AuthEnv>()

adminUsersRoutes.use('*', requireAdmin)

adminUsersRoutes.get('/users', async (c) => {
  const result = await auth.api.listUsers({
    headers: c.req.raw.headers,
    query: { limit: 100, offset: 0 },
  })

  return c.json({ users: result.users.map(publicUser) })
})

adminUsersRoutes.post('/users', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = createUserInput.safeParse(body)

  if (!parsed.success) {
    return c.json({ error: 'Invalid account data', issues: z.treeifyError(parsed.error) }, 400)
  }

  try {
    const user = await auth.api.createUser({
      headers: c.req.raw.headers,
      body: { ...parsed.data, role: 'user' },
    })

    return c.json({ user: publicUser(user) }, 201)
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (/already exists|already registered|duplicate/i.test(message)) {
      return c.json({ error: 'An account with this email already exists.' }, 409)
    }
    throw error
  }
})
