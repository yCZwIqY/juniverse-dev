// Stands in for `next-auth/jwt` while checking apps/admin/middleware.ts.
//
// The real getToken() verifies a JWT cookie with NEXTAUTH_SECRET and returns its claims.
// The check enumerates claim shapes directly, so this returns whatever the current case
// put in globalThis.__FV_TOKEN__.
//
// ASSUMPTION, stated in SKILL.md: next-auth's own signature verification is correct, i.e.
// an attacker cannot make getToken() return a token whose email they do not control.
// Everything downstream of that claim is what gets verified.

export const getToken = async () => globalThis.__FV_TOKEN__ ?? null;
export default { getToken };
