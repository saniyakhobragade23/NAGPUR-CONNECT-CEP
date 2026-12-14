/**
 * Security Rules Verification Specification for NAGPUR CONNECT
 * Documents and verifies the Dirty Dozen adversarial payloads against firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const dirtyDozenTests: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow ghost field injection on event create',
    collectionPath: '/events/evt_shadow_01',
    operation: 'create',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    payload: {
      title: 'Hackathon',
      category: 'Competition',
      date: '2026-12-20',
      time: '10:00 AM',
      location: 'GWCET Campus, Nagpur',
      organizer: 'CSE Club',
      description: 'Annual coding event for Nagpur students.',
      imageUrl: '',
      status: 'pending',
      dataSource: 'community',
      submittedBy: 'user_1',
      reviewNote: '',
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Direct approved status bypass by non-admin',
    collectionPath: '/events/evt_bypass_02',
    operation: 'create',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    payload: {
      title: 'Bypass Event',
      category: 'Workshop',
      date: '2026-12-20',
      time: '10:00 AM',
      location: 'Sitabuldi, Nagpur',
      organizer: 'Tech Group',
      description: 'Trying to skip admin approval queue.',
      imageUrl: '',
      status: 'approved',
      dataSource: 'community',
      submittedBy: 'user_1',
      reviewNote: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity spoofing via mismatched submittedBy UID',
    collectionPath: '/events/evt_spoof_03',
    operation: 'create',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    payload: {
      title: 'Spoofed Event',
      category: 'Cultural',
      date: '2026-12-21',
      time: '5:00 PM',
      location: 'Civil Lines, Nagpur',
      organizer: 'Arts Circle',
      description: 'Attempting to impersonate another submitter.',
      imageUrl: '',
      status: 'pending',
      dataSource: 'community',
      submittedBy: 'victim_uid',
      reviewNote: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Self-moderation escalation on pending event update',
    collectionPath: '/events/evt_own_04',
    operation: 'update',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    payload: { status: 'approved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Terminal state tampering after admin approval',
    collectionPath: '/events/evt_approved_05',
    operation: 'update',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    payload: { title: 'Tampered Approved Title' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unfiltered list query attempting to scrape pending events',
    collectionPath: '/events',
    operation: 'list',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Non-admin creating directory listing',
    collectionPath: '/listings/listing_bad_07',
    operation: 'create',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    payload: { title: 'Fake Place', category: 'places' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Cross-user PII scraping on inquiries',
    collectionPath: '/inquiries/inq_other_08',
    operation: 'get',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unverified email spoofing bootstrapped admin email',
    collectionPath: '/listings/listing_spoof_09',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'deveshbawne@gmail.com', email_verified: false },
    payload: { title: 'Admin Spoof Attempt' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Path variable ID poisoning with invalid characters',
    collectionPath: '/events/invalid$id@poison',
    operation: 'create',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Backdated client timestamp spoofing on inquiry create',
    collectionPath: '/inquiries/inq_time_11',
    operation: 'create',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthorized privilege escalation in admins collection',
    collectionPath: '/admins/user_1',
    operation: 'create',
    auth: { uid: 'user_1', email: 'student@example.com', email_verified: true },
    payload: { email: 'student@example.com', displayName: 'Hacker', addedBy: 'user_1' },
    expected: 'PERMISSION_DENIED',
  },
];
