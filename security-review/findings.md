# Application Security Review — n8n

**Commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`  
**Scanned:** 2026-06-02

## Findings

### 1. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

**Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`  
**Attacker:** Authenticated n8n user with Dynamic Credentials EE enabled  
**Controlled input:** `workflowId` path parameter on `GET /workflows/:workflowId/execution-status`  
**Attack path:** Session user bypasses static token; `getWorkflowStatus` loads workflow without project membership check  
**Impact:** Cross-project disclosure of credential metadata and OAuth URLs

### 2. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

**Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`  
**Attacker:** Authenticated workflow author or webhook caller  
**Controlled input:** HTTP Request URL, import URL, webhook-driven expressions  
**Attack path:** `N8N_SSRF_PROTECTION_ENABLED` defaults false  
**Impact:** Server-side requests to internal networks and cloud metadata
