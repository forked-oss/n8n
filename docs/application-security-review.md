# Application Security Review — n8n

**Scan date:** 2026-06-02 (Pacific)
**Commit:** `bb73952fcc9aff4eed0af6bb99fb10f65d48df3d`
**Branch:** `cursor/application-security-review-126f`

Validated medium, high, and critical findings with end-to-end attack paths.
This document is for maintainer tracking; follow each project's security disclosure process before public discussion.

## 1. [MEDIUM] IDOR on dynamic-credentials workflow execution-status endpoint

- **Location:** `packages/cli/src/modules/dynamic-credentials.ee/workflow-status.controller.ts`
- **Impact:** Cross-project disclosure of credential metadata and OAuth URLs

## 2. [MEDIUM] SSRF protection disabled by default on outbound HTTP paths

- **Location:** `packages/@n8n/config/src/configs/ssrf-protection.config.ts`
- **Impact:** Server-side requests to internal networks and cloud metadata

## Remediation priorities

Address high-severity items first. Each finding should be verified on the scanned commit before patch design.
