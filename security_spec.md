# YANTRIK AI — Firestore Security Specification

## 1. Data Invariants
1. Every document in every collection carries an immutable `ownerId` equal to `request.auth.uid`.
2. Writes require an authenticated user with `request.auth.token.email_verified == true`.
3. Every document ID matches `^[a-zA-Z0-9_\-]+$` and has length `<= 128`.
4. Every `create` sets `createdAt == request.time` (and `updatedAt == request.time` where present). Every `update` preserves `createdAt` and `ownerId` and sets `updatedAt == request.time`.
5. Every `allow list` enforces `resource.data.ownerId == request.auth.uid` on the server (never delegated to client queries).
6. Child records referencing a `projectId != 'general'` verify that the referenced project exists and belongs to `request.auth.uid`.
7. Completed projects (`status == 'Completed'`) cannot be silently mutated except through explicit safe reopening? No, enforce terminal state locking on `Completed` projects so archived records stay tamper-evident.
8. Arrays (`findings`, `observations`, `contributingFactors`, `nextSteps`, `boqItems`, `extractedFields`) are bounded by `.size() <= 30` and checked on element type.
9. Shadow fields (undeclared keys) are rejected on `create` via `hasAll` + `hasOnly` and on `update` via `affectedKeys().hasOnly(...)`.
10. String lengths strictly match `firebase-blueprint.json` constraints to prevent Denial-of-Wallet resource exhaustion.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing (projects)**: Create project with `ownerId: "victim-uid"` while authenticated as `"attacker-uid"` -> `PERMISSION_DENIED`.
2. **Unverified Email Write (projects)**: Create project with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection (projects)**: Create project with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
4. **ID Poisoning (projects)**: Create project at `/projects/${'a'.repeat(200)}` -> `PERMISSION_DENIED`.
5. **Client Timestamp Forgery (tasks)**: Create task with `createdAt` in the past (`2020-01-01`) instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
6. **Orphaned Cross-Tenant Child (tasks)**: Create task with `projectId: "other-users-project"` -> `PERMISSION_DENIED`.
7. **Terminal State Mutation (projects)**: Update a project where existing `status == "Completed"` -> `PERMISSION_DENIED`.
8. **Value Poisoning on Update (projects)**: Update project `progress` to `999` or `"high"` -> `PERMISSION_DENIED`.
9. **Blanket List Scraping (projects)**: List `/projects` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
10. **Cross-User Read (safetyInspections)**: Read `/safetyInspections/docOwnedByOther` -> `PERMISSION_DENIED`.
11. **Unbounded Array Bomb (estimates)**: Create estimate with `boqItems` array of length 100 -> `PERMISSION_DENIED`.
12. **Immutable Owner Tamper (tasks)**: Update task changing `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
