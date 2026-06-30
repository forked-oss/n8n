# Security Review — 2026-06-30

Commit scanned: `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`

## New findings (this scan)

### Medium: Instance version history disclosure to any authenticated user

- **Location:** `packages/cli/src/modules/instance-version-history/instance-version-history.controller.ts`
- **Attack path:** Routes lack `@ProjectScope`/`@GlobalScope`; any authenticated user can query full upgrade timeline
- **Remediation:** Gate with admin scope (e.g. `@GlobalScope('instance:manage')`) or remove public REST routes

### Medium: Global project and user count enumeration via unscoped GET /projects/count

- **Location:** `packages/cli/src/controllers/project.controller.ts`
- **Attack path:** `getProjectCounts` returns instance-wide personal/team totals without scope decorator
- **Remediation:** Add `@GlobalScope('project:read')` or return counts scoped to caller's accessible projects

## Previously reported findings (18 total in tracker)

Includes IDOR on binary data/credentials/webhooks, unauthenticated debug and credential overwrite endpoints, SSRF defaults, MCP OAuth issues, and Quick Connect API key minting.
