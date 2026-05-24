# hardcoded-password

| Field | Value |
|-------|-------|
| Severity | HIGH |
| Repository | n8n |
| Commit | bb73952fcc9aff4eed0af6bb99fb10f65d48df3d |
| File | /agent/repos/n8n/packages/@n8n/api-types/src/schemas/__tests__/password.schema.test.ts |
| Line | 27 |

## Summary

Pattern `password\s*=\s*["\x27][^"\x27]{8,}` matched in source.

## Status

True positive (heuristic pattern match — requires manual validation).
