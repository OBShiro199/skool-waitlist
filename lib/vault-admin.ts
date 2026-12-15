import 'server-only'
import { json } from '@/lib/leads/guard'
import { vaultUser } from '@/lib/vault-auth'
import { memberState } from '@/lib/vault-members'
import { isAdminEmail } from '@/lib/admin-email'

/** The signed-in admin, or the error response to send (401 signed out, 404 not an admin). */
export async function adminGuard(): Promise<{ ok: true } | { res: Response }> {
  const user = await vaultUser()
  if (!user) return { res: json({ error: 'unauthorized' }, 401) }
  const state = await memberState(user).catch(() => null)
  if (!state || state.profile.status !== 'active' || !isAdminEmail(state.profile.email)) return { res: json({ error: 'not_found' }, 404) }
  return { ok: true }
}
