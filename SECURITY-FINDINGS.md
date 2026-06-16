# Application Security Findings

Commit scanned: `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`

## Active Findings

### 1. Cross-user binary data IDOR on GET /binary-data/ (High)

- **Location:** `packages/cli/src/controllers/binary-data.controller.ts`
- **Attacker:** Authenticated n8n user on a multi-tenant or multi-user instance
- **Controlled input:** `binaryDataId` query parameter on GET /rest/binary-data/
- **Attack path:** Controller validates ID format only and streams via `binaryDataService.getAsStream` with no workflow, execution, or project ownership check.
- **Impact:** Cross-user disclosure of workflow attachments, exports, and generated files when a victim binary ID is known or guessed.

### 2. Cross-user webhook-to-workflow mapping disclosure via POST /webhooks/find (Medium)

- **Location:** `packages/cli/src/webhooks/webhooks.controller.ts`
- **Attacker:** Any authenticated user including project viewers without workflow read access
- **Controlled input:** JSON body `{ "path": "<webhook-path>", "method": "<HTTP-method>" }`
- **Attack path:** `POST /rest/webhooks/find` has no `@ProjectScope` decorator. Handler performs global lookup via `webhookService.findWebhook` and returns `WebhookEntity` including `workflowId`, `webhookPath`, `method`, and `node`.
- **Impact:** Cross-tenant enumeration of active webhook paths mapped to other users' workflows.
- **Remediation:** Require workflow read scope and verify project membership before returning webhook metadata.

### 3. Unscoped cluster topology disclosure via GET /instance-registry (Medium)

- **Location:** `packages/cli/src/modules/instance-registry/instance-registry.controller.ts`
- **Attacker:** Any authenticated user
- **Controlled input:** None; GET /rest/instance-registry
- **Attack path:** Route has no scope decorator. Handler returns all registered cluster members and health-check results from `getAllInstances()` without authorization.
- **Impact:** Information disclosure of multi-main and queue-mode deployment topology to low-privilege users.
- **Remediation:** Gate endpoint with instance-management or admin scope.

### 4. IDOR on dynamic-credentials workflow execution-status endpoint (Medium)

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`
- **Attacker:** Authenticated n8n user with Dynamic Credentials EE enabled
- **Controlled input:** `workflowId` path parameter on GET /workflows/:workflowId/execution-status
- **Attack path:** `getWorkflowStatus` loads workflow by ID without project membership check.
- **Impact:** Cross-project disclosure of credential metadata and OAuth URLs.

### 5. SSRF protection disabled by default on outbound HTTP paths (Medium)

- **Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`
- **Attacker:** Authenticated workflow author or webhook caller forwarding input to HTTP Request nodes
- **Controlled input:** HTTP Request URL, workflows/from-url import URL, webhook-driven expressions
- **Attack path:** `N8N_SSRF_PROTECTION_ENABLED` defaults false; request helpers skip SSRF validation when disabled.
- **Impact:** Server-side requests to internal networks and cloud metadata endpoints.

### 6. Unauthenticated workflow inventory disclosure via debug endpoint (Medium)

- **Location:** `packages/cli/src/controllers/debug.controller.ts`
- **Attacker:** Unauthenticated external attacker who can reach the n8n HTTP port
- **Controlled input:** None; GET /api/v1/debug/multi-main-setup requires no authentication
- **Attack path:** DebugController registered with `skipAuth: true` returns active workflow IDs, names, activation errors, and instance topology.
- **Impact:** Full enumeration of active workflows and configuration error details without credentials.

### 7. IDOR on dynamic credential revoke and authorize endpoints missing ownership check (Medium)

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/dynamic-credentials.controller.ts`
- **Attacker:** Authenticated n8n user who knows or can guess a credential UUID
- **Controlled input:** `req.params.id` on DELETE /credentials/:id/revoke or POST /credentials/:id/authorize
- **Attack path:** `findCredentialToUse` calls `getOne` without user scope and any authenticated user passes dynamic credential middleware.
- **Impact:** Cross-user OAuth credential revocation or re-authorization for credentials the attacker does not own.
