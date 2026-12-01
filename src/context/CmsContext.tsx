import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  AREAS_OF_NEED,
  BOARD_OF_DIRECTORS,
  DOCUMENTED_SPONSORS_AND_PARTNERS,
  GALLERY_COLLECTIONS,
  HERO_CONTENT,
  MISSION_AND_PURPOSE,
  OUTREACH_EVENTS,
  SITE_INFO,
  type AreaOfNeed,
  type BoardMember,
  type GalleryCollection,
  type OutreachEvent,
} from '../data/ewnData';
import {
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  isSafeExternalUrl,
  isSafeMediaUrl,
  logFirestoreError,
  slugifyId,
} from '../firebase';

export interface ImpactStat {
  value: string;
  label: string;
}

export interface CmsSiteSettings {
  name: string;
  shortName: string;
  tagline: string;
  subtitle: string;
  footerTagline: string;
  email: string;
  zelleEmail: string;
  facebookUrl: string;
  logo: string;
  missionBanner: string;
  heroKicker: string;
  heroHeadline: string;
  heroParagraphs: string[];
  missionStatement: string;
  purposeStatement: string;
  operationalScope: string;
  donateCalloutHeading: string;
  donateCalloutBody: string;
  areasOfNeed: AreaOfNeed[];
  partnersAndSponsors: string[];
  impactStats: ImpactStat[];
  updatedAt?: Timestamp | null;
  updatedBy?: string;
}

export type ContentStatus = 'published' | 'draft' | 'archived';

export interface CmsProgram extends OutreachEvent {
  status: ContentStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  updatedBy?: string;
}

export interface CmsBoardMember extends BoardMember {
  displayOrder: number;
  status: 'published' | 'draft';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  updatedBy?: string;
}

export interface CmsGalleryCollection extends GalleryCollection {
  displayOrder: number;
  status: 'published' | 'draft';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  updatedBy?: string;
}

export interface CmsContactSubmission {
  id: string;
  referenceId: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CmsVolunteerRegistration {
  id: string;
  registrationId: string;
  fullName: string;
  email: string;
  phone?: string;
  interests: string[];
  medicalCredential?: string;
  availabilityDays: string[];
  commitment: string;
  regionPreference: string;
  notes?: string;
  status: 'new' | 'contacted' | 'active' | 'archived';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CmsNewsletterSubscriber {
  id: string;
  subscriptionId: string;
  email: string;
  status: 'active' | 'unsubscribed';
  subscribedAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CmsDonationRecord {
  id: string;
  receiptId: string;
  amountCents: number;
  currency: string;
  frequency: 'one-time' | 'monthly';
  designationLabel: string;
  donorName: string;
  donorEmail: string;
  method: 'card' | 'zelle';
  gatewayMode: 'stripe' | 'secure_gateway' | 'zelle_direct';
  status: 'confirmed' | 'pending_zelle' | 'reconciled';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CmsAdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'editor';
  addedBy: string;
  createdAt?: Timestamp | null;
}

export const DEFAULT_IMPACT_STATS: ImpactStat[] = [
  {
    value: '205',
    label: 'Individuals assisted at Mbato Ofeme, Umuahia, Nigeria · Dec 26, 2024',
  },
  {
    value: '135',
    label: 'Neighbors served at Riverdale, MD Food & Health Fair · Sept 13, 2025',
  },
  {
    value: '~100 / day',
    label: 'Average patients treated across 5 Managua clinics · July 2024',
  },
  {
    value: '185',
    label: '135 adults & 50 children served in Owings Mills, MD · Mar 30, 2024',
  },
];

export const DEFAULT_SITE_SETTINGS: CmsSiteSettings = {
  name: SITE_INFO.name,
  shortName: SITE_INFO.shortName,
  tagline: SITE_INFO.tagline,
  subtitle: SITE_INFO.subtitle,
  footerTagline: SITE_INFO.footerTagline,
  email: SITE_INFO.email,
  zelleEmail: SITE_INFO.zelleEmail,
  facebookUrl: SITE_INFO.facebookUrl,
  logo: SITE_INFO.logo,
  missionBanner: SITE_INFO.missionBanner,
  heroKicker: HERO_CONTENT.kicker,
  heroHeadline: HERO_CONTENT.headline,
  heroParagraphs: [...HERO_CONTENT.paragraphs],
  missionStatement: MISSION_AND_PURPOSE.missionStatement,
  purposeStatement: MISSION_AND_PURPOSE.purposeStatement,
  operationalScope: MISSION_AND_PURPOSE.operationalScope,
  donateCalloutHeading: MISSION_AND_PURPOSE.donateCalloutHeading,
  donateCalloutBody: MISSION_AND_PURPOSE.donateCalloutBody,
  areasOfNeed: AREAS_OF_NEED.map((a) => ({ ...a })),
  partnersAndSponsors: [...DOCUMENTED_SPONSORS_AND_PARTNERS],
  impactStats: DEFAULT_IMPACT_STATS.map((s) => ({ ...s })),
};

const DEFAULT_CMS_PROGRAMS: CmsProgram[] = OUTREACH_EVENTS.map((ev) => ({
  ...ev,
  featured: Boolean(ev.featured),
  status: 'published',
}));

const DEFAULT_CMS_BOARD: CmsBoardMember[] = BOARD_OF_DIRECTORS.map((m, idx) => ({
  ...m,
  displayOrder: idx + 1,
  status: 'published',
}));

const DEFAULT_CMS_GALLERY: CmsGalleryCollection[] = GALLERY_COLLECTIONS.map((col, idx) => ({
  ...col,
  displayOrder: idx + 1,
  status: 'published',
}));

/** Unique built-in /media/ assets for the CMS media library picker */
export const BUILTIN_MEDIA_ASSETS: string[] = Array.from(
  new Set([
    SITE_INFO.logo,
    SITE_INFO.missionBanner,
    ...BOARD_OF_DIRECTORS.map((m) => m.image),
    ...OUTREACH_EVENTS.flatMap((e) => e.images.slice(0, 4)),
    ...GALLERY_COLLECTIONS.flatMap((c) => c.images),
  ])
);

interface CmsContextValue {
  // Auth & Role
  user: User | null;
  emailVerified: boolean;
  authReady: boolean;
  isAdmin: boolean;
  isPrimaryAdmin: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithEmailPassword: (email: string, password: string) => Promise<boolean>;
  registerWithEmailPassword: (email: string, password: string) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  signOutUser: () => Promise<void>;

  // Live Public Data (published-only for public views; falls back seamlessly to verified baseline)
  siteSettings: CmsSiteSettings;
  programs: CmsProgram[];
  boardMembers: CmsBoardMember[];
  galleryCollections: CmsGalleryCollection[];

  // Full Admin Data (includes drafts/archived + PII inbox collections)
  allPrograms: CmsProgram[];
  allBoardMembers: CmsBoardMember[];
  allGalleryCollections: CmsGalleryCollection[];
  contactSubmissions: CmsContactSubmission[];
  volunteerRegistrations: CmsVolunteerRegistration[];
  newsletterSubscribers: CmsNewsletterSubscriber[];
  donationRecords: CmsDonationRecord[];
  adminUsers: CmsAdminUser[];

  // Database Sync State
  isDatabaseSeeded: boolean;
  seeding: boolean;
  seedInitialContent: () => Promise<void>;

  // CMS Mutations (Admin Only)
  saveSiteSettings: (settings: CmsSiteSettings) => Promise<void>;
  saveProgram: (program: Omit<CmsProgram, 'createdAt' | 'updatedAt' | 'updatedBy'>, isNew: boolean) => Promise<string>;
  deleteProgram: (id: string) => Promise<void>;
  saveBoardMember: (member: Omit<CmsBoardMember, 'createdAt' | 'updatedAt' | 'updatedBy'>, isNew: boolean) => Promise<string>;
  deleteBoardMember: (id: string) => Promise<void>;
  saveGalleryCollection: (col: Omit<CmsGalleryCollection, 'createdAt' | 'updatedAt' | 'updatedBy'>, isNew: boolean) => Promise<string>;
  deleteGalleryCollection: (id: string) => Promise<void>;
  updateSubmissionStatus: (
    colName: 'contactSubmissions' | 'volunteerRegistrations' | 'newsletterSubscribers' | 'donationRecords',
    id: string,
    status: string
  ) => Promise<void>;
  deleteSubmissionRecord: (
    colName: 'contactSubmissions' | 'volunteerRegistrations' | 'newsletterSubscribers' | 'donationRecords',
    id: string
  ) => Promise<void>;
  addAdminUser: (uid: string, email: string, displayName: string, role: 'admin' | 'editor') => Promise<void>;
  removeAdminUser: (uid: string) => Promise<void>;

  // Public Form Intake Persistence (Write-Only into Firestore)
  recordContactSubmission: (payload: {
    referenceId: string;
    name: string;
    email: string;
    topic: string;
    message: string;
  }) => Promise<void>;
  recordVolunteerRegistration: (payload: {
    registrationId: string;
    fullName: string;
    email: string;
    phone?: string;
    interests: string[];
    medicalCredential?: string;
    availabilityDays: string[];
    commitment: string;
    regionPreference: string;
    notes?: string;
  }) => Promise<void>;
  recordNewsletterSubscription: (payload: {
    subscriptionId: string;
    email: string;
  }) => Promise<void>;
  recordDonationReceipt: (payload: {
    receiptId: string;
    amountCents: number;
    currency: string;
    frequency: 'one-time' | 'monthly';
    designationLabel: string;
    donorName: string;
    donorEmail: string;
    method: 'card' | 'zelle';
    gatewayMode: 'stripe' | 'secure_gateway' | 'zelle_direct';
    status: 'confirmed' | 'pending_zelle';
  }) => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function sanitizeString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function sanitizeUrlList(urls: string[], maxItems: number): string[] {
  return urls
    .map((u) => u.trim())
    .filter((u) => isSafeMediaUrl(u))
    .slice(0, maxItems);
}

function sanitizeStringList(items: string[], maxItems: number, maxLen = 1000): string[] {
  return items
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPrimaryAdmin, setIsPrimaryAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Remote Firestore docs (null/empty until loaded or seeded)
  const [remoteSettings, setRemoteSettings] = useState<CmsSiteSettings | null>(null);
  const [remotePrograms, setRemotePrograms] = useState<CmsProgram[] | null>(null);
  const [remoteBoard, setRemoteBoard] = useState<CmsBoardMember[] | null>(null);
  const [remoteGallery, setRemoteGallery] = useState<CmsGalleryCollection[] | null>(null);

  // Admin-only collections
  const [contactSubmissions, setContactSubmissions] = useState<CmsContactSubmission[]>([]);
  const [volunteerRegistrations, setVolunteerRegistrations] = useState<CmsVolunteerRegistration[]>([]);
  const [newsletterSubscribers, setNewsletterSubscribers] = useState<CmsNewsletterSubscriber[]>([]);
  const [donationRecords, setDonationRecords] = useState<CmsDonationRecord[]>([]);
  const [adminUsers, setAdminUsers] = useState<CmsAdminUser[]>([]);
  const [seeding, setSeeding] = useState(false);

  // 1. Auth Listener & Role Resolution
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setEmailVerified(Boolean(nextUser?.emailVerified));
      setAuthError(null);
      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
        setAuthReady(true);
        return;
      }

      const primary = nextUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
      setIsPrimaryAdmin(primary);

      if (primary) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(snap.exists());
      } catch (err) {
        logFirestoreError(err, OperationType.GET, `admins/${nextUser.uid}`);
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // 2. Public Content Listeners (Real-time sync for siteSettings, programs, boardMembers, galleryCollections)
  useEffect(() => {
    if (!authReady) return;

    const unsubSettings = onSnapshot(
      doc(db, 'siteSettings', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as CmsSiteSettings;
          setRemoteSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...data,
          });
        } else {
          setRemoteSettings(null);
        }
      },
      (err) => {
        logFirestoreError(err, OperationType.GET, 'siteSettings/main');
      }
    );

    const programsQuery = isPrimaryAdmin
      ? collection(db, 'programs')
      : query(collection(db, 'programs'), where('status', '==', 'published'));

    const unsubPrograms = onSnapshot(
      programsQuery,
      (snap) => {
        if (snap.empty) {
          setRemotePrograms([]);
          return;
        }
        const rows: CmsProgram[] = snap.docs
          .map((d) => ({
            ...(d.data() as Omit<CmsProgram, 'id'>),
            id: d.id,
          }))
          .sort((a, b) => (b.sortDate || '').localeCompare(a.sortDate || ''));
        setRemotePrograms(rows);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, 'programs');
      }
    );

    const boardQuery = isPrimaryAdmin
      ? collection(db, 'boardMembers')
      : query(collection(db, 'boardMembers'), where('status', '==', 'published'));

    const unsubBoard = onSnapshot(
      boardQuery,
      (snap) => {
        if (snap.empty) {
          setRemoteBoard([]);
          return;
        }
        const rows: CmsBoardMember[] = snap.docs
          .map((d) => ({
            ...(d.data() as Omit<CmsBoardMember, 'id'>),
            id: d.id,
          }))
          .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
        setRemoteBoard(rows);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, 'boardMembers');
      }
    );

    const galleryQuery = isPrimaryAdmin
      ? collection(db, 'galleryCollections')
      : query(collection(db, 'galleryCollections'), where('status', '==', 'published'));

    const unsubGallery = onSnapshot(
      galleryQuery,
      (snap) => {
        if (snap.empty) {
          setRemoteGallery([]);
          return;
        }
        const rows: CmsGalleryCollection[] = snap.docs
          .map((d) => ({
            ...(d.data() as Omit<CmsGalleryCollection, 'id'>),
            id: d.id,
          }))
          .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
        setRemoteGallery(rows);
      },
      (err) => {
        logFirestoreError(err, OperationType.LIST, 'galleryCollections');
      }
    );

    return () => {
      unsubSettings();
      unsubPrograms();
      unsubBoard();
      unsubGallery();
    };
  }, [authReady, isPrimaryAdmin]);

  // 3. Admin-Only PII Collections Listeners (Only attached when authReady && isPrimaryAdmin)
  useEffect(() => {
    if (!authReady || !isPrimaryAdmin) {
      setContactSubmissions([]);
      setVolunteerRegistrations([]);
      setNewsletterSubscribers([]);
      setDonationRecords([]);
      setAdminUsers([]);
      return;
    }

    const sortByTimeDesc = <T extends { createdAt?: Timestamp | null; subscribedAt?: Timestamp | null }>(
      list: T[]
    ) =>
      [...list].sort((a, b) => {
        const ta = (a.createdAt ?? a.subscribedAt)?.toMillis?.() ?? 0;
        const tb = (b.createdAt ?? b.subscribedAt)?.toMillis?.() ?? 0;
        return tb - ta;
      });

    const unsubContacts = onSnapshot(
      collection(db, 'contactSubmissions'),
      (snap) => {
        setContactSubmissions(
          sortByTimeDesc(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<CmsContactSubmission, 'id'>),
              id: d.id,
            }))
          )
        );
      },
      (err) => logFirestoreError(err, OperationType.LIST, 'contactSubmissions')
    );

    const unsubVolunteers = onSnapshot(
      collection(db, 'volunteerRegistrations'),
      (snap) => {
        setVolunteerRegistrations(
          sortByTimeDesc(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<CmsVolunteerRegistration, 'id'>),
              id: d.id,
            }))
          )
        );
      },
      (err) => logFirestoreError(err, OperationType.LIST, 'volunteerRegistrations')
    );

    const unsubNewsletter = onSnapshot(
      collection(db, 'newsletterSubscribers'),
      (snap) => {
        setNewsletterSubscribers(
          sortByTimeDesc(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<CmsNewsletterSubscriber, 'id'>),
              id: d.id,
            }))
          )
        );
      },
      (err) => logFirestoreError(err, OperationType.LIST, 'newsletterSubscribers')
    );

    const unsubDonations = onSnapshot(
      collection(db, 'donationRecords'),
      (snap) => {
        setDonationRecords(
          sortByTimeDesc(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<CmsDonationRecord, 'id'>),
              id: d.id,
            }))
          )
        );
      },
      (err) => logFirestoreError(err, OperationType.LIST, 'donationRecords')
    );

    const unsubAdmins = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        setAdminUsers(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<CmsAdminUser, 'uid'>),
            uid: d.id,
          }))
        );
      },
      (err) => logFirestoreError(err, OperationType.LIST, 'admins')
    );

    return () => {
      unsubContacts();
      unsubVolunteers();
      unsubNewsletter();
      unsubDonations();
      unsubAdmins();
    };
  }, [authReady, isPrimaryAdmin]);

  const formatAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please check your credentials or use Forgot password.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Please sign in or reset your password.';
      case 'auth/weak-password':
        return 'Password is too weak. Please choose at least 8 characters.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a few minutes and try again.';
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is not yet enabled in Firebase Console. Enable it under Authentication → Sign-in method → Email/Password.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Contact the primary administrator.';
      default:
        return err instanceof Error ? err.message : 'Unable to complete authentication.';
    }
  };

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithEmailPassword = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError('Please enter a valid email address as your username.');
      return false;
    }
    if (!password) {
      setAuthError('Please enter your password.');
      return false;
    }
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      return true;
    } catch (err) {
      setAuthError(formatAuthError(err));
      return false;
    }
  }, []);

  const registerWithEmailPassword = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError('Please enter a valid email address.');
      return false;
    }
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return false;
    }
    try {
      const credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      try {
        await sendEmailVerification(credential.user);
      } catch {
        // User can resend verification from the verification gate if needed
      }
      return true;
    } catch (err) {
      setAuthError(formatAuthError(err));
      return false;
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError('Please enter the email address associated with your account.');
      return false;
    }
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      return true;
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      // Avoid leaking whether an email is registered
      if (code === 'auth/user-not-found') {
        return true;
      }
      setAuthError(formatAuthError(err));
      return false;
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    setAuthError(null);
    if (!auth.currentUser) {
      setAuthError('Please sign in first to send a verification email.');
      return;
    }
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }, []);

  const refreshVerificationStatus = useCallback(async () => {
    setAuthError(null);
    const current = auth.currentUser;
    if (!current) return false;
    try {
      await current.reload();
      await current.getIdToken(true);
      const refreshed = auth.currentUser;
      if (!refreshed) return false;
      setUser(refreshed);
      setEmailVerified(Boolean(refreshed.emailVerified));
      if (!refreshed.emailVerified) {
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
        return false;
      }
      const primary = refreshed.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
      setIsPrimaryAdmin(primary);
      if (primary) {
        setIsAdmin(true);
        return true;
      }
      try {
        const snap = await getDoc(doc(db, 'admins', refreshed.uid));
        const hasAdminDoc = snap.exists();
        setIsAdmin(hasAdminDoc);
        return hasAdminDoc;
      } catch (err) {
        logFirestoreError(err, OperationType.GET, `admins/${refreshed.uid}`);
        setIsAdmin(false);
        return false;
      }
    } catch (err) {
      setAuthError(formatAuthError(err));
      return false;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  // Seed initial verified Eagles Wings Network content into Firestore
  const seedInitialContent = useCallback(async () => {
    if (!auth.currentUser || !isAdmin) {
      throw new Error('Administrator sign-in is required to initialize CMS content.');
    }
    setSeeding(true);
    const uid = auth.currentUser.uid;
    try {
      const batch = writeBatch(db);

      // 1. Site settings
      batch.set(doc(db, 'siteSettings', 'main'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });

      // 2. Programs
      for (const prog of DEFAULT_CMS_PROGRAMS) {
        const docPayload: Record<string, unknown> = {
          slug: prog.slug,
          title: prog.title,
          date: prog.date,
          sortDate: prog.sortDate,
          category: prog.category,
          categoryLabel: prog.categoryLabel,
          location: prog.location,
          summary: prog.summary,
          highlights: prog.highlights.slice(0, 20),
          metrics: prog.metrics.slice(0, 8),
          bodyParagraphs: prog.bodyParagraphs.slice(0, 20),
          images: sanitizeUrlList(prog.images, 60),
          featured: Boolean(prog.featured),
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        };
        if (prog.partners?.length) docPayload.partners = prog.partners.slice(0, 20);
        if (prog.sponsors?.length) docPayload.sponsors = prog.sponsors.slice(0, 20);
        if (prog.sections?.length) docPayload.sections = prog.sections.slice(0, 15);
        batch.set(doc(db, 'programs', prog.id), docPayload);
      }

      // 3. Board members
      for (const member of DEFAULT_CMS_BOARD) {
        batch.set(doc(db, 'boardMembers', member.id), {
          name: member.name,
          role: member.role,
          specialty: member.specialty,
          image: member.image,
          bio: member.bio.slice(0, 12),
          displayOrder: member.displayOrder,
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }

      // 4. Gallery collections
      for (const col of DEFAULT_CMS_GALLERY) {
        const colPayload: Record<string, unknown> = {
          title: col.title,
          date: col.date,
          location: col.location,
          category: col.category,
          categoryLabel: col.categoryLabel,
          description: col.description,
          images: sanitizeUrlList(col.images, 60),
          displayOrder: col.displayOrder,
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        };
        if (col.linkedUpdateSlug) {
          colPayload.linkedUpdateSlug = col.linkedUpdateSlug;
        }
        batch.set(doc(db, 'galleryCollections', col.id), colPayload);
      }

      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'cms_seed_batch');
    } finally {
      setSeeding(false);
    }
  }, [isAdmin]);

  // Save Site Settings
  const saveSiteSettings = useCallback(async (settings: CmsSiteSettings) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in as an administrator.');
    if (!isSafeExternalUrl(settings.facebookUrl)) {
      throw new Error('Facebook URL must be a valid https:// or http:// link.');
    }
    if (!isSafeMediaUrl(settings.logo) || !isSafeMediaUrl(settings.missionBanner)) {
      throw new Error('Logo and banner paths must be valid /media/... paths or https:// URLs.');
    }

    const payload = {
      name: sanitizeString(settings.name, 120),
      shortName: sanitizeString(settings.shortName, 24),
      tagline: sanitizeString(settings.tagline, 240),
      subtitle: sanitizeString(settings.subtitle, 120),
      footerTagline: sanitizeString(settings.footerTagline, 240),
      email: sanitizeString(settings.email, 160),
      zelleEmail: sanitizeString(settings.zelleEmail, 160),
      facebookUrl: sanitizeString(settings.facebookUrl, 400),
      logo: sanitizeString(settings.logo, 500),
      missionBanner: sanitizeString(settings.missionBanner, 500),
      heroKicker: sanitizeString(settings.heroKicker, 160),
      heroHeadline: sanitizeString(settings.heroHeadline, 240),
      heroParagraphs: sanitizeStringList(settings.heroParagraphs, 6, 1500),
      missionStatement: sanitizeString(settings.missionStatement, 1500),
      purposeStatement: sanitizeString(settings.purposeStatement, 1500),
      operationalScope: sanitizeString(settings.operationalScope, 1000),
      donateCalloutHeading: sanitizeString(settings.donateCalloutHeading, 120),
      donateCalloutBody: sanitizeString(settings.donateCalloutBody, 1200),
      areasOfNeed: settings.areasOfNeed.slice(0, 12).map((a, idx) => ({
        index: String(idx + 1).padStart(2, '0'),
        title: sanitizeString(a.title, 100),
        description: sanitizeString(a.description, 400),
      })),
      partnersAndSponsors: sanitizeStringList(settings.partnersAndSponsors, 30, 160),
      impactStats: settings.impactStats.slice(0, 6).map((s) => ({
        value: sanitizeString(s.value, 40),
        label: sanitizeString(s.label, 200),
      })),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };

    try {
      await setDoc(doc(db, 'siteSettings', 'main'), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/main');
    }
  }, []);

  // Save Program
  const saveProgram = useCallback(
    async (
      program: Omit<CmsProgram, 'createdAt' | 'updatedAt' | 'updatedBy'>,
      isNew: boolean
    ): Promise<string> => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Please sign in as an administrator.');
      const docId = isNew ? slugifyId(program.id || program.slug || program.title) : program.id;
      const cleanSlug = slugifyId(program.slug || program.title);

      const basePayload: Record<string, unknown> = {
        slug: cleanSlug,
        title: sanitizeString(program.title, 200),
        date: sanitizeString(program.date, 80),
        sortDate: /^\d{4}(-\d{2}){0,2}$/.test(program.sortDate.trim())
          ? program.sortDate.trim()
          : new Date().toISOString().slice(0, 10),
        category: program.category,
        categoryLabel: sanitizeString(program.categoryLabel, 100),
        location: sanitizeString(program.location, 160),
        summary: sanitizeString(program.summary, 1000),
        highlights: sanitizeStringList(program.highlights, 20, 400),
        metrics: program.metrics
          .filter((m) => m.label.trim() && m.value.trim())
          .slice(0, 8)
          .map((m) => ({
            label: sanitizeString(m.label, 60),
            value: sanitizeString(m.value, 40),
          })),
        bodyParagraphs: sanitizeStringList(program.bodyParagraphs, 20, 2000),
        images: sanitizeUrlList(program.images, 60),
        featured: Boolean(program.featured),
        status: program.status,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };

      const partners = sanitizeStringList(program.partners || [], 20, 160);
      if (partners.length > 0) basePayload.partners = partners;
      const sponsors = sanitizeStringList(program.sponsors || [], 20, 200);
      if (sponsors.length > 0) basePayload.sponsors = sponsors;
      const sections = (program.sections || [])
        .filter((s) => s.heading.trim() && s.body.trim())
        .slice(0, 15)
        .map((s) => ({
          heading: sanitizeString(s.heading, 140),
          body: sanitizeString(s.body, 2500),
        }));
      if (sections.length > 0) basePayload.sections = sections;

      const ref = doc(db, 'programs', docId);
      try {
        const existingSnap = await getDoc(ref);
        if (isNew || !existingSnap.exists()) {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        } else {
          await updateDoc(ref, basePayload);
        }
        return docId;
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `programs/${docId}`);
      }
    },
    []
  );

  const deleteProgram = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'programs', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `programs/${id}`);
    }
  }, []);

  // Save Board Member
  const saveBoardMember = useCallback(
    async (
      member: Omit<CmsBoardMember, 'createdAt' | 'updatedAt' | 'updatedBy'>,
      isNew: boolean
    ): Promise<string> => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Please sign in as an administrator.');
      if (!isSafeMediaUrl(member.image)) {
        throw new Error('Portrait image must be a /media/... path or https:// URL.');
      }

      const docId = isNew ? slugifyId(member.id || member.name) : member.id;
      const basePayload = {
        name: sanitizeString(member.name, 120),
        role: sanitizeString(member.role, 120),
        specialty: sanitizeString(member.specialty, 160),
        image: sanitizeString(member.image, 500),
        bio: sanitizeStringList(member.bio, 12, 2000),
        displayOrder: Math.max(0, Math.min(1000, Number(member.displayOrder) || 1)),
        status: member.status,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };

      const ref = doc(db, 'boardMembers', docId);
      try {
        const existingSnap = await getDoc(ref);
        if (isNew || !existingSnap.exists()) {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        } else {
          await updateDoc(ref, basePayload);
        }
        return docId;
      } catch (err) {
        handleFirestoreError(
          err,
          isNew ? OperationType.CREATE : OperationType.UPDATE,
          `boardMembers/${docId}`
        );
      }
    },
    []
  );

  const deleteBoardMember = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'boardMembers', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `boardMembers/${id}`);
    }
  }, []);

  // Save Gallery Collection
  const saveGalleryCollection = useCallback(
    async (
      col: Omit<CmsGalleryCollection, 'createdAt' | 'updatedAt' | 'updatedBy'>,
      isNew: boolean
    ): Promise<string> => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Please sign in as an administrator.');
      const docId = isNew ? slugifyId(col.id || `${col.title}-gallery`) : col.id;
      const cleanImages = sanitizeUrlList(col.images, 60);
      if (cleanImages.length === 0) {
        throw new Error('Please include at least one valid image path or https:// image URL.');
      }

      const basePayload: Record<string, unknown> = {
        title: sanitizeString(col.title, 200),
        date: sanitizeString(col.date, 80),
        location: sanitizeString(col.location, 160),
        category: col.category,
        categoryLabel: sanitizeString(col.categoryLabel, 100),
        description: sanitizeString(col.description, 1000),
        images: cleanImages,
        displayOrder: Math.max(0, Math.min(1000, Number(col.displayOrder) || 1)),
        status: col.status,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      };

      if (col.linkedUpdateSlug?.trim()) {
        basePayload.linkedUpdateSlug = sanitizeString(col.linkedUpdateSlug, 140);
      }

      const ref = doc(db, 'galleryCollections', docId);
      try {
        const existingSnap = await getDoc(ref);
        if (isNew || !existingSnap.exists()) {
          await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
        } else {
          await updateDoc(ref, basePayload);
        }
        return docId;
      } catch (err) {
        handleFirestoreError(
          err,
          isNew ? OperationType.CREATE : OperationType.UPDATE,
          `galleryCollections/${docId}`
        );
      }
    },
    []
  );

  const deleteGalleryCollection = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'galleryCollections', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `galleryCollections/${id}`);
    }
  }, []);

  // Submissions triage
  const updateSubmissionStatus = useCallback(
    async (
      colName: 'contactSubmissions' | 'volunteerRegistrations' | 'newsletterSubscribers' | 'donationRecords',
      id: string,
      status: string
    ) => {
      try {
        await updateDoc(doc(db, colName, id), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `${colName}/${id}`);
      }
    },
    []
  );

  const deleteSubmissionRecord = useCallback(
    async (
      colName: 'contactSubmissions' | 'volunteerRegistrations' | 'newsletterSubscribers' | 'donationRecords',
      id: string
    ) => {
      try {
        await deleteDoc(doc(db, colName, id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
      }
    },
    []
  );

  // Admin Team management
  const addAdminUser = useCallback(
    async (uid: string, email: string, displayName: string, role: 'admin' | 'editor') => {
      const actorUid = auth.currentUser?.uid;
      if (!actorUid) throw new Error('Primary admin authentication required.');
      const cleanUid = uid.trim();
      if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
        throw new Error('Firebase User UID must contain 4–128 alphanumeric, underscore, or hyphen characters.');
      }
      try {
        await setDoc(doc(db, 'admins', cleanUid), {
          email: sanitizeString(email.toLowerCase(), 160),
          displayName: sanitizeString(displayName, 120),
          role,
          addedBy: actorUid,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `admins/${cleanUid}`);
      }
    },
    []
  );

  const removeAdminUser = useCallback(async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', uid));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
    }
  }, []);

  // Public Form Intake Persistence (best-effort alongside Express validation)
  const recordContactSubmission = useCallback(
    async (payload: {
      referenceId: string;
      name: string;
      email: string;
      topic: string;
      message: string;
    }) => {
      const docId = slugifyId(payload.referenceId);
      try {
        await setDoc(doc(db, 'contactSubmissions', docId), {
          referenceId: sanitizeString(payload.referenceId, 40),
          name: sanitizeString(payload.name, 120),
          email: sanitizeString(payload.email, 160),
          topic: sanitizeString(payload.topic, 120),
          message: sanitizeString(payload.message, 2000),
          status: 'new',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `contactSubmissions/${docId}`);
      }
    },
    []
  );

  const recordVolunteerRegistration = useCallback(
    async (payload: {
      registrationId: string;
      fullName: string;
      email: string;
      phone?: string;
      interests: string[];
      medicalCredential?: string;
      availabilityDays: string[];
      commitment: string;
      regionPreference: string;
      notes?: string;
    }) => {
      const docId = slugifyId(payload.registrationId);
      const data: Record<string, unknown> = {
        registrationId: sanitizeString(payload.registrationId, 40),
        fullName: sanitizeString(payload.fullName, 120),
        email: sanitizeString(payload.email, 160),
        interests: payload.interests.filter((i) =>
          ['medical', 'logistical', 'educational'].includes(i)
        ),
        availabilityDays: sanitizeStringList(payload.availabilityDays, 5, 80),
        commitment: sanitizeString(payload.commitment, 120),
        regionPreference: sanitizeString(payload.regionPreference, 120),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (payload.phone?.trim()) data.phone = sanitizeString(payload.phone, 40);
      if (payload.medicalCredential?.trim()) {
        data.medicalCredential = sanitizeString(payload.medicalCredential, 160);
      }
      if (payload.notes?.trim()) data.notes = sanitizeString(payload.notes, 1000);

      try {
        await setDoc(doc(db, 'volunteerRegistrations', docId), data);
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `volunteerRegistrations/${docId}`);
      }
    },
    []
  );

  const recordNewsletterSubscription = useCallback(
    async (payload: { subscriptionId: string; email: string }) => {
      const docId = slugifyId(payload.subscriptionId);
      try {
        await setDoc(doc(db, 'newsletterSubscribers', docId), {
          subscriptionId: sanitizeString(payload.subscriptionId, 40),
          email: sanitizeString(payload.email.toLowerCase(), 160),
          status: 'active',
          subscribedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `newsletterSubscribers/${docId}`);
      }
    },
    []
  );

  const recordDonationReceipt = useCallback(
    async (payload: {
      receiptId: string;
      amountCents: number;
      currency: string;
      frequency: 'one-time' | 'monthly';
      designationLabel: string;
      donorName: string;
      donorEmail: string;
      method: 'card' | 'zelle';
      gatewayMode: 'stripe' | 'secure_gateway' | 'zelle_direct';
      status: 'confirmed' | 'pending_zelle';
    }) => {
      const docId = slugifyId(payload.receiptId);
      try {
        await setDoc(doc(db, 'donationRecords', docId), {
          receiptId: sanitizeString(payload.receiptId, 40),
          amountCents: Math.max(500, Math.min(10000000, Math.round(payload.amountCents))),
          currency: sanitizeString(payload.currency || 'USD', 10),
          frequency: payload.frequency,
          designationLabel: sanitizeString(payload.designationLabel, 160),
          donorName: sanitizeString(payload.donorName, 120),
          donorEmail: sanitizeString(payload.donorEmail, 160),
          method: payload.method,
          gatewayMode: payload.gatewayMode,
          status: payload.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        logFirestoreError(err, OperationType.CREATE, `donationRecords/${docId}`);
      }
    },
    []
  );

  const isDatabaseSeeded = Boolean(
    remoteSettings ||
      (remotePrograms && remotePrograms.length > 0) ||
      (remoteBoard && remoteBoard.length > 0) ||
      (remoteGallery && remoteGallery.length > 0)
  );

  const siteSettings = remoteSettings ?? DEFAULT_SITE_SETTINGS;

  const allPrograms = useMemo(() => {
    if (remotePrograms && remotePrograms.length > 0) return remotePrograms;
    return DEFAULT_CMS_PROGRAMS;
  }, [remotePrograms]);

  const programs = useMemo(
    () => allPrograms.filter((p) => p.status === 'published'),
    [allPrograms]
  );

  const allBoardMembers = useMemo(() => {
    if (remoteBoard && remoteBoard.length > 0) return remoteBoard;
    return DEFAULT_CMS_BOARD;
  }, [remoteBoard]);

  const boardMembers = useMemo(
    () => allBoardMembers.filter((m) => m.status === 'published'),
    [allBoardMembers]
  );

  const allGalleryCollections = useMemo(() => {
    if (remoteGallery && remoteGallery.length > 0) return remoteGallery;
    return DEFAULT_CMS_GALLERY;
  }, [remoteGallery]);

  const galleryCollections = useMemo(
    () => allGalleryCollections.filter((c) => c.status === 'published'),
    [allGalleryCollections]
  );

  const value: CmsContextValue = {
    user,
    emailVerified,
    authReady,
    isAdmin,
    isPrimaryAdmin,
    authError,
    clearAuthError,
    signInWithEmailPassword,
    registerWithEmailPassword,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOutUser,
    siteSettings,
    programs,
    boardMembers,
    galleryCollections,
    allPrograms,
    allBoardMembers,
    allGalleryCollections,
    contactSubmissions,
    volunteerRegistrations,
    newsletterSubscribers,
    donationRecords,
    adminUsers,
    isDatabaseSeeded,
    seeding,
    seedInitialContent,
    saveSiteSettings,
    saveProgram,
    deleteProgram,
    saveBoardMember,
    deleteBoardMember,
    saveGalleryCollection,
    deleteGalleryCollection,
    updateSubmissionStatus,
    deleteSubmissionRecord,
    addAdminUser,
    removeAdminUser,
    recordContactSubmission,
    recordVolunteerRegistration,
    recordNewsletterSubscription,
    recordDonationReceipt,
  };

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
