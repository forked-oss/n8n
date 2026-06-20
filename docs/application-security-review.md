# Application Security Review — n8n

**Scanned commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`
**Review date:** 2026-06-19 (PST)

Validated medium, high, and critical findings with end-to-end attack paths.
This document is for maintainer triage; follow each project's security disclosure process before public discussion.

## 1. [HIGH] Cross-user binary data IDOR on GET /binary-data/

- **Location:** `packages/cli/src/controllers/binary-data.controller.ts`
- **Attacker:** Authenticated n8n user on a multi-tenant or multi-user instance
- **Controlled input:** binaryDataId query parameter on GET /rest/binary-data/
- **Attack path:** BinaryDataController.get validates ID format only and streams via binaryDataService.getAsStream with no workflow, execution, or project ownership check
- **Impact:** Cross-user disclosure of workflow attachments, exports, and generated files when a victim binary ID is known or guessed

## 2. [HIGH] Unauthenticated credential overwrite injection when overwrite endpoint is enabled without auth token

- **Location:** `packages/cli/src/server.ts`
- **Attacker:** Unauthenticated remote attacker when CREDENTIALS_OVERWRITE_ENDPOINT is set and CREDENTIALS_OVERWRITE_ENDPOINT_AUTH_TOKEN is empty
- **Controlled input:** JSON body POST to configured credentials overwrite endpoint
- **Attack path:** getStaticAuthMiddleware returns null when token empty; POST handler accepts first unauthenticated write after each restart and setData merges overwrites into all matching credentials
- **Impact:** Global cross-tenant credential poisoning for API keys and OAuth secrets

## 3. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`
- **Attacker:** Authenticated n8n user with Dynamic Credentials EE enabled
- **Controlled input:** workflowId path parameter on GET /workflows/:workflowId/execution-status
- **Attack path:** Session user bypasses static token; getWorkflowStatus loads workflow by ID without project membership check
- **Impact:** Cross-project disclosure of credential metadata and OAuth URLs

## 4. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

- **Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`
- **Attacker:** Authenticated workflow author or webhook caller forwarding input to HTTP Request nodes
- **Controlled input:** HTTP Request URL, workflows/from-url import URL, webhook-driven expressions
- **Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false; request helpers skip SSRF validation when disabled
- **Impact:** Server-side requests to internal networks and cloud metadata endpoints

## 5. [MEDIUM] Unauthenticated workflow inventory disclosure via debug endpoint

- **Location:** `packages/cli/src/controllers/debug.controller.ts`
- **Attacker:** Unauthenticated external attacker who can reach the n8n HTTP port
- **Controlled input:** None; GET /api/v1/debug/multi-main-setup requires no authentication
- **Attack path:** DebugController.getMultiMainSetupDetails registered with skipAuth true returns active workflow IDs names activation errors and instance topology
- **Impact:** Full enumeration of active workflows and configuration error details without credentials

## 6. [MEDIUM] IDOR on dynamic credential revoke and authorize endpoints missing ownership check

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/dynamic-credentials.controller.ts`
- **Attacker:** Authenticated n8n user who knows or can guess a credential UUID
- **Controlled input:** req.params.id on DELETE /credentials/:id/revoke or POST /credentials/:id/authorize
- **Attack path:** findCredentialToUse calls getOne without user scope and any authenticated user passes dynamic credential middleware
- **Impact:** Cross-user OAuth credential revocation or re-authorization for credentials the attacker does not own

## 7. [MEDIUM] Cross-user webhook-to-workflow mapping disclosure via POST /webhooks/find

- **Location:** `packages/cli/src/webhooks/webhooks.controller.ts`
- **Attacker:** Any authenticated user including project viewers without workflow read access
- **Controlled input:** JSON body path and method fields on POST /rest/webhooks/find
- **Attack path:** Route has no ProjectScope decorator; findWebhook performs global lookup and returns WebhookEntity including workflowId
- **Impact:** Cross-tenant enumeration of active webhook paths mapped to other users workflows

## 8. [MEDIUM] Unscoped cluster topology disclosure via GET /instance-registry

- **Location:** `packages/cli/src/modules/instance-registry/instance-registry.controller.ts`
- **Attacker:** Any authenticated user
- **Controlled input:** None; GET /rest/instance-registry
- **Attack path:** Route has no scope decorator; getClusterInfo returns all registered instances and health checks without authorization
- **Impact:** Information disclosure of multi-main and queue-mode deployment topology to low-privilege users

## 9. [MEDIUM] Unauthenticated Chat Trigger WebSocket hijack for waiting executions without resumeToken

- **Location:** `packages/cli/src/chat/chat-service.ts`
- **Attacker:** Unauthenticated remote attacker who knows or can guess execution IDs
- **Controlled input:** WebSocket upgrade to /chat with sessionId and executionId omitting token when execution lacks resumeToken
- **Attack path:** ChatServer accepts unauthenticated upgrades; startSession skips token validation when resumeToken absent; attacker reads chat output and injects messages to resume workflow
- **Impact:** Read and steer legacy waiting chat executions and cancel them via heartbeat timeout

## 10. [MEDIUM] Cross-user data-table CSV upload IDOR via unscoped fileId

- **Location:** `packages/cli/src/modules/data-table/data-table-uploads.controller.ts`
- **Attacker:** Authenticated n8n user who obtains another user upload fileId
- **Controlled input:** fileId returned from POST /data-tables/uploads imported into attacker-controlled data table
- **Attack path:** Uploads stored in shared uploadDir with nanoid filename and no user binding; import reads uploadDir/fileId without ownership check
- **Impact:** Cross-user disclosure of uploaded CSV contents including PII

## 11. [MEDIUM] MCP OAuth dynamic client registration accepts attacker-controlled redirect URIs

- **Location:** `packages/cli/src/modules/mcp/mcp-oauth-service.ts`
- **Attacker:** Unauthenticated external attacker when MCP access is enabled on the instance
- **Controlled input:** redirect_uris in POST /mcp-oauth/register and victim consent to /mcp-oauth/authorize
- **Attack path:** validateClientRegistration checks only count and length; skipAuth register endpoint stores attacker redirect; victim approves consent; attacker exchanges code at /mcp-oauth/token for MCP bearer token
- **Impact:** OAuth phishing enabling MCP API access as victim including workflow execution and credential metadata disclosure

## 12. [MEDIUM] Public API credential existence oracle via 403 versus 404 response discrepancy

- **Location:** `packages/cli/src/permissions.ee/check-access.ts`
- **Attacker:** Authenticated instance member with default Public API key scopes including credential:update
- **Controlled input:** credentialId path parameter on PATCH or DELETE /api/v1/credentials/:id
- **Attack path:** userHasScopes throws NotFoundError when credential row missing but returns false for existing credentials without project access yielding 403; attacker iterates UUIDs to enumerate valid credential IDs
- **Impact:** Cross-project credential ID enumeration leaking instance resource topology
