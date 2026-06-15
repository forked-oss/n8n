# Application Security Review — n8n

**Scanned commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`
**Review date:** 2026-06-14 (PST)

Validated medium, high, and critical findings with end-to-end attack paths.
This document is for maintainer triage; follow each project's security disclosure process before public discussion.

## 1. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`
- **Attacker:** Authenticated n8n user with Dynamic Credentials EE enabled
- **Controlled input:** `workflowId` path parameter on `GET /workflows/:workflowId/execution-status`
- **Attack path:** Session user bypasses static token; `getWorkflowStatus` loads workflow by ID without project membership check
- **Impact:** Cross-project disclosure of credential metadata and OAuth URLs

## 2. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

- **Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`
- **Attacker:** Authenticated workflow author or webhook caller forwarding input to HTTP Request nodes
- **Controlled input:** HTTP Request URL, `workflows/from-url` import URL, webhook-driven expressions
- **Attack path:** `N8N_SSRF_PROTECTION_ENABLED` defaults false; request helpers skip SSRF validation when disabled
- **Impact:** Server-side requests to internal networks and cloud metadata endpoints

## 3. [MEDIUM] Unauthenticated workflow inventory disclosure via debug endpoint

- **Location:** `packages/cli/src/controllers/debug.controller.ts`
- **Attacker:** Unauthenticated external attacker who can reach the n8n HTTP port
- **Controlled input:** None; `GET /api/v1/debug/multi-main-setup` requires no authentication
- **Attack path:** `DebugController.getMultiMainSetupDetails` is registered with `skipAuth: true` and returns active workflow IDs, names, activation errors, and instance topology
- **Impact:** Full enumeration of active workflows and configuration error details without credentials

## 4. [MEDIUM] IDOR on dynamic credential revoke and authorize endpoints — missing ownership check

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/dynamic-credentials.controller.ts`
- **Attacker:** Authenticated n8n user who knows or can guess a credential UUID
- **Controlled input:** `req.params.id` on `DELETE /credentials/:id/revoke` or `POST /credentials/:id/authorize`
- **Attack path:** `findCredentialToUse` calls `enterpriseCredentialsService.getOne(credentialId)` with no user or project scope; any authenticated user passes `getDynamicCredentialMiddlewares`
- **Impact:** Cross-user OAuth credential revocation or re-authorization for credentials the attacker does not own

## 5. [HIGH] Cross-user binary data IDOR on GET /binary-data/

- **Location:** `packages/cli/src/controllers/binary-data.controller.ts`
- **Attacker:** Authenticated n8n user on a multi-tenant or multi-user instance
- **Controlled input:** `binaryDataId` query parameter on `GET /rest/binary-data/`
- **Attack path:** `BinaryDataController.get` validates ID format only and streams via `binaryDataService.getAsStream` with no workflow, execution, or project ownership check
- **Impact:** Cross-user disclosure of workflow attachments, exports, and generated files when a victim binary ID is known or guessed

