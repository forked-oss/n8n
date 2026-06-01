# Application Security Review Findings

**Scanned commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`
**Review date:** 2026-06-01 (scheduled automation)

Validated medium, high, and critical issues with end-to-end attack paths.

## IDOR on dynamic-credentials workflow execution-status endpoint

- **Severity:** medium
- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`
- **Attacker:** Authenticated user with Dynamic Credentials EE
- **Controlled input:** workflowId path parameter
- **Attack path:** No project membership check
- **Impact:** Cross-project credential metadata disclosure

## SSRF protection disabled by default on outbound HTTP paths

- **Severity:** medium
- **Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`
- **Attacker:** Workflow author or webhook caller
- **Controlled input:** HTTP Request URLs
- **Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false
- **Impact:** Internal network SSRF

