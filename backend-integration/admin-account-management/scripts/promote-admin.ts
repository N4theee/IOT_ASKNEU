import { config } from 'dotenv'

config({ path: '.env' })
config({ path: '.env.local', override: true })

const email = process.argv[2]?.trim().toLowerCase()
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('Usage: npm run promote:admin -- <existing-user-email>')
}

const [{ db }, { user }, { eq }] = await Promise.all([
  import('../server/db/index.js'),
  import('../server/db/tables/auth.js'),
  import('drizzle-orm'),
])

const [account] = await db.select({ id: user.id, role: user.role })
  .from(user)
  .where(eq(user.email, email))
  .limit(1)

if (!account) {
  throw new Error(`No existing account was found for ${email}. Create the first staff account, then run this command.`)
}

if (account.role !== 'admin') {
  await db.update(user)
    .set({ role: 'admin', updatedAt: new Date() })
    .where(eq(user.id, account.id))
}

console.log(`Administrator access is enabled for ${email}.`)
