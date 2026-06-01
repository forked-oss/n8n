# Application Security Review (2026-06-01)

Commit: `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`

## Findings

### MEDIUM: IDOR on dynamic-credentials workflow execution-status endpoint

| Field | Detail |
|-------|--------|
| **Location** | `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts` |
| **Attacker** | Any authenticated n8n user when Dynamic Credentials EE is enabled |
| **Controlled input** | `workflowId` path parameter on `GET /workflows/:workflowId/execution-status` |
| **Attack path** | Route uses `allowUnauthenticated: true`. Middleware allows any session user without checking `x-authorization`. `CredentialResolverWorkflowService.getWorkflowStatus()` loads the workflow by ID with no project membership check and returns credential metadata and OAuth URLs. |
| **Impact** | Cross-project disclosure of credential names, types, status, and authorization/revoke URLs for workflows the attacker cannot otherwise access |
| **Remediation** | Enforce `workflow:read` via `WorkflowFinderService` when `req.user` is present (included in this branch) |

### MEDIUM: SSRF protection disabled by default

| Field | Detail |
|-------|--------|
| **Location** | `packages/@n8n/config/src/configs/ssrf-protection.config.ts` |
| **Attacker** | Authenticated user with workflow create/execute rights, or external caller of a webhook that forwards input into HTTP Request node URLs |
| **Controlled input** | HTTP Request node URL; `GET /workflows/from-url?url=`; webhook body fields used in expressions |
| **Attack path** | `N8N_SSRF_PROTECTION_ENABLED` defaults to `false`. Request helpers skip SSRF validation when disabled. Workflows can reach `127.0.0.1`, RFC1918, and cloud metadata (`169.254.169.254`). |
| **Impact** | Server-side requests to internal services and metadata endpoints; responses can be exfiltrated via workflow output |
| **Remediation** | Enable SSRF protection by default for new installs, or document and enforce in security-hardening guides |
