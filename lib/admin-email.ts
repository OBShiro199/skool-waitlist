import 'server-only'
import { createHash } from 'node:crypto'

// Vault admins, by the SHA-256 of their sign-in email (so the address itself isn't in the repo).
// VAULT_ADMIN_EMAILS (comma separated) adds more without a deploy, e.g. for local testing.
const ADMIN_EMAIL_HASHES = new Set(['e71c5e6b11f1c2dea0793285b76e15a6ee64271298ccbe90c3c09987d6787c76'])

export function isAdminEmail(email: string | null | undefined) {
  if (!email) return false
  const e = email.trim().toLowerCase()
  const extra = (process.env.VAULT_ADMIN_EMAILS ?? '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
  return extra.includes(e) || ADMIN_EMAIL_HASHES.has(createHash('sha256').update(e).digest('hex'))
}
