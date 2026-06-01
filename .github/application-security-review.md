# Application Security Review

**Branch:** `cursor/application-security-review-1c73`  
**Commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`  
**Scanned:** 2026-05-31T18:32:57-07:00 (America/Los_Angeles)

## Findings

### Medium: IDOR on dynamic-credentials workflow execution-status endpoint

| Field | Detail |
|-------|--------|
| **Location** | `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts` |
| **Attacker** | Authenticated n8n user with Dynamic Credentials EE enabled |
| **Controlled input** | `workflowId` path parameter on `GET /workflows/:workflowId/execution-status` |
| **Attack path** | `getWorkflowStatus` loads workflow by ID without project membership check. |
| **Impact** | Cross-project disclosure of credential metadata and OAuth URLs. |
| **Remediation** | Enforce project-scoped authorization before returning workflow credential status. |

### Medium: SSRF protection disabled by default on outbound HTTP paths

| Field | Detail |
|-------|--------|
| **Location** | `packages/@n8n/config/src/configs/ssrf-protection.config.ts` |
| **Attacker** | Authenticated workflow author or webhook caller forwarding input to HTTP Request nodes |
| **Controlled input** | HTTP Request URL, `workflows/from-url` import URL, webhook-driven expressions |
| **Attack path** | `N8N_SSRF_PROTECTION_ENABLED` defaults to false; request helpers skip SSRF validation when disabled. |
| **Impact** | Server-side requests to internal networks and cloud metadata endpoints. |
| **Remediation** | Default SSRF protection to enabled for new deployments; document migration for existing installs. |
