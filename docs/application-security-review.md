# Application Security Review — n8n

**Scanned commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`
**Review date:** 2026-06-11 (PST)

Validated medium, high, and critical findings with end-to-end attack paths.

## [MEDIUM] IDOR on dynamic-credentials execution-status

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`
- **Attacker:** Authenticated n8n user
- **Controlled input:** workflowId path parameter
- **Attack path:** getWorkflowStatus loads workflow without project check
- **Impact:** Cross-project credential metadata disclosure

## [MEDIUM] SSRF protection disabled by default

- **Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`
- **Attacker:** Workflow author or webhook caller
- **Controlled input:** HTTP Request node URLs
- **Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false
- **Impact:** Requests to internal networks and metadata

## [HIGH] Unauthenticated Chat WebSocket hijacking [NEW]

- **Location:** `packages/cli/src/chat/chat-service.ts`
- **Attacker:** Unauthenticated remote user
- **Controlled input:** executionId and sessionId on /chat WebSocket
- **Attack path:** No auth on upgrade; findExecution lacks ownership check; resumeToken optional
- **Impact:** Resume victim workflows and inject chat input
