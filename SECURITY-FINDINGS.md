# Application Security Review — n8n

**Scan commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`  
**Review date:** 2026-07-02 (PST)

## New in this review

### [MEDIUM] Public API credential list bypasses project-scoped access controls

- **Location:** `packages/cli/src/public-api/v1/handlers/credentials/credentials.handler.ts`
- **Attacker:** Authenticated user with Public API `credential:list` scope (non-admin)
- **Input:** `GET /api/v1/credentials` pagination parameters
- **Path:** Handler calls `CredentialsRepository.findAndCount` with no user/project filter; REST `/rest/credentials` uses scoped `CredentialsService.getMany`
- **Impact:** Instance-wide credential inventory disclosure (IDs, names, types, sharing metadata)
- **Remediation:** Route Public API list through `CredentialsService.getMany` or equivalent project filter

## Previously reported (active)

| Severity | Location | Title |
|----------|----------|-------|
| medium | packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts | IDOR on dynamic-credentials execution-status |
| medium | packages/@n8n/config/src/configs/ssrf-protection.config.ts | SSRF protection disabled by default |
| medium | packages/cli/src/controllers/debug.controller.ts | Unauthenticated debug workflow inventory |
| medium | packages/cli/src/modules/dynamic-credentials.ee/dynamic-credentials.controller.ts | IDOR on credential revoke/authorize |
| high | packages/cli/src/controllers/binary-data.controller.ts | Cross-user binary data IDOR |
| medium | packages/cli/src/webhooks/webhooks.controller.ts | Cross-user webhook mapping disclosure |
| medium | packages/cli/src/modules/instance-registry/instance-registry.controller.ts | Unscoped cluster topology disclosure |
| high | packages/cli/src/server.ts | Unauthenticated credential overwrite injection |
| medium | packages/cli/src/chat/chat-service.ts | Unauthenticated Chat Trigger WebSocket hijack |
| medium | packages/cli/src/modules/data-table/data-table-uploads.controller.ts | Cross-user CSV upload IDOR |
| medium | packages/cli/src/modules/mcp/mcp-oauth-service.ts | MCP OAuth redirect URI acceptance |
| medium | packages/cli/src/permissions.ee/check-access.ts | Public API credential existence oracle |
| medium | packages/cli/src/webhooks/waiting-webhooks.ts | Unauthenticated legacy webhook resume |
| medium | packages/cli/src/workflows/workflows.controller.ts | Cross-user workflow existence oracle |
| medium | packages/cli/src/modules/favorites/favorites.service.ts | Cross-user resource existence oracle |
| high | packages/cli/src/modules/quick-connect/quick-connect.controller.ts | Unauthorized third-party API key minting |
| medium | packages/cli/src/modules/instance-version-history/instance-version-history.controller.ts | Version history disclosure |
| medium | packages/cli/src/controllers/project.controller.ts | Global project/user count enumeration |
| medium | packages/cli/src/modules/source-control.ee/source-control.controller.ee.ts | Source control config disclosure |
| high | packages/cli/src/modules/instance-ai/eval/execution.service.ts | Eval endpoint executes Code/Execute Command |
| high | packages/cli/src/modules/mcp/tools/test-workflow.tool.ts | MCP test_workflow executes Code/Execute Command |
