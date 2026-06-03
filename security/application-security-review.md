# Application Security Review

Repository: **n8n**
Scanned commit: `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`
Branch: `cursor/application-security-review-6a2c`

Validated medium-or-higher findings with end-to-end attack paths.

## 1. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`
- **Attacker:** Authenticated n8n user with Dynamic Credentials EE enabled
- **Controlled input:** workflowId on GET /workflows/:workflowId/execution-status
- **Attack path:** getWorkflowStatus loads workflow by ID without project membership check
- **Impact:** Cross-project disclosure of credential metadata and OAuth URLs
- **Remediation:** Verify project membership before returning execution status.

## 2. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

- **Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`
- **Attacker:** Authenticated workflow author or webhook caller
- **Controlled input:** HTTP Request URL and workflow import URLs
- **Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false
- **Impact:** Server-side requests to internal networks and cloud metadata
- **Remediation:** Enable SSRF protection by default.
