# Security Review — 2026-07-01

Commit scanned: `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`

**Findings:** 21 (3 new in this scan)

## New findings (this scan)

### Medium: Source control configuration disclosure to any authenticated user

- **Location:** `packages/cli/src/modules/source-control.ee/source-control.controller.ee.ts`
- **Attacker:** Any authenticated n8n user without source-control admin scopes
- **Attack path:** getPreferences route has no @GlobalScope decorator and returns repositoryUrl branchName connectionType httpsUsername and SSH publicKey to any session-authenticated principal
- **Impact:** Infrastructure reconnaissance exposing internal Git remote details to low-privilege users

### High: Instance AI eval endpoint executes Code and Execute Command nodes for real despite LLM mock intent

- **Location:** `packages/cli/src/modules/instance-ai/eval/execution.service.ts`
- **Attacker:** User with instanceAi:message and workflow:execute on a workflow containing Code or Execute Command nodes
- **Attack path:** executeWithLlmMock runs real WorkflowExecute pinning only BYPASS_NODE_TYPES; Code and Execute Command are not pinned and execute on the server returning output in the eval response
- **Impact:** Server-side command execution or sandboxed code execution via the eval mock endpoint

### High: MCP test_workflow tool executes Code and Execute Command nodes for real

- **Location:** `packages/cli/src/modules/mcp/tools/test-workflow.tool.ts`
- **Attacker:** MCP client holder with workflow:execute on a target workflow
- **Attack path:** testWorkflow runs workflowRunner.run in manual mode; prepare-workflow-pin-data documents Execute Command executes normally; only triggers credential and HTTP nodes are pinned
- **Impact:** Remote server-side command execution via MCP when workflows contain Execute Command or Code nodes

## All tracked findings

- **Medium:** IDOR on dynamic-credentials workflow execution-status endpoint
- **High:** SSRF protection disabled by default on outbound HTTP paths
- **High:** Unauthenticated workflow inventory disclosure via debug endpoint
- **Medium:** IDOR on dynamic credential revoke and authorize endpoints missing ownership check
- **High:** Cross-user binary data IDOR on GET /binary-data/
- **Medium:** Cross-user webhook-to-workflow mapping disclosure via POST /webhooks/find
- **Medium:** Unscoped cluster topology disclosure via GET /instance-registry
- **High:** Unauthenticated credential overwrite injection when overwrite endpoint is enabled without auth token
- **High:** Unauthenticated Chat Trigger WebSocket hijack for waiting executions without resumeToken
- **Medium:** Cross-user data-table CSV upload IDOR via unscoped fileId
- **High:** MCP OAuth dynamic client registration accepts attacker-controlled redirect URIs
- **Medium:** Public API credential existence oracle via 403 versus 404 response discrepancy
- **High:** Unauthenticated resume of legacy waiting webhook executions without resumeToken
- **Medium:** Cross-user workflow existence oracle via GET /workflows/:workflowId/exists
- **High:** Cross-user resource existence oracle via POST /favorites
- **High:** Unauthorized third-party API key minting via Quick Connect
- **Medium:** Instance version history disclosure to any authenticated user
- **Medium:** Global project and user count enumeration via unscoped GET /projects/count
- **High:** Source control configuration disclosure to any authenticated user
- **High:** Instance AI eval endpoint executes Code and Execute Command nodes for real despite LLM mock intent
- **High:** MCP test_workflow tool executes Code and Execute Command nodes for real
