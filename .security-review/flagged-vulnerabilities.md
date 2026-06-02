# Application Security Review — n8n

Scanned commit: `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`
Detected: 2026-06-02T03:19:18-07:00

Validated medium, high, and critical findings with end-to-end attack paths.

## 1. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

**Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`

**Attacker:** Authenticated n8n user with Dynamic Credentials EE enabled

**Controlled input:** workflowId path parameter on GET /workflows/:workflowId/execution-status

**Attack path:** Session user bypasses static token; getWorkflowStatus loads workflow by ID without project membership check

**Impact:** Cross-project disclosure of credential metadata and OAuth URLs

## 2. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

**Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`

**Attacker:** Authenticated workflow author or webhook caller forwarding input to HTTP Request nodes

**Controlled input:** HTTP Request URL, workflows/from-url import URL, webhook-driven expressions

**Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false; request helpers skip SSRF validation when disabled

**Impact:** Server-side requests to internal networks and cloud metadata endpoints

## 3. [HIGH] IDOR on dynamic-credentials credential revoke endpoint

**Location:** `packages/cli/src/modules/dynamic-credentials.ee/dynamic-credentials.controller.ts`

**Attacker:** Any authenticated n8n user or holder of static N8N_DYNAMIC_CREDENTIALS_ENDPOINT_AUTH_TOKEN

**Controlled input:** credentialId path parameter on DELETE /rest/credentials/:id/revoke

**Attack path:** Session-authenticated user bypasses static token; handler loads credential by ID without ownership check and calls resolver.deleteSecret

**Impact:** Cross-user deletion of dynamic OAuth credential secrets causing denial of service or forced re-auth

## 4. [HIGH] IDOR on dynamic-credentials credential authorize endpoint

**Location:** `packages/cli/src/modules/dynamic-credentials.ee/dynamic-credentials.controller.ts`

**Attacker:** Any authenticated n8n user or holder of static endpoint auth token

**Controlled input:** credentialId path parameter on POST /rest/credentials/:id/authorize

**Attack path:** Handler loads victim credential by ID without RBAC; starts OAuth flow binding tokens to victim credential

**Impact:** Credential hijack via OAuth authorization initiated for arbitrary credentials
