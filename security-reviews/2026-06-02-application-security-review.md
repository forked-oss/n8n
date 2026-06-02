# Application Security Review — n8n

**Scanned commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`  
**Review date:** 2026-06-02 (scheduled cron)  
**Branch:** `cursor/application-security-review-0a64`

## Summary

This review documents **2** validated finding(s) at medium severity or above.

## 1. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

**Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`

**Attacker:** Authenticated n8n user with Dynamic Credentials EE

**Controlled input:** workflowId path parameter on GET /workflows/:workflowId/execution-status

**Attack path:** getWorkflowStatus loads workflow by ID without project membership check

**Impact:** Cross-project disclosure of credential metadata and OAuth URLs

**Remediation:** Enforce project-scoped authorization on workflow status reads

## 2. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

**Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`

**Attacker:** Authenticated workflow author or webhook caller

**Controlled input:** HTTP Request URL and import URLs

**Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false; helpers skip validation when disabled

**Impact:** Server-side requests to internal networks and metadata

**Remediation:** Enable SSRF protection by default in production
