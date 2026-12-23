# Security Specification — Vantage Athletic Club

## 1. Data Invariants
1. **Developer-Only Branding**: Only a verified user with role `developer` (or bootstrapped verified email `aditya.connect.id@gmail.com`) may write to `/developerConfig/*`. Admins cannot alter Gym Name or Gym Logo.
2. **No Self-Assigned Roles**: On `/users/{userId}` create, non-developers may only create `role: "member"`. Updating `role` is restricted exclusively to `developer`.
3. **PII Isolation**: Email, phone, and member codes live exclusively in `/usersPrivate/{userId}` and are readable only by `ownerId == request.auth.uid` or Admin/Developer.
4. **Trainer Scope**: Only `trainer`, `admin`, or `developer` may create/update `/workouts`, `/diets`, `/attendance`, and `/progressLogs` for other members.
5. **Query Security**: Every `allow list` block checks `resource.data` against `request.auth.uid` or verified role checks; blanket signed-in list reads are prohibited.
6. **Temporal & Schema Integrity**: Server timestamps (`request.time`) enforced on `createdAt`/`updatedAt`, strict `hasAll`/`hasOnly` keys on create, `affectedKeys().hasOnly(...)` on update, and mandatory `.size()` bounds on every string.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Self-assign Developer Role**: `{ "uid": "u1", "displayName": "Hacker", "role": "developer", "membershipTier": "founders", "activeStatus": "active" }`
2. **Admin attempts to rename Gym**: Write `{ "gymName": "Pwned Gym" }` to `/developerConfig/brand` as `admin`.
3. **Shadow Ghost Field on User**: `{ "uid": "u1", "displayName": "A", "role": "member", "isSuperAdmin": true }`
4. **PII Cross-User Read**: Read `/usersPrivate/victimUid` as `attackerUid`.
5. **Forged Invoice Creation by Member**: Create `/invoices/inv1` with `status: "paid"` as `member`.
6. **Unverified Admin Email Spoof**: Request with `email: "aditya.connect.id@gmail.com"` and `email_verified: false`.
7. **Oversized Document ID Poisoning**: Create `/workouts/<150-char-invalid-id>`.
8. **Member Overwriting Trainer Workout**: Update `/workouts/w1` changing `title` as `member`.
9. **Spoofed Owner UID in ProgressLog**: Create `/progressLogs/p1` with `memberUid: "otherUser"` and `recordedBy: "otherUser"` as `member`.
10. **Client-Injected Past Timestamp**: Create `/inquiries/q1` with `createdAt: "2020-01-01T00:00:00Z"`.
11. **Unfiltered List Scrape of Inquiries**: `list` on `/inquiries` as signed-in `member`.
12. **Type Poisoning on Hero Video**: Update `/siteContent/hero` with `scrimOpacity: "high"` or `heading: <500-char string>`.
