# Application Security Review — n8n

**Scanned commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`  
**Review date:** 2026-06-02 (scheduled cron)  
**Branch:** `cursor/application-security-review-1987`

## Summary

This review documents **2** validated finding(s) at medium severity or above.

## 1. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

**Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`

**Attacker:** Authenticated n8n user with Dynamic Credentials EE

**Controlled input:** workflowId path parameter

**Attack path:** getWorkflowStatus loads workflow without project membership check

**Impact:** Cross-project credential metadata disclosure


## 2. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

**Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`

**Attacker:** Workflow author or webhook caller

**Controlled input:** HTTP Request URL and import URLs

**Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false

**Impact:** SSRF to internal networks and metadata

