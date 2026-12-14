# Security Specification — NAGPUR CONNECT

## 1. Data Invariants
1. **Public Read vs. Moderated Events**: Public visitors (unauthenticated or signed in) can read `listings`, `services`, `jobs`, and `approved` documents in `events`. Pending or rejected `events` are strictly isolated to `isAdmin()` or the original `submittedBy` owner.
2. **Identity & Email Verification**: All write operations require authentication (`request.auth != null`) and a verified email (`request.auth.token.email_verified == true`). Every user-created document (`events`, `inquiries`) enforces `incoming().submittedBy == request.auth.uid`.
3. **Moderation State Machine**: Community users can only create `events` with `status == 'pending'`, `dataSource == 'community'`, and `reviewNote == ''`. Only `isAdmin()` can set `status` to `'approved'` or `'rejected'`, or mutate `reviewNote`. Users cannot edit an event once it leaves `'pending'`.
4. **PII Isolation**: Contact form `inquiries` (containing `name`, `email`, `message`) are never readable by the public or other users; `get` and `list` require `isAdmin() || (isSignedIn() && resource.data.submittedBy == request.auth.uid)`. `events` omits submitter email PII completely.
5. **Immutable Audit Fields & Server Timestamps**: `createdAt`, `createdBy` / `submittedBy` cannot be altered after creation. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
6. **Bounded Payloads & ID Hardening**: All path IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string field has strict `.size()` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Ghost Field Injection (Events Create)**: Community user submits `{ ..., isAdminApproved: true }` on `/events/evt1` -> Rejected by `keys().hasOnly(...)`.
2. **Status Bypass (Events Create)**: Community user creates `/events/evt2` directly with `status: 'approved'` -> Rejected because non-admin creates must satisfy `status == 'pending'`.
3. **Identity Spoofing (Events Create)**: Authenticated user `uidA` creates `/events/evt3` with `submittedBy: 'uidB'` -> Rejected by `incoming().submittedBy == request.auth.uid`.
4. **Self-Moderation Escalation (Events Update)**: User `uidA` updates their pending `/events/evt3` with `{ status: 'approved' }` -> Rejected by `affectedKeys().hasOnly(...)` and `incoming().status == 'pending'`.
5. **Terminal State Tampering (Events Update)**: User `uidA` updates an already `'approved'` or `'rejected'` event -> Rejected because non-admin updates require `existing().status == 'pending'`.
6. **Pending Event Scraping (Events List)**: Unauthenticated or non-admin user queries `/events` without filtering `status == 'approved'` or `submittedBy == uid` -> Rejected by `allow list` check on `resource.data`.
7. **Admin Listing Creation by Non-Admin**: Signed-in community user creates `/listings/list1` -> Rejected by `isAdmin()`.
8. **PII Scraping (Inquiries List)**: Non-admin user `uidA` queries `/inquiries` for another user's messages -> Rejected by `resource.data.submittedBy == request.auth.uid`.
9. **Spoofed Unverified Email Admin Claim**: User with `email: 'deveshbawne@gmail.com'` and `email_verified: false` attempts admin write -> Rejected by `request.auth.token.email_verified == true`.
10. **ID Poisoning (Resource Exhaustion)**: Attacker targets `/events/<2000-char-id>` or `/events/bad$id` -> Rejected by `isValidId(eventId)`.
11. **Backdated Timestamp Spoofing**: Attacker sends `createdAt: Timestamp(2020-01-01)` -> Rejected by `incoming().createdAt == request.time`.
12. **Privilege Escalation on `/admins`**: Non-bootstrapped user attempts to write `/admins/attackerUid` -> Rejected by `isBootstrappedAdmin()`.
