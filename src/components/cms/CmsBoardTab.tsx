import { useState, type FormEvent } from 'react';
import { Edit3, Image as ImageIcon, Plus, Trash2, X } from 'lucide-react';
import { useCms, type CmsBoardMember } from '../../context/CmsContext';
import { MediaPickerModal } from './MediaPickerModal';

type EditableMember = Omit<CmsBoardMember, 'createdAt' | 'updatedAt' | 'updatedBy'>;

function createBlankMember(nextOrder: number): EditableMember {
  return {
    id: '',
    name: '',
    role: 'Board of Directors',
    specialty: '',
    image: '/media/logo.png',
    bio: [''],
    displayOrder: nextOrder,
    status: 'published',
  };
}

export function CmsBoardTab() {
  const { allBoardMembers, saveBoardMember, deleteBoardMember } = useCms();
  const [editing, setEditing] = useState<{ item: EditableMember; isNew: boolean } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mediaOpen, setMediaOpen] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await saveBoardMember(editing.item, editing.isNew);
      setEditing(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save board member.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4DFD3]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
            Leadership &amp; Governance
          </p>
          <h2 className="font-serif text-2xl font-medium text-[#181A18]">
            Board of Directors ({allBoardMembers.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setEditing({
              item: createBlankMember(allBoardMembers.length + 1),
              isNew: true,
            });
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#145233] hover:bg-[#0E3D25] text-white text-sm font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Board Member</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {allBoardMembers.map((member) => (
          <article
            key={member.id}
            className="bg-white border border-[#E4DFD3] p-4 flex items-start gap-4 justify-between"
          >
            <div className="flex items-start gap-4 min-w-0">
              <img
                src={member.image}
                alt={member.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-cover object-top border border-[#E4DFD3] shrink-0 bg-[#F2EFE7]"
              />
              <div className="min-w-0 space-y-1">
                <p className="text-xs text-[#565B55]">
                  <span className="font-mono tabular-nums">#{member.displayOrder}</span>
                  <span> · </span>
                  <span
                    className={
                      member.status === 'published'
                        ? 'text-[#145233] font-semibold uppercase'
                        : 'text-amber-700 font-semibold uppercase'
                    }
                  >
                    {member.status}
                  </span>
                  <span> · {member.role}</span>
                </p>
                <h3 className="font-serif text-lg font-semibold text-[#181A18] truncate">
                  {member.name}
                </h3>
                <p className="text-xs font-medium text-[#145233] truncate">{member.specialty}</p>
                <p className="text-xs text-[#3F433E] line-clamp-2">{member.bio[0]}</p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setEditing({
                    isNew: false,
                    item: {
                      id: member.id,
                      name: member.name,
                      role: member.role,
                      specialty: member.specialty,
                      image: member.image,
                      bio: [...member.bio],
                      displayOrder: member.displayOrder,
                      status: member.status,
                    },
                  });
                }}
                className="px-3 py-1.5 bg-[#F2EFE7] hover:bg-[#E4DFD3] text-xs font-semibold rounded-md inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              {confirmDeleteId === member.id ? (
                <button
                  type="button"
                  onClick={async () => {
                    await deleteBoardMember(member.id);
                    setConfirmDeleteId(null);
                  }}
                  className="px-2.5 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-md cursor-pointer"
                >
                  Confirm
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(member.id)}
                  aria-label={`Delete ${member.name}`}
                  className="px-3 py-1.5 border border-[#E4DFD3] text-[#565B55] hover:text-red-700 text-xs rounded-md inline-flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing.isNew ? 'Add board member' : 'Edit board member'}
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 bg-[#181A18]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FBF9F5] border border-[#E4DFD3] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E4DFD3] bg-white">
              <h3 className="font-serif text-xl font-medium text-[#181A18]">
                {editing.isNew ? 'Add Board Director' : `Edit ${editing.item.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close board editor"
                className="w-10 h-10 rounded-md border border-[#E4DFD3] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {errorMsg && (
                <p role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
                  {errorMsg}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={editing.item.name}
                    onChange={(e) =>
                      setEditing({ ...editing, item: { ...editing.item, name: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">Role</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editing.item.role}
                    onChange={(e) =>
                      setEditing({ ...editing, item: { ...editing.item, role: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Clinical / Community Specialty
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={editing.item.specialty}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, specialty: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={editing.item.displayOrder}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, displayOrder: Number(e.target.value) || 1 },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">Status</label>
                  <select
                    value={editing.item.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, status: e.target.value as 'published' | 'draft' },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181A18] mb-1">
                  Portrait Image Path or HTTPS URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={editing.item.image}
                    onChange={(e) =>
                      setEditing({ ...editing, item: { ...editing.item, image: e.target.value } })
                    }
                    className="flex-1 px-3 py-2 text-xs font-mono border border-[#D4CEC0] rounded-md bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setMediaOpen(true)}
                    className="px-3 py-2 border border-[#D4CEC0] hover:border-[#145233] rounded-md text-xs font-semibold bg-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#145233]" />
                    <span>Pick Portrait</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181A18] mb-1">
                  Biography Paragraphs (separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={8}
                  required
                  value={editing.item.bio.join('\n\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      item: {
                        ...editing.item,
                        bio: e.target.value
                          .split(/\n{2,}/)
                          .map((p) => p.trim())
                          .filter(Boolean)
                          .slice(0, 12),
                      },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[#E4DFD3] bg-white">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 border border-[#D4CEC0] text-sm font-medium rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#145233] hover:bg-[#0E3D25] disabled:opacity-60 text-white text-sm font-semibold rounded-md cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Director'}
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        title="Select Director Portrait"
        onClose={() => setMediaOpen(false)}
        onSelect={(url) =>
          setEditing((prev) => (prev ? { ...prev, item: { ...prev.item, image: url } } : null))
        }
      />
    </div>
  );
}
