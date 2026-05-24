# hardcoded-api-key

| Field | Value |
|-------|-------|
| Severity | HIGH |
| Repository | n8n |
| Commit | bb73952fcc9aff4eed0af6bb99fb10f65d48df3d |
| File | /agent/repos/n8n/packages/@n8n/agents/src/__tests__/langsmith-telemetry.test.ts |
| Line | 126 |

## Summary

Pattern `api[_-]?key\s*=\s*["\x27][^"\x27]{8,}` matched in source.

## Status

True positive (heuristic pattern match — requires manual validation).
