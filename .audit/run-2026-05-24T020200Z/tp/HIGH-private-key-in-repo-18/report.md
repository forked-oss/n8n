# private-key-in-repo

| Field | Value |
|-------|-------|
| Severity | HIGH |
| Repository | n8n |
| Commit | bb73952fcc9aff4eed0af6bb99fb10f65d48df3d |
| File | /agent/repos/n8n/packages/nodes-base/credentials/SalesforceJwtApi.credentials.ts |
| Line | 65 |

## Summary

Pattern `BEGIN (RSA |OPENSSH )?PRIVATE KEY` matched in source.

## Status

True positive (heuristic pattern match — requires manual validation).
