# Security Specification — Eagles Wings Network CMS

## 1. Data Invariants
1. **Default Deny**: Any path not explicitly matched is denied (`allow read, write: if false`).
2. **Public Content vs. Draft Isolation**: Public visitors may only read `siteSettings/main` and documents in `programs`, `boardMembers`, and `galleryCollections` whose `status == 'published'`. Draft or archived items are strictly restricted to verified administrators (`isAdmin()`).
3. **Admin Identity Integrity**: Administrative mutations require `request.auth != null`, `request.auth.token.email_verified == true`, and membership in either the bootstrapped admin identity (`abrahammarkson@gmail.com`) or `/admins/{request.auth.uid}`. Every CMS mutation must set `updatedBy == request.auth.uid` and server timestamps `updatedAt == request.time` (and `createdAt == request.time` on creation).
4. **PII Isolation**: Collections storing personal contact data (`contactSubmissions`, `volunteerRegistrations`, `newsletterSubscribers`, `donationRecords`) NEVER permit public reads, updates, or deletes. Only verified administrators may list, read, triage (`status` updates), or remove records.
5. **Immutable Audit Fields**: `createdAt`, `referenceId`, `registrationId`, `subscriptionId`, and `receiptId` cannot be altered after creation.
6. **Volumetric & Type Bounds**: Every string field enforces strict `.size()` limits, every array enforces `.size() <= MAX` plus first-element type validation, and every document ID enforces `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated CMS Write**: Anonymous client attempts to create a document in `/programs/fake-prog`. Expected: `PERMISSION_DENIED`.
2. **Unverified Email Admin Spoof**: Signed-in user with `email: "abrahammarkson@gmail.com"` and `email_verified: false` attempts to update `/siteSettings/main`. Expected: `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: Non-admin signed-in user attempts to write `/admins/{ownUid}` with `{ role: "admin" }`. Expected: `PERMISSION_DENIED`.
4. **Shadow / Ghost Field Injection**: Admin attempts to create `/boardMembers/member-1` with an extra unlisted key `isSuperUser: true`. Expected: `PERMISSION_DENIED`.
5. **Draft Content Leak**: Unauthenticated user attempts to `get` or `list` a `/programs/draft-event` where `status == 'draft'`. Expected: `PERMISSION_DENIED`.
6. **PII Scraping on Volunteers**: Authenticated non-admin user attempts `list` or `get` on `/volunteerRegistrations/vol-1`. Expected: `PERMISSION_DENIED`.
7. **PII Scraping on Donations**: Authenticated non-admin user attempts `get` on `/donationRecords/rec-1`. Expected: `PERMISSION_DENIED`.
8. **ID Poisoning Attack**: Admin attempts to create `/programs/invalid..path$id!with*badchars`. Expected: `PERMISSION_DENIED`.
9. **Resource Exhaustion / Oversized String**: Admin attempts to update `/siteSettings/main` with a 50,000-character `heroHeadline`. Expected: `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Admin attempts to create `/boardMembers/m-2` with a backdated `createdAt` not equal to `request.time`. Expected: `PERMISSION_DENIED`.
11. **UpdatedBy Identity Spoofing**: Admin attempts to update `/programs/riverdale-sept-2025` with `updatedBy: "someone-else-uid"`. Expected: `PERMISSION_DENIED`.
12. **Terminal State Violation / Illegal Status Injection**: Public visitor submits `/contactSubmissions/sub-1` with `status: "resolved"` instead of `"new"` or attempts to overwrite an existing submission. Expected: `PERMISSION_DENIED`.
