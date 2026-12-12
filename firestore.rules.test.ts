// Phase 0 Security Rules Verification Spec
// Verifies all 12 Dirty Dozen payloads against firestore.rules invariants.

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read of child profile',
    operation: 'get',
    path: '/families/fam1/children/salim',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email write to family settings',
    operation: 'create',
    path: '/families/fam1',
    auth: { uid: 'fam1', email_verified: false },
    payload: { ownerId: 'fam1', activeLanguage: 'ru' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-family read attempt',
    operation: 'get',
    path: '/families/fam1/children/salim',
    auth: { uid: 'attacker', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity spoofing ownerId on create',
    operation: 'create',
    path: '/families/fam1',
    auth: { uid: 'fam1', email_verified: true },
    payload: { ownerId: 'fam2', activeLanguage: 'ru' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Ghost field injection on update',
    operation: 'update',
    path: '/families/fam1',
    auth: { uid: 'fam1', email_verified: true },
    payload: { activeLanguage: 'kz', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID poisoning in building path',
    operation: 'create',
    path: '/families/fam1/cityBuildings/' + 'a'.repeat(150),
    auth: { uid: 'fam1', email_verified: true },
    payload: { ownerId: 'fam1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client-forged createdAt timestamp',
    operation: 'create',
    path: '/families/fam1/cityBuildings/b1',
    auth: { uid: 'fam1', email_verified: true },
    payload: { ownerId: 'fam1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable ownerId mutation on update',
    operation: 'update',
    path: '/families/fam1/cityBuildings/b1',
    auth: { uid: 'fam1', email_verified: true },
    payload: { ownerId: 'otherUser' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Array overflow on learnedWords',
    operation: 'update',
    path: '/families/fam1/children/salim',
    auth: { uid: 'fam1', email_verified: true },
    payload: { learnedWords: Array.from({ length: 250 }, (_, i) => `word_${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Invalid colorHex pattern on building',
    operation: 'create',
    path: '/families/fam1/cityBuildings/b2',
    auth: { uid: 'fam1', email_verified: true },
    payload: { ownerId: 'fam1', colorHex: 'red-invalid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Invalid language enum value',
    operation: 'update',
    path: '/families/fam1',
    auth: { uid: 'fam1', email_verified: true },
    payload: { activeLanguage: 'en' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-family list query on cityBuildings',
    operation: 'list',
    path: '/families/fam1/cityBuildings',
    auth: { uid: 'attacker', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
