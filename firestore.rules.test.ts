/**
 * Security test specification runner documentation for YANTRIK AI Firestore Rules.
 * Run with @firebase/rules-unit-testing against the Firebase Local Emulator Suite:
 *
 * Tests verify all 12 "Dirty Dozen" attack payloads return PERMISSION_DENIED:
 * 1. Identity Spoofing (ownerId mismatch)
 * 2. Unverified Email Write (email_verified: false)
 * 3. Shadow Field Injection (isAdmin: true)
 * 4. ID Poisoning (>128 char doc ID)
 * 5. Client Timestamp Forgery (createdAt != request.time)
 * 6. Cross-Tenant Child Record (projectId owned by another user)
 * 7. Terminal State Mutation (updating Completed project)
 * 8. Value Poisoning (progress > 100 or invalid type)
 * 9. Blanket List Scraping (unfiltered list query)
 * 10. Cross-User Read (get on foreign ownerId doc)
 * 11. Unbounded Array Bomb (boqItems.length > 30)
 * 12. Immutable Owner/CreatedAt Tamper on update
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Identity Spoofing', collection: 'projects', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified Email Write', collection: 'projects', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow Field Injection', collection: 'projects', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'ID Poisoning (>128 chars)', collection: 'projects', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Client Timestamp Forgery', collection: 'tasks', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Cross-Tenant Child Record', collection: 'tasks', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Terminal State Mutation', collection: 'projects', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Value Poisoning on Update', collection: 'projects', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Blanket List Scraping', collection: 'projects', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Cross-User Document Read', collection: 'safetyInspections', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unbounded Array Bomb', collection: 'estimates', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Immutable Owner Tamper', collection: 'tasks', expected: 'PERMISSION_DENIED' },
];
