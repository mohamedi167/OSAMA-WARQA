# Security Specification — Wedding Invitation (Shahd & Ziyad)

## 1. Data Invariants
1. Guests can read ONLY the singleton document `/settings/invitation` (no collection listing, no access to `/admins/*`).
2. Only an authenticated admin whose UID exists in `/admins/{uid}` OR whose verified email matches the bootstrapped project owner (`mohamednosseir033@gmail.com` with `email_verified == true`) can create or update `/settings/invitation`.
3. Every write to `/settings/invitation` must satisfy `isValidInvitation(incoming())`: exact allowed keys, strict types, string size caps synced with `firebase-blueprint.json`, valid `eventDateTime` ISO regex, valid `whatsappNumber` pattern, and server timestamp (`updatedAt == request.time`).
4. Clients can NEVER write, list, or delete documents in `/admins/*`; admin provisioning is performed exclusively in the Firebase Console.
5. Firebase Storage allows public read on `/invitation/{fileName}` for the wedding audio track, and restricts uploads strictly to authenticated admins, audio MIME types (`audio/.*`), and files `<= 15MB`.

## 2. The "Dirty Dozen" Rejected Payloads
1. Unauthenticated `update` to `/settings/invitation` -> `PERMISSION_DENIED`.
2. Non-admin authenticated user `update` to `/settings/invitation` -> `PERMISSION_DENIED`.
3. Spoofed email token (`email == 'mohamednosseir033@gmail.com'`, `email_verified == false`) -> `PERMISSION_DENIED`.
4. Shadow field injection (`{ ...valid, isVerified: true }`) -> `PERMISSION_DENIED`.
5. Oversized `loveNote` (> 600 chars) -> `PERMISSION_DENIED`.
6. Oversized `songUrl` (> 1200 chars) or non-string `songUrl` -> `PERMISSION_DENIED`.
7. Invalid `eventDateTime` (`"not-a-date"`) failing regex -> `PERMISSION_DENIED`.
8. Invalid `whatsappNumber` containing script/letters (`"javascript:alert(1)"`) -> `PERMISSION_DENIED`.
9. Client-forged `updatedAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`.
10. Document ID poisoning (`/settings/../../../evil` or ID > 128 chars) -> `PERMISSION_DENIED`.
11. Self-promotion write to `/admins/{attackerUid}` -> `PERMISSION_DENIED`.
12. Unauthorized `list` query on `/settings` or `/admins` -> `PERMISSION_DENIED`.
