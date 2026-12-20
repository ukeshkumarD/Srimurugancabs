# Security Specification — Sri Murugan Cabs

## 1. Data Invariants
1. **Admin-Only Tariff Mutation**: Only a verified administrator (`request.auth.token.email_verified == true` matching the bootstrapped owner email or `/admins/$(request.auth.uid)`) can create or update `/public_config/tariffs`. Regular riders and unauthenticated visitors have read-only (`get`) access to `/public_config/tariffs`.
2. **No Blanket Collection Listing**: `allow list` is denied (`false`) on `/public_config`, `/admins`, and all unmatched paths.
3. **Strict Schema & Bounds**: Every vehicle tariff entry (`sedan`, `suv`, `innova`, `tempo`) must contain only `ratePerKm` (`5..150`), `baseFare` (`0..5000`), and `driverAllowancePerDay` (`0..5000`).
4. **Server Temporal Integrity**: `updatedAt` on `/public_config/tariffs` must equal `request.time`.
5. **No Self-Privilege Escalation**: Clients cannot create, update, or delete `/admins/{adminId}` documents.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/public_config/tariffs`.
2. Non-admin authenticated user write to `/public_config/tariffs`.
3. Spoofed admin email with `email_verified: false` writing to `/public_config/tariffs`.
4. Non-admin attempting `setDoc` on `/admins/{theirUid}` to escalate privileges.
5. Admin write adding an extra shadow field (e.g., `shadowAdmin: true`) to `/public_config/tariffs`.
6. Admin write setting `sedan.ratePerKm` below minimum (`1`) or above maximum (`9999`).
7. Admin write setting `sedan.baseFare` to negative (`-100`).
8. Admin write forging `updatedAt` with a client ISO string instead of `request.time`.
9. Admin write injecting an arbitrary vehicle key (e.g., `rates.chopper`).
10. Admin write omitting required vehicle key (`tempo`) or required numeric field (`driverAllowancePerDay`).
11. Unauthenticated or non-admin user attempting `getDocs(collection(db, 'public_config'))` list query.
12. Any user attempting `deleteDoc` on `/public_config/tariffs` or writing to `/public_config/arbitraryId` (1.5KB junk ID).
