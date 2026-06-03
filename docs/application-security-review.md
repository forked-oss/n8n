# Application Security Review

Commit: `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`  
Branch: `cursor/application-security-review-7b43`

## Findings

### 1. [Medium] IDOR on dynamic-credentials workflow execution-status endpoint

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`
- **Attacker:** Authenticated n8n user with Dynamic Credentials EE
- **Controlled input:** workflowId path parameter
- **Attack path:** getWorkflowStatus loads workflow without project membership check
- **Impact:** Cross-project credential metadata disclosure
- **Remediation:** Enforce project ACL on workflowId

### 2. [Medium] SSRF protection disabled by default on outbound HTTP paths

- **Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`
- **Attacker:** Workflow author or webhook caller
- **Controlled input:** HTTP Request URL and import-from-url
- **Attack path:** N8N_SSRF_PROTECTION_ENABLED defaults false
- **Impact:** SSRF to internal networks
- **Remediation:** Enable SSRF protection by default
