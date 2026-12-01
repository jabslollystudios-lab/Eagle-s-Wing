import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Images,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { RoutePath } from '../components/Header';
import { CmsBoardTab } from '../components/cms/CmsBoardTab';
import { CmsGalleryTab } from '../components/cms/CmsGalleryTab';
import { CmsProgramsTab } from '../components/cms/CmsProgramsTab';
import { CmsSiteSettingsTab } from '../components/cms/CmsSiteSettingsTab';
import { CmsSubmissionsTab } from '../components/cms/CmsSubmissionsTab';
import { CmsTeamTab } from '../components/cms/CmsTeamTab';
import { useCms } from '../context/CmsContext';

interface AdminCmsPageProps {
  onNavigate: (path: RoutePath) => void;
}

type CmsTab =
  | 'overview'
  | 'settings'
  | 'programs'
  | 'board'
  | 'gallery'
  | 'submissions'
  | 'team';

const NAV_TABS: { id: CmsTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'settings', label: 'Site & Pages', icon: Globe },
  { id: 'programs', label: 'Programs & Updates', icon: FileText },
  { id: 'board', label: 'Board of Directors', icon: Users },
  { id: 'gallery', label: 'Media Gallery', icon: Images },
  { id: 'submissions', label: 'Inbox & Submissions', icon: Inbox },
  { id: 'team', label: 'Access & Team', icon: ShieldCheck },
];

export function AdminCmsPage({ onNavigate }: AdminCmsPageProps) {
  const {
    user,
    emailVerified,
    authReady,
    isAdmin,
    authError,
    clearAuthError,
    signInWithEmailPassword,
    registerWithEmailPassword,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOutUser,
    isDatabaseSeeded,
    seeding,
    seedInitialContent,
    allPrograms,
    allBoardMembers,
    allGalleryCollections,
    contactSubmissions,
    volunteerRegistrations,
    newsletterSubscribers,
    donationRecords,
    siteSettings,
  } = useCms();

  const [activeTab, setActiveTab] = useState<CmsTab>('overview');
  const [seedSuccess, setSeedSuccess] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);

  // Auth screen state
  const [authMode, setAuthMode] = useState<'signin' | 'forgot' | 'register'>('signin');
  const [usernameEmail, setUsernameEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [localAuthError, setLocalAuthError] = useState<string | null>(null);
  const [resetSentEmail, setResetSentEmail] = useState<string | null>(null);
  const [verificationNotice, setVerificationNotice] = useState<string | null>(null);
  const [checkingVerify, setCheckingVerify] = useState(false);

  const switchAuthMode = (nextMode: 'signin' | 'forgot' | 'register') => {
    setAuthMode(nextMode);
    setLocalAuthError(null);
    setResetSentEmail(null);
    setPassword('');
    setConfirmPassword('');
    clearAuthError();
  };

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    setAuthSubmitting(true);
    try {
      await signInWithEmailPassword(usernameEmail, password);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    if (password.length < 8) {
      setLocalAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      await registerWithEmailPassword(usernameEmail, password);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalAuthError(null);
    setAuthSubmitting(true);
    try {
      const ok = await sendPasswordReset(usernameEmail);
      if (ok) {
        setResetSentEmail(usernameEmail.trim().toLowerCase());
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setVerificationNotice(null);
    setCheckingVerify(true);
    try {
      await resendVerificationEmail();
      setVerificationNotice('Verification email sent. Please check your inbox and spam folder.');
    } catch {
      // Error surfaced via authError
    } finally {
      setCheckingVerify(false);
    }
  };

  const handleCheckVerification = async () => {
    setVerificationNotice(null);
    setCheckingVerify(true);
    try {
      const verified = await refreshVerificationStatus();
      if (!verified && authError === null) {
        setVerificationNotice(
          'Your email is not marked verified yet. Please click the verification link in your inbox, then try again.'
        );
      }
    } finally {
      setCheckingVerify(false);
    }
  };

  const handleSeed = async () => {
    setSeedError(null);
    setSeedSuccess(false);
    try {
      await seedInitialContent();
      setSeedSuccess(true);
      setTimeout(() => setSeedSuccess(false), 4000);
    } catch (err) {
      setSeedError(err instanceof Error ? err.message : 'Unable to sync baseline content.');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-24 text-center space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
          Sign In
        </p>
        <p className="font-serif text-xl text-[#181A18]">Verifying your session...</p>
      </div>
    );
  }

  // Gate 1: Sign-In / Forgot Password / Create Account Screen
  if (!user) {
    const displayedError = localAuthError || authError;

    return (
      <div className="max-w-[520px] mx-auto px-4 py-14 sm:py-20">
        <div className="bg-white border border-[#E4DFD3] p-6 sm:p-10 space-y-6">
          {authMode === 'forgot' ? (
            <>
              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#145233]">
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Password Recovery</span>
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#181A18]">
                  Reset your password
                </h1>
                <p className="text-sm text-[#3F433E] leading-relaxed">
                  Enter your account email address and we will send you a secure link to choose a
                  new password.
                </p>
              </div>

              {resetSentEmail ? (
                <div className="space-y-4">
                  <div
                    role="status"
                    className="p-4 bg-[#F2EFE7] border border-[#145233]/40 text-sm text-[#181A18] space-y-1.5"
                  >
                    <p className="inline-flex items-center gap-1.5 font-semibold text-[#145233]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Password Reset Email Sent</span>
                    </p>
                    <p className="text-xs sm:text-sm text-[#3F433E] leading-relaxed">
                      If an account exists for <strong className="font-mono">{resetSentEmail}</strong>
                      , a password reset link has been sent. Please check your inbox and spam
                      folder.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchAuthMode('signin')}
                    className="w-full py-3 px-5 bg-[#145233] hover:bg-[#0E3D25] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-xs font-semibold text-[#181A18] mb-1.5"
                    >
                      Username (Email Address)
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={usernameEmail}
                      onChange={(e) => setUsernameEmail(e.target.value)}
                      placeholder="name@example.org"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5] focus:outline-2 focus:outline-[#145233]"
                    />
                  </div>

                  {displayedError && (
                    <p role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
                      {displayedError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-3 px-5 bg-[#145233] hover:bg-[#0E3D25] disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    {authSubmitting ? 'Sending Reset Link...' : 'Send Password Reset Link'}
                  </button>

                  <button
                    type="button"
                    onClick={() => switchAuthMode('signin')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#145233] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back to Sign In</span>
                  </button>
                </form>
              )}
            </>
          ) : authMode === 'register' ? (
            <>
              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#145233]">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Account Setup</span>
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#181A18]">
                  Create your sign-in account
                </h1>
                <p className="text-sm text-[#3F433E] leading-relaxed">
                  Register with your email address and a password. A verification email will be sent
                  so your account can be confirmed before accessing site management tools.
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-[#181A18] mb-1.5"
                  >
                    Username (Email Address)
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={usernameEmail}
                    onChange={(e) => setUsernameEmail(e.target.value)}
                    placeholder="name@example.org"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5] focus:outline-2 focus:outline-[#145233]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold text-[#181A18] mb-1.5"
                  >
                    Password (minimum 8 characters)
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full pl-3.5 pr-11 py-2.5 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5] focus:outline-2 focus:outline-[#145233]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#565B55] hover:text-[#181A18] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm-password"
                    className="block text-xs font-semibold text-[#181A18] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="reg-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5] focus:outline-2 focus:outline-[#145233]"
                  />
                </div>

                {displayedError && (
                  <p role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
                    {displayedError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 px-5 bg-[#145233] hover:bg-[#0E3D25] disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Creating Account...' : 'Create Account'}
                </button>

                <div className="text-xs text-[#565B55]">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchAuthMode('signin')}
                    className="font-semibold text-[#145233] hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              </form>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#145233]">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign In</span>
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#181A18]">
                  {siteSettings.name}
                </h1>
                <p className="text-sm text-[#3F433E] leading-relaxed">
                  Sign in with your username (email address) and password to manage website
                  content, outreach programs, Board of Directors profiles, gallery collections, and
                  submissions.
                </p>
              </div>

              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="signin-email"
                    className="block text-xs font-semibold text-[#181A18] mb-1.5"
                  >
                    Username (Email Address)
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={usernameEmail}
                    onChange={(e) => setUsernameEmail(e.target.value)}
                    placeholder="name@example.org"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5] focus:outline-2 focus:outline-[#145233]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="signin-password"
                      className="block text-xs font-semibold text-[#181A18]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => switchAuthMode('forgot')}
                      className="text-xs font-semibold text-[#145233] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-3.5 pr-11 py-2.5 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5] focus:outline-2 focus:outline-[#145233]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#565B55] hover:text-[#181A18] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {displayedError && (
                  <p role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
                    {displayedError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 px-5 bg-[#145233] hover:bg-[#0E3D25] disabled:opacity-60 text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Signing In...' : 'Sign In'}
                </button>

                <div className="text-xs text-[#565B55]">
                  First time signing in with password?{' '}
                  <button
                    type="button"
                    onClick={() => switchAuthMode('register')}
                    className="font-semibold text-[#145233] hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>
                </div>
              </form>
            </>
          )}

          <div className="pt-4 border-t border-[#E4DFD3] flex items-center justify-between text-xs text-[#565B55]">
            <span>Protected by Firebase Auth</span>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-semibold text-[#145233] hover:underline cursor-pointer"
            >
              Return to Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate 2: Email Verification Required
  if (!emailVerified) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white border border-[#E4DFD3] p-6 sm:p-10 space-y-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#145233]">
            <MailCheck className="w-4 h-4" aria-hidden="true" />
            <span>Email Verification Required</span>
          </p>
          <h1 className="font-serif text-2xl font-medium text-[#181A18]">
            Please verify your email address to continue.
          </h1>
          <p className="text-sm text-[#3F433E] leading-relaxed">
            Signed in as <strong className="font-mono text-[#181A18]">{user.email}</strong>. To
            protect your organization’s data, please click the verification link sent to your email
            address, then select <strong>I’ve Verified — Continue</strong> below.
          </p>

          {verificationNotice && (
            <p
              role="status"
              className="p-3 bg-[#F2EFE7] border border-[#145233]/40 text-xs text-[#181A18]"
            >
              {verificationNotice}
            </p>
          )}

          {authError && (
            <p role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleCheckVerification}
              disabled={checkingVerify}
              className="px-4 py-2.5 bg-[#145233] hover:bg-[#0E3D25] disabled:opacity-60 text-white text-sm font-semibold rounded-md cursor-pointer"
            >
              {checkingVerify ? 'Checking...' : "I've Verified — Continue"}
            </button>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={checkingVerify}
              className="px-4 py-2.5 border border-[#D4CEC0] text-sm font-semibold text-[#181A18] hover:bg-[#F2EFE7] rounded-md cursor-pointer"
            >
              Resend Verification Email
            </button>
            <button
              type="button"
              onClick={signOutUser}
              className="px-4 py-2.5 text-sm font-medium text-[#565B55] hover:text-[#181A18] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate 3: Authenticated Verified Non-Admin
  if (!isAdmin) {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white border border-[#E4DFD3] p-6 sm:p-10 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Authorization Required
          </p>
          <h1 className="font-serif text-2xl font-medium text-[#181A18]">
            This account does not have editor permissions yet.
          </h1>
          <p className="text-sm text-[#3F433E] leading-relaxed">
            Signed in as <strong className="text-[#181A18]">{user.email}</strong>. To request
            editor access from the primary administrator, share your Firebase User UID below:
          </p>
          <div className="p-3 bg-[#F2EFE7] border border-[#E4DFD3] font-mono text-xs text-[#181A18] break-all">
            {user.uid}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={signOutUser}
              className="px-4 py-2.5 bg-[#145233] hover:bg-[#0E3D25] text-white text-sm font-semibold rounded-md cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-4 py-2.5 border border-[#D4CEC0] text-sm font-semibold text-[#181A18] hover:bg-[#F2EFE7] rounded-md cursor-pointer"
            >
              Back to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalPhotos = allGalleryCollections.reduce((sum, c) => sum + c.images.length, 0);
  const newSubmissionsCount =
    contactSubmissions.filter((c) => c.status === 'new').length +
    volunteerRegistrations.filter((v) => v.status === 'new').length;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* CMS Top Bar */}
      <div className="bg-white border border-[#E4DFD3] p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
            Content Management System ·{' '}
            {isDatabaseSeeded ? 'Connected to Firestore' : 'Ready to Initialize'}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#181A18]">
            {siteSettings.name} Admin Studio
          </h1>
          <p className="text-xs text-[#565B55]">
            Signed in as <span className="font-mono text-[#181A18]">{user.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D4CEC0] bg-[#FBF9F5] hover:border-[#145233] text-xs sm:text-sm font-semibold text-[#181A18] rounded-md cursor-pointer whitespace-nowrap"
          >
            <span>View Live Website</span>
            <ArrowUpRight className="w-4 h-4 text-[#145233]" />
          </button>
          <button
            type="button"
            onClick={signOutUser}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E4DFD3] hover:bg-[#F2EFE7] text-xs sm:text-sm font-medium text-[#3F433E] rounded-md cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* First-Run Firestore Sync Banner */}
      {!isDatabaseSeeded && (
        <div className="bg-[#F2EFE7] border border-[#145233]/40 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#145233]">
              <Database className="w-4 h-4" aria-hidden="true" />
              <span>One-Click Database Initialization</span>
            </p>
            <h2 className="font-serif text-lg sm:text-xl font-medium text-[#181A18]">
              Sync all verified Eagles Wings Network content into Firestore.
            </h2>
            <p className="text-sm text-[#3F433E] leading-relaxed">
              Your Firestore database is currently empty, so the public site is displaying the
              verified baseline content. Click below to write all site settings, 9 outreach
              programs, 8 Board of Directors profiles, and 9 gallery collections (146 photos) into
              Firestore so you can edit or publish changes live.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#145233] hover:bg-[#0E3D25] disabled:opacity-60 text-white text-sm font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${seeding ? 'animate-spin' : ''}`} />
            <span>{seeding ? 'Syncing Content...' : 'Initialize CMS Database'}</span>
          </button>
        </div>
      )}

      {seedSuccess && (
        <div className="p-4 bg-[#F2EFE7] border border-[#145233] text-sm text-[#145233] font-medium">
          All baseline Eagles Wings Network pages, programs, board profiles, and gallery
          collections have been synced live to Firestore.
        </div>
      )}
      {seedError && (
        <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-700">
          {seedError}
        </div>
      )}

      {/* Workspace Shell: Responsive Navigation + Active Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="CMS Modules"
            className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 bg-[#F2EFE7]/70 border border-[#E4DFD3] p-2 rounded-lg"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#145233] font-semibold shadow-xs'
                      : 'text-[#3F433E] hover:bg-white/60 hover:text-[#181A18]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'submissions' && newSubmissionsCount > 0 && (
                    <span className="font-mono text-[11px] font-semibold text-[#145233] tabular-nums">
                      {newSubmissionsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 min-w-0">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E4DFD3] p-5 space-y-1">
                  <p className="text-xs text-[#565B55]">Programs &amp; Updates</p>
                  <p className="font-serif text-3xl font-semibold text-[#181A18] tabular-nums">
                    {allPrograms.length}
                  </p>
                  <p className="text-xs text-[#145233] tabular-nums">
                    {allPrograms.filter((p) => p.status === 'published').length} published
                  </p>
                </div>
                <div className="bg-white border border-[#E4DFD3] p-5 space-y-1">
                  <p className="text-xs text-[#565B55]">Board Directors</p>
                  <p className="font-serif text-3xl font-semibold text-[#181A18] tabular-nums">
                    {allBoardMembers.length}
                  </p>
                  <p className="text-xs text-[#145233] tabular-nums">
                    {allBoardMembers.filter((m) => m.status === 'published').length} live profiles
                  </p>
                </div>
                <div className="bg-white border border-[#E4DFD3] p-5 space-y-1">
                  <p className="text-xs text-[#565B55]">Media Archive</p>
                  <p className="font-serif text-3xl font-semibold text-[#181A18] tabular-nums">
                    {totalPhotos}
                  </p>
                  <p className="text-xs text-[#565B55] tabular-nums">
                    {allGalleryCollections.length} collections
                  </p>
                </div>
                <div className="bg-white border border-[#E4DFD3] p-5 space-y-1">
                  <p className="text-xs text-[#565B55]">Inbox Records</p>
                  <p className="font-serif text-3xl font-semibold text-[#181A18] tabular-nums">
                    {volunteerRegistrations.length +
                      contactSubmissions.length +
                      newsletterSubscribers.length +
                      donationRecords.length}
                  </p>
                  <p className="text-xs text-[#145233] tabular-nums">
                    {newSubmissionsCount} awaiting review
                  </p>
                </div>
              </div>

              {/* Quick Management Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    tab: 'settings' as CmsTab,
                    title: 'Edit Site Copy, Hero & Mission',
                    desc: 'Update organization contact details, Zelle email, hero headline, impact metrics, areas of need, and partner lists.',
                  },
                  {
                    tab: 'programs' as CmsTab,
                    title: 'Publish Programs & Field Reports',
                    desc: 'Create new outreach dispatches, toggle Home Carousel featured items, manage drafts, and update event metrics.',
                  },
                  {
                    tab: 'board' as CmsTab,
                    title: 'Update Board of Directors',
                    desc: 'Add, reorder, or edit leadership portraits, roles, clinical specialties, and full biographies.',
                  },
                  {
                    tab: 'gallery' as CmsTab,
                    title: 'Organize Media Gallery',
                    desc: 'Create photo collections, pick from the built-in media library or add HTTPS URLs, and reorder slideshow photos.',
                  },
                  {
                    tab: 'submissions' as CmsTab,
                    title: 'Review Volunteers, Inquiries & Gifts',
                    desc: 'Triage volunteer registrations, contact messages, newsletter subscribers, and donation receipts with CSV export.',
                  },
                  {
                    tab: 'team' as CmsTab,
                    title: 'Manage CMS Team Access',
                    desc: 'View verified administrator access and authorize additional content editors securely.',
                  },
                ].map((card) => (
                  <button
                    key={card.tab}
                    type="button"
                    onClick={() => setActiveTab(card.tab)}
                    className="text-left bg-white border border-[#E4DFD3] hover:border-[#145233] p-5 space-y-1.5 transition-colors cursor-pointer"
                  >
                    <h3 className="font-serif text-lg font-medium text-[#181A18]">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-[#3F433E] leading-relaxed">{card.desc}</p>
                  </button>
                ))}
              </div>

              {isDatabaseSeeded && (
                <div className="bg-[#FBF9F5] border border-[#E4DFD3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#181A18]">
                      Re-sync Baseline Eagles Wings Network Content
                    </p>
                    <p className="text-xs text-[#565B55]">
                      Restore default text, 9 outreach reports, 8 directors, and 146 gallery photos
                      in Firestore if needed.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeed}
                    disabled={seeding}
                    className="px-4 py-2 border border-[#D4CEC0] hover:border-[#145233] bg-white text-xs font-semibold text-[#181A18] rounded-md cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {seeding ? 'Syncing...' : 'Restore Baseline Content'}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && <CmsSiteSettingsTab />}
          {activeTab === 'programs' && <CmsProgramsTab />}
          {activeTab === 'board' && <CmsBoardTab />}
          {activeTab === 'gallery' && <CmsGalleryTab />}
          {activeTab === 'submissions' && <CmsSubmissionsTab />}
          {activeTab === 'team' && <CmsTeamTab />}
        </div>
      </div>
    </div>
  );
}
