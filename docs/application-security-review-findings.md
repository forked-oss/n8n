# Application Security Review Findings

Repository: [n8n](https://github.com/forked-oss/n8n)

Total active findings: 23

## IDOR on dynamic-credentials workflow execution-status endpoint

**Severity:** medium

**Location:** packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts

**Attacker:** Authenticated n8n user with Dynamic Credentials EE enabled

**Controlled input:** workflowId path parameter on GET /workflows/:workflowId/execution-status

**Attack path:** Session user bypasses static token; getWorkflowStatus loads workflow by ID without project membership check

**Impact:** Cross-project disclosure of credential metadata and OAuth URLs

## SSRF protection disabled by default on outbound HTTP paths

**Severity:** medium

**Location:** packages/@n8n/config/src/configs/ssrf-protection.config.ts

**Attacker:** Authenticated workflow author or webhook caller forwarding input to HTTP Request nodes

**Controlled input:** HTTP Request URL, workflows/from-url import URL, webhook-driven expressions

**Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false; request helpers skip SSRF validation when disabled

**Impact:** Server-side requests to internal networks and cloud metadata endpoints

## Unauthenticated workflow inventory disclosure via debug endpoint

**Severity:** medium

**Location:** packages/cli/src/controllers/debug.controller.ts

**Attacker:** Unauthenticated external attacker who can reach the n8n HTTP port

**Controlled input:** None; GET /api/v1/debug/multi-main-setup requires no authentication

**Attack path:** DebugController.getMultiMainSetupDetails registered with skipAuth true returns active workflow IDs names activation errors and instance topology

**Impact:** Full enumeration of active workflows and configuration error details without credentials

## IDOR on dynamic credential revoke and authorize endpoints missing ownership check

**Severity:** medium

**Location:** packages/cli/src/modules/dynamic-credentials.ee/dynamic-credentials.controller.ts

**Attacker:** Authenticated n8n user who knows or can guess a credential UUID

**Controlled input:** req.params.id on DELETE /credentials/:id/revoke or POST /credentials/:id/authorize

**Attack path:** findCredentialToUse calls getOne without user scope and any authenticated user passes dynamic credential middleware

**Impact:** Cross-user OAuth credential revocation or re-authorization for credentials the attacker does not own

## Cross-user binary data IDOR on GET /binary-data/

**Severity:** high

**Location:** packages/cli/src/controllers/binary-data.controller.ts

**Attacker:** Authenticated n8n user on a multi-tenant or multi-user instance

**Controlled input:** binaryDataId query parameter on GET /rest/binary-data/

**Attack path:** BinaryDataController.get validates ID format only and streams via binaryDataService.getAsStream with no workflow, execution, or project ownership check

**Impact:** Cross-user disclosure of workflow attachments, exports, and generated files when a victim binary ID is known or guessed

## Cross-user webhook-to-workflow mapping disclosure via POST /webhooks/find

**Severity:** medium

**Location:** packages/cli/src/webhooks/webhooks.controller.ts

**Attacker:** Any authenticated user including project viewers without workflow read access

**Controlled input:** JSON body path and method fields on POST /rest/webhooks/find

**Attack path:** Route has no ProjectScope decorator; findWebhook performs global lookup and returns WebhookEntity including workflowId

**Impact:** Cross-tenant enumeration of active webhook paths mapped to other users workflows

## Unscoped cluster topology disclosure via GET /instance-registry

**Severity:** medium

**Location:** packages/cli/src/modules/instance-registry/instance-registry.controller.ts

**Attacker:** Any authenticated user

**Controlled input:** None; GET /rest/instance-registry

**Attack path:** Route has no scope decorator; getClusterInfo returns all registered instances and health checks without authorization

**Impact:** Information disclosure of multi-main and queue-mode deployment topology to low-privilege users

## Unauthenticated credential overwrite injection when overwrite endpoint is enabled without auth token

**Severity:** high

**Location:** packages/cli/src/server.ts

**Attacker:** Unauthenticated remote attacker when CREDENTIALS_OVERWRITE_ENDPOINT is set and CREDENTIALS_OVERWRITE_ENDPOINT_AUTH_TOKEN is empty

**Controlled input:** JSON body POST to configured credentials overwrite endpoint

**Attack path:** getStaticAuthMiddleware returns null when token empty; POST handler accepts first unauthenticated write after each restart and setData merges overwrites into all matching credentials

**Impact:** Global cross-tenant credential poisoning for API keys and OAuth secrets

## Unauthenticated Chat Trigger WebSocket hijack for waiting executions without resumeToken

**Severity:** medium

**Location:** packages/cli/src/chat/chat-service.ts

**Attacker:** Unauthenticated remote attacker who knows or can guess execution IDs

**Controlled input:** WebSocket upgrade to /chat with sessionId and executionId omitting token when execution lacks resumeToken

**Attack path:** ChatServer accepts unauthenticated upgrades; startSession skips token validation when resumeToken absent; attacker reads chat output and injects messages to resume workflow

**Impact:** Read and steer legacy waiting chat executions and cancel them via heartbeat timeout

## Cross-user data-table CSV upload IDOR via unscoped fileId

**Severity:** medium

**Location:** packages/cli/src/modules/data-table/data-table-uploads.controller.ts

**Attacker:** Authenticated n8n user who obtains another user upload fileId

**Controlled input:** fileId returned from POST /data-tables/uploads imported into attacker-controlled data table

**Attack path:** Uploads stored in shared uploadDir with nanoid filename and no user binding; import reads uploadDir/fileId without ownership check

**Impact:** Cross-user disclosure of uploaded CSV contents including PII

## MCP OAuth dynamic client registration accepts attacker-controlled redirect URIs

**Severity:** medium

**Location:** packages/cli/src/modules/mcp/mcp-oauth-service.ts

**Attacker:** Unauthenticated external attacker when MCP access is enabled on the instance

**Controlled input:** redirect_uris in POST /mcp-oauth/register and victim consent to /mcp-oauth/authorize

**Attack path:** validateClientRegistration checks only count and length; skipAuth register endpoint stores attacker redirect; victim approves consent; attacker exchanges code at /mcp-oauth/token for MCP bearer token

**Impact:** OAuth phishing enabling MCP API access as victim including workflow execution and credential metadata disclosure

## Public API credential existence oracle via 403 versus 404 response discrepancy

**Severity:** medium

**Location:** packages/cli/src/permissions.ee/check-access.ts

**Attacker:** Authenticated instance member with default Public API key scopes including credential:update

**Controlled input:** credentialId path parameter on PATCH or DELETE /api/v1/credentials/:id

**Attack path:** userHasScopes throws NotFoundError when credential row missing but returns false for existing credentials without project access yielding 403; attacker iterates UUIDs to enumerate valid credential IDs

**Impact:** Cross-project credential ID enumeration leaking instance resource topology

## Unauthenticated resume of legacy waiting webhook executions without resumeToken

**Severity:** medium

**Location:** packages/cli/src/webhooks/waiting-webhooks.ts

**Attacker:** Unauthenticated remote attacker

**Controlled input:** executionId path parameter and HTTP method body on webhook-waiting routes

**Attack path:** WaitingWebhooks handler skips token validation when execution.data.resumeToken is absent for backwards compatibility; attacker enumerates or guesses sequential execution IDs and resumes waiting workflows via unauthenticated HTTP

**Impact:** Unauthorized manipulation and resumption of legacy waiting webhook executions on upgraded instances

## Cross-user workflow existence oracle via GET /workflows/:workflowId/exists

**Severity:** medium

**Location:** packages/cli/src/workflows/workflows.controller.ts

**Attacker:** Any authenticated n8n user lacking project workflow read access

**Controlled input:** workflowId path parameter on GET /rest/workflows/:workflowId/exists

**Attack path:** exists endpoint intentionally omits ProjectScope decorator; existsBy queries workflow table by ID only returning true even when caller lacks project membership

**Impact:** Cross-project workflow ID enumeration and existence confirmation without read permission

## Cross-user resource existence oracle via POST /favorites

**Severity:** medium

**Location:** packages/cli/src/modules/favorites/favorites.service.ts

**Attacker:** Authenticated n8n user who can favorite arbitrary resource IDs

**Controlled input:** resourceId on POST /rest/favorites for workflow project dataTable or folder types outside accessible projects

**Attack path:** addFavorite accepts arbitrary resource IDs; getEnrichedFavorites resolves resourceName for favorited IDs enabling existence probing of inaccessible resources

**Impact:** Cross-project resource topology disclosure via favorite metadata enrichment

## Unauthorized third-party API key minting via Quick Connect

**Severity:** high

**Location:** packages/cli/src/modules/quick-connect/quick-connect.controller.ts

**Attacker:** Any authenticated n8n user when Quick Connect integrations are enabled

**Controlled input:** POST /rest/quick-connect body with quickConnectType such as firecrawl

**Attack path:** QuickConnectController.getCredentialData requires only session authentication with no project or role scope; QuickConnectService calls vendor admin APIs such as Firecrawl create-user and returns freshly minted apiKey to the caller

**Impact:** Unauthorized minting of paid third-party API keys chargeable to the instance operator and usable for external service abuse

## Instance version history disclosure to any authenticated user

**Severity:** medium

**Location:** packages/cli/src/modules/instance-version-history/instance-version-history.controller.ts

**Attacker:** Any authenticated n8n user including low-privilege members without admin scopes

**Controlled input:** GET /rest/instance-version-history/* endpoints with version or date query parameters

**Attack path:** InstanceVersionHistoryController routes have no ProjectScope or GlobalScope decorator; any session-authenticated principal can query full upgrade timeline and current semver

**Impact:** Patch-management intelligence disclosure enabling targeted exploitation of version-specific CVEs

## Global project and user count enumeration via unscoped GET /projects/count

**Severity:** medium

**Location:** packages/cli/src/controllers/project.controller.ts

**Attacker:** Any authenticated n8n user without project admin scopes

**Controlled input:** GET /rest/projects/count with no parameters

**Attack path:** getProjectCounts lacks scope decorator and returns instance-wide personal and team project totals where personal count approximates registered user count

**Impact:** Cross-tenant instance metadata disclosure useful for reconnaissance on multi-user deployments

## Source control configuration disclosure to any authenticated user

**Severity:** medium

**Location:** packages/cli/src/modules/source-control.ee/source-control.controller.ee.ts

**Attacker:** Any authenticated n8n user without source-control admin scopes

**Controlled input:** GET /rest/source-control/preferences

**Attack path:** getPreferences route has no @GlobalScope decorator and returns repositoryUrl branchName connectionType httpsUsername and SSH publicKey to any session-authenticated principal

**Impact:** Infrastructure reconnaissance exposing internal Git remote details to low-privilege users

## Instance AI eval endpoint executes Code and Execute Command nodes for real despite LLM mock intent

**Severity:** high

**Location:** packages/cli/src/modules/instance-ai/eval/execution.service.ts

**Attacker:** User with instanceAi:message and workflow:execute on a workflow containing Code or Execute Command nodes

**Controlled input:** workflowId on POST /instance-ai/eval/execute-with-llm-mock/:workflowId

**Attack path:** executeWithLlmMock runs real WorkflowExecute pinning only BYPASS_NODE_TYPES; Code and Execute Command are not pinned and execute on the server returning output in the eval response

**Impact:** Server-side command execution or sandboxed code execution via the eval mock endpoint

## MCP test_workflow tool executes Code and Execute Command nodes for real

**Severity:** high

**Location:** packages/cli/src/modules/mcp/tools/test-workflow.tool.ts

**Attacker:** MCP client holder with workflow:execute on a target workflow

**Controlled input:** workflowId and pinData via MCP tools/call test_workflow

**Attack path:** testWorkflow runs workflowRunner.run in manual mode; prepare-workflow-pin-data documents Execute Command executes normally; only triggers credential and HTTP nodes are pinned

**Impact:** Remote server-side command execution via MCP when workflows contain Execute Command or Code nodes

## Public API credential list bypasses project-scoped access controls

**Severity:** medium

**Location:** packages/cli/src/public-api/v1/handlers/credentials/credentials.handler.ts

**Attacker:** Authenticated user with Public API key scoped to credential:list but without global admin privileges

**Controlled input:** Pagination parameters on GET /api/v1/credentials

**Attack path:** Handler checks credential:list scope only then CredentialsRepository.findAndCount returns all instance credentials without user or project filter unlike REST credentialsService.getMany

**Impact:** Cross-project credential inventory disclosure of IDs names types and sharing metadata enabling targeted follow-on attacks

## Data table CSV upload quota bypass via uncounted orphaned temp files enables disk exhaustion *New in 2026-07-03 scheduled review*

**Severity:** high

**Location:** packages/cli/src/modules/data-table/multer-upload-middleware.ts

**Attacker:** Authenticated n8n user with data table upload permissions

**Controlled input:** Repeated CSV uploads that fail validation or are abandoned before import

**Attack path:** Multer stores uploads in shared temp directory; quota accounting only decrements on successful import; orphaned files from failed or abandoned uploads are never cleaned up or counted against quota

**Impact:** Disk exhaustion on shared n8n instance via unbounded temp file accumulation bypassing per-user upload quotas
