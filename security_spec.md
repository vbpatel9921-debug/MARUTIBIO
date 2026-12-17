# Maruti Bio Energy — Firestore Security Specification

## 1. Data Invariants
1. **Catalog Integrity (`products/{productId}`)**: Public visitors can read product listings (`get`, `list`), while only verified admins can create, update, or delete products. All string lengths, slug format, and bounded arrays (`applications <= 12`, `specifications <= 20`) are strictly enforced.
2. **Enquiry PII Isolation (`enquiries/{enquiryId}`)**: Enquiries contain customer PII (`customerName`, `mobileNumber`, `email`, `companyName`, `city`). Public visitors can only `create` enquiries with `status == 'new'` and `createdAt == request.time == updatedAt`. Only verified admins can `get`, `list`, `update`, or `delete` enquiries.
3. **Site Settings Governance (`site_settings/{settingId}`)**: Settings documents (`company`, `banner`, `seo`) are publicly readable so the website renders live company details and SEO tags, and writable exclusively by verified admins.
4. **Privilege Escalation Prevention (`admins/{uid}`)**: Users cannot self-assign admin roles. Only the bootstrapped primary admin (`email == 'vbpatel9921@gmail.com' && email_verified == true`) can create or revoke entries in `admins/{uid}`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Anonymous Product Write**: Unauthenticated user attempts `create` on `/products/p1` -> `PERMISSION_DENIED`.
2. **Non-Admin Authenticated Product Delete**: Signed-in non-admin user attempts `delete` on `/products/90mm` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Enquiry Create**: Visitor submits `/enquiries/e1` with extra key `isApproved: true` -> `PERMISSION_DENIED` (`hasOnly` check).
4. **Status Shortcutting on Enquiry Create**: Visitor submits `/enquiries/e1` with `status: 'quoted'` instead of `'new'` -> `PERMISSION_DENIED`.
5. **Backdated Timestamp on Enquiry Create**: Visitor submits `/enquiries/e1` with fake `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
6. **PII Harvesting via Enquiry List**: Signed-in non-admin user calls `list` on `/enquiries` -> `PERMISSION_DENIED`.
7. **PII Harvesting via Enquiry Get**: Signed-in non-admin user calls `get` on `/enquiries/e1` -> `PERMISSION_DENIED`.
8. **ID Poisoning on Product Create**: Attacker attempts to create `/products/<1500_char_string>` -> `PERMISSION_DENIED` (`isValidId` check).
9. **Unbounded Array Exhaustion**: Admin payload with `specifications` array > 20 items -> `PERMISSION_DENIED`.
10. **Unverified Admin Email Spoof**: User with `email: 'vbpatel9921@gmail.com'` and `email_verified: false` attempts admin write -> `PERMISSION_DENIED`.
11. **Self-Assigned Admin Role**: Non-admin user writes `/admins/<their_uid>` with `role: 'admin'` -> `PERMISSION_DENIED`.
12. **Immutable `createdAt` Tampering on Enquiry Update**: Admin update mutating `createdAt` on `/enquiries/e1` -> `PERMISSION_DENIED`.
