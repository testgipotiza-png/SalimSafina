# Security Specification — SALIM & SAFINA — MAGIC WORLD

## 1. Data Invariants
1. **Family Ownership**: Every document under `/families/{familyId}` and its subcollections (`children`, `cityBuildings`, `blockBuilds`, `familyRooms`) belongs strictly to the verified parent account whose `request.auth.uid == familyId` and `data.ownerId == request.auth.uid`.
2. **No Cross-Family Reads/Lists**: No user may read, list, create, update, or delete another family's settings, child profiles, buildings, or private rooms.
3. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot be modified after creation. `createdAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.
4. **Bounded Payloads**: All strings have explicit `.size()` bounds; all arrays (`unlockedWorlds`, `learnedWords`, `completedQuests`, `blocks`) have strict `.size()` upper limits to prevent resource exhaustion.
5. **No Ghost Fields**: Every collection enforces `keys().hasAll(...)` and `keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read** of `/families/fam1/children/salim`.
2. **Unverified email write** (`email_verified: false`) to `/families/fam1`.
3. **Cross-family read** (`auth.uid = 'attacker'` reading `/families/fam1/children/salim`).
4. **Identity spoofing on create** (`auth.uid = 'fam1'`, `ownerId = 'fam2'` on `/families/fam1`).
5. **Ghost field injection (Shadow Update)** (`isAdmin: true` added to `/families/fam1`).
6. **ID poisoning** (200-char or invalid-char `{buildingId}` like `bad/../../id`).
7. **Timestamp tampering on create** (`createdAt` set to past client Date instead of `request.time`).
8. **Immutable field mutation on update** (changing `ownerId` or `createdAt` on `/families/fam1/cityBuildings/b1`).
9. **Array overflow** (`learnedWords` with 250 items > 200 max on `children/salim`).
10. **Invalid colorHex pattern** (`colorHex: "not-a-color"` on `cityBuildings/b1`).
11. **Invalid enum value** (`activeLanguage: "en"` instead of `"ru"` or `"kz"` on `/families/fam1`).
12. **Blanket list scraping** (`list` query on `/families` or subcollection without `familyId == auth.uid`).
