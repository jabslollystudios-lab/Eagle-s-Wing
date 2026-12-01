import { useState, type FormEvent } from 'react';
import { ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { PRIMARY_ADMIN_EMAIL } from '../../firebase';

export function CmsTeamTab() {
  const { user, isPrimaryAdmin, adminUsers, addAdminUser, removeAdminUser } = useCms();
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'admin' | 'editor'>('editor');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      await addAdminUser(uid, email, displayName, role);
      setUid('');
      setEmail('');
      setDisplayName('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to add team member.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#E4DFD3]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
          Access Control &amp; Security
        </p>
        <h2 className="font-serif text-2xl font-medium text-[#181A18]">
          CMS Administrators &amp; Content Editors
        </h2>
      </div>

      {/* Primary Admin Info */}
      <div className="bg-[#F2EFE7]/80 border border-[#E4DFD3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#145233]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Primary Verified Administrator</span>
          </p>
          <p className="font-mono text-sm text-[#181A18]">{PRIMARY_ADMIN_EMAIL}</p>
          {user && (
            <p className="text-xs text-[#565B55]">
              Your current Firebase UID: <span className="font-mono text-[#181A18]">{user.uid}</span>
            </p>
          )}
        </div>
        <p className="text-xs text-[#565B55] max-w-sm">
          Firestore security rules enforce verified email &amp; password sign-in on all CMS
          mutations and restrict private volunteer, donor, and contact records to the primary
          administrator.
        </p>
      </div>

      {/* Additional Editors List */}
      <div className="bg-white border border-[#E4DFD3] divide-y divide-[#E4DFD3]">
        <div className="px-5 py-3 bg-[#FBF9F5]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#565B55]">
            Additional Authorized Editors ({adminUsers.length})
          </h3>
        </div>
        {adminUsers.map((member) => (
          <div
            key={member.uid}
            className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p className="text-sm font-semibold text-[#181A18]">
                {member.displayName}{' '}
                <span className="text-xs font-normal text-[#145233] uppercase">· {member.role}</span>
              </p>
              <p className="text-xs text-[#565B55] font-mono">
                {member.email} · UID: {member.uid}
              </p>
            </div>
            {isPrimaryAdmin && member.uid !== user?.uid && (
              <button
                type="button"
                onClick={() => removeAdminUser(member.uid)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E4DFD3] hover:border-red-300 text-xs font-semibold text-red-700 rounded-md cursor-pointer self-start sm:self-center"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Revoke Access</span>
              </button>
            )}
          </div>
        ))}
        {adminUsers.length === 0 && (
          <p className="p-5 text-sm text-[#565B55]">
            No additional editors added yet. Only the primary administrator currently has CMS write
            access.
          </p>
        )}
      </div>

      {isPrimaryAdmin && (
        <form onSubmit={handleAdd} className="bg-white border border-[#E4DFD3] p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-medium text-[#181A18]">
              Authorize Additional CMS Editor
            </h3>
            <p className="text-xs text-[#565B55]">
              Ask your team member to sign in at <span className="font-mono">/admin</span> once and
              share their Firebase UID displayed on the access notice, then authorize them below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1">
                Firebase User UID
              </label>
              <input
                type="text"
                required
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                placeholder="Paste verified user's Firebase UID"
                className="w-full px-3 py-2 text-sm font-mono border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1">
                Account Email (Username)
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="editor@example.org"
                className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Editor full name"
                className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'admin' | 'editor')}
                className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
              >
                <option value="editor">Content Editor</option>
                <option value="admin">Co-Administrator</option>
              </select>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs text-red-700 font-medium">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#145233] hover:bg-[#0E3D25] disabled:opacity-60 text-white text-sm font-semibold rounded-md cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{saving ? 'Authorizing...' : 'Authorize Team Member'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
