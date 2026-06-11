# Application Security Review

**Commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`  
**Scan date:** 2026-06-10 (PST)

## Findings

### 1. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

**Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`

| Field | Detail |
|-------|--------|
| Attacker | Authenticated n8n user with Dynamic Credentials EE enabled |
| Controlled input | `workflowId` path parameter on `GET /workflows/:workflowId/execution-status` |
| Attack path | Session user bypasses static token; `getWorkflowStatus` loads workflow by ID without project membership check |
| Impact | Cross-project disclosure of credential metadata and OAuth URLs |

**Remediation:** Enforce project-scoped authorization before returning workflow execution status.

---

### 2. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

**Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`

| Field | Detail |
|-------|--------|
| Attacker | Authenticated workflow author or webhook caller forwarding input to HTTP Request nodes |
| Controlled input | HTTP Request URL, `workflows/from-url` import URL, webhook-driven expressions |
| Attack path | `N8N_SSRF_PROTECTION_ENABLED` defaults false; request helpers skip SSRF validation when disabled |
| Impact | Server-side requests to internal networks and cloud metadata endpoints |

**Remediation:** Enable SSRF protection by default; block private IP ranges and link-local addresses.
