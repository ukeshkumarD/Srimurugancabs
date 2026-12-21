# Security Specification — Sri Murugan Cabs

## 1. Data Invariants
1. **Owner vs Extra Admin Hierarchy**: Only the verified owner account (`request.auth.token.email_verified == true` and `request.auth.token.email.lower() == 'ukesh7098@gmail.com'`) can list, create, or delete `/admin_emails/{emailId}` records. Verified extra admins (in `/admins/{uid}` or `/admin_emails/{email}`) can manage `/public_config/tariffs` but cannot add/remove other admins or remove the owner.
2. **Admin-Only Tariff Mutation**: Only a verified administrator can create or update `/public_config/tariffs`. Regular riders and unauthenticated visitors have read-only (`get`) access to `/public_config/tariffs`.
3. **No Blanket Collection Listing**: `allow list` is denied (`false`) on `/public_config`, `/admins`, and all unmatched paths. On `/admin_emails`, `allow list` is restricted exclusively to `isOwnerAdmin()`.
4. **PII Isolation on `/admin_emails`**: Non-owners can only `get` their own exact email document (`/admin_emails/{request.auth.token.email.lower()}`) to verify admin status; they cannot probe or list other admins' emails.
5. **Strict Schema & Bounds**:
   - Vehicle tariff entries (`sedan`, `suv`, `innova`, `tempo`) contain only `ratePerKm` (`5..150`), `baseFare` (`0..5000`), and `driverAllowancePerDay` (`0..5000`).
   - `/admin_emails/{emailId}` documents contain only `email` (matching lowercase doc ID, `5..128` chars, valid email pattern), `label` (`1..80` chars), `addedBy` (`== request.auth.uid`), and `createdAt` (`== request.time`).
6. **Self-Lockout Prevention**: The owner email cannot be deleted from `/admin_emails`.
7. **No Self-Privilege Escalation**: Clients cannot write `/admins/{adminId}` or create `/admin_emails/{emailId}` unless `isOwnerAdmin()`.

## 2. Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/public_config/tariffs` or `/admin_emails/*`.
2. Non-admin authenticated user writing to `/public_config/tariffs`.
3. Spoofed admin email with `email_verified: false` reading `/admin_emails` or writing `/public_config/tariffs`.
4. Non-admin attempting `setDoc` on `/admins/{theirUid}` or `/admin_emails/{theirEmail}`.
5. Extra admin attempting to list, create, or delete `/admin_emails/{anotherEmail}`.
6. Non-admin attempting `get` on another user's `/admin_emails/{otherEmail}`.
7. Owner attempting to inject an extra shadow field into `/admin_emails/{email}` or `/public_config/tariffs`.
8. Owner attempting to forge `createdAt` or `updatedAt` with a client ISO string instead of `request.time`.
9. Owner attempting to create `/admin_emails/{email}` where `data.email != emailId` or with invalid email characters.
10. Admin write setting `sedan.ratePerKm` outside `5..150` or `baseFare` below `0`.
11. Unauthenticated or non-admin user attempting `getDocs(collection(db, 'public_config'))` or `getDocs(collection(db, 'admin_emails'))`.
12. Owner attempting to set `addedBy` to another UID instead of `request.auth.uid`.
