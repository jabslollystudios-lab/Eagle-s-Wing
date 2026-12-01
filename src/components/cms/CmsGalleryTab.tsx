import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Edit3, Image as ImageIcon, Plus, Trash2, X } from 'lucide-react';
import { useCms, type CmsGalleryCollection } from '../../context/CmsContext';
import { MediaPickerModal } from './MediaPickerModal';

type EditableGallery = Omit<CmsGalleryCollection, 'createdAt' | 'updatedAt' | 'updatedBy'>;

function createBlankCollection(nextOrder: number): EditableGallery {
  return {
    id: '',
    title: '',
    date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    location: '',
    category: 'local-fair',
    categoryLabel: 'Local Community Outreach',
    description: '',
    images: [],
    linkedUpdateSlug: '',
    displayOrder: nextOrder,
    status: 'published',
  };
}

export function CmsGalleryTab() {
  const { allGalleryCollections, allPrograms, saveGalleryCollection, deleteGalleryCollection } =
    useCms();
  const [editing, setEditing] = useState<{ item: EditableGallery; isNew: boolean } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mediaOpen, setMediaOpen] = useState(false);

  const totalPhotos = allGalleryCollections.reduce((sum, c) => sum + c.images.length, 0);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await saveGalleryCollection(editing.item, editing.isNew);
      setEditing(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save gallery collection.');
    } finally {
      setSaving(false);
    }
  };

  const moveImage = (idx: number, direction: -1 | 1) => {
    if (!editing) return;
    const nextIdx = idx + direction;
    if (nextIdx < 0 || nextIdx >= editing.item.images.length) return;
    const copy = [...editing.item.images];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setEditing({ ...editing, item: { ...editing.item, images: copy } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4DFD3]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
            Media Gallery Manager ·{' '}
            <span className="font-mono tabular-nums">{totalPhotos}</span> Total Photos
          </p>
          <h2 className="font-serif text-2xl font-medium text-[#181A18]">
            Outreach Photo Collections ({allGalleryCollections.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setEditing({
              item: createBlankCollection(allGalleryCollections.length + 1),
              isNew: true,
            });
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#145233] hover:bg-[#0E3D25] text-white text-sm font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Photo Collection</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {allGalleryCollections.map((col) => (
          <article
            key={col.id}
            className="bg-white border border-[#E4DFD3] overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="grid grid-cols-4 gap-0.5 bg-[#E4DFD3] h-32">
                {col.images.slice(0, 4).map((img, i) => (
                  <img
                    key={`${col.id}-${i}`}
                    src={img}
                    alt={`${col.title} thumbnail ${i + 1}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-32 object-cover object-top bg-[#F2EFE7]"
                  />
                ))}
              </div>
              <div className="p-4 space-y-1.5">
                <p className="text-xs text-[#565B55]">
                  <span className="font-mono tabular-nums">#{col.displayOrder}</span>
                  <span> · </span>
                  <span
                    className={
                      col.status === 'published'
                        ? 'text-[#145233] font-semibold uppercase'
                        : 'text-amber-700 font-semibold uppercase'
                    }
                  >
                    {col.status}
                  </span>
                  <span> · {col.date}</span>
                  <span className="font-mono tabular-nums"> · {col.images.length} photos</span>
                </p>
                <h3 className="font-serif text-lg font-medium text-[#181A18]">{col.title}</h3>
                <p className="text-xs text-[#3F433E] line-clamp-2">{col.description}</p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#E4DFD3] flex items-center justify-between gap-2 bg-[#FBF9F5]">
              <span className="text-xs text-[#565B55] truncate">{col.location}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setEditing({
                      isNew: false,
                      item: {
                        id: col.id,
                        title: col.title,
                        date: col.date,
                        location: col.location,
                        category: col.category,
                        categoryLabel: col.categoryLabel,
                        description: col.description,
                        images: [...col.images],
                        linkedUpdateSlug: col.linkedUpdateSlug || '',
                        displayOrder: col.displayOrder,
                        status: col.status,
                      },
                    });
                  }}
                  className="px-3 py-1.5 bg-[#F2EFE7] hover:bg-[#E4DFD3] text-xs font-semibold rounded-md inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Manage Photos</span>
                </button>
                {confirmDeleteId === col.id ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteGalleryCollection(col.id);
                      setConfirmDeleteId(null);
                    }}
                    className="px-2.5 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-md cursor-pointer"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(col.id)}
                    aria-label={`Delete ${col.title}`}
                    className="p-1.5 border border-[#E4DFD3] text-[#565B55] hover:text-red-700 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit gallery collection"
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 bg-[#181A18]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FBF9F5] border border-[#E4DFD3] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E4DFD3] bg-white">
              <h3 className="font-serif text-xl font-medium text-[#181A18]">
                {editing.isNew ? 'Create Photo Collection' : `Edit: ${editing.item.title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close gallery editor"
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
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Collection Title
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={200}
                    value={editing.item.title}
                    onChange={(e) =>
                      setEditing({ ...editing, item: { ...editing.item, title: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">Date</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={editing.item.date}
                    onChange={(e) =>
                      setEditing({ ...editing, item: { ...editing.item, date: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={editing.item.location}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, location: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Category
                  </label>
                  <select
                    value={editing.item.category}
                    onChange={(e) => {
                      const cat = e.target.value as EditableGallery['category'];
                      const labels: Record<EditableGallery['category'], string> = {
                        'local-fair': 'Local Community Outreach',
                        'international-mission': 'International Medical Mission',
                        'youth-education': 'Education & Youth Drive',
                      };
                      setEditing({
                        ...editing,
                        item: { ...editing.item, category: cat, categoryLabel: labels[cat] },
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  >
                    <option value="local-fair">Local Health &amp; Food Fair</option>
                    <option value="international-mission">International Medical Mission</option>
                    <option value="youth-education">Youth &amp; Education</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Linked Field Report (Optional)
                  </label>
                  <select
                    value={editing.item.linkedUpdateSlug || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, linkedUpdateSlug: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  >
                    <option value="">None</option>
                    {allPrograms.map((p) => (
                      <option key={p.id} value={p.slug}>
                        {p.title}
                      </option>
                    ))}
                  </select>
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
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    maxLength={1000}
                    value={editing.item.description}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, description: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
              </div>

              {/* Visual Photo Order Manager */}
              <div className="space-y-3 pt-3 border-t border-[#E4DFD3]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#181A18]">
                    Collection Photographs ({editing.item.images.length} / 60 max)
                  </span>
                  <button
                    type="button"
                    onClick={() => setMediaOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4CEC0] hover:border-[#145233] rounded-md text-xs font-semibold bg-white cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#145233]" />
                    <span>Add Photograph</span>
                  </button>
                </div>

                {editing.item.images.length === 0 ? (
                  <p className="text-xs text-[#565B55] py-4 border border-dashed border-[#D4CEC0] text-center">
                    No photos added yet. Click &ldquo;Add Photograph&rdquo; to select from the
                    library or paste an https:// image URL.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                    {editing.item.images.map((img, idx) => (
                      <div
                        key={`${img}-${idx}`}
                        className="border border-[#E4DFD3] bg-white overflow-hidden"
                      >
                        <div className="relative">
                          <img
                            src={img}
                            alt={`Slide ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[4/3] object-cover object-top"
                          />
                          {idx === 0 && (
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-[#145233] text-white text-[10px] font-semibold">
                              Cover
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between px-1.5 py-1 border-t border-[#E4DFD3] bg-[#FBF9F5]">
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveImage(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move photo earlier"
                              className="p-1 text-[#3F433E] disabled:opacity-30 hover:text-[#145233] cursor-pointer"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveImage(idx, 1)}
                              disabled={idx === editing.item.images.length - 1}
                              aria-label="Move photo later"
                              className="p-1 text-[#3F433E] disabled:opacity-30 hover:text-[#145233] cursor-pointer"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                item: {
                                  ...editing.item,
                                  images: editing.item.images.filter((_, i) => i !== idx),
                                },
                              })
                            }
                            aria-label="Remove photo"
                            className="p-1 text-[#565B55] hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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
                {saving ? 'Saving...' : 'Save Collection'}
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        title="Add Photo to Gallery Collection"
        onClose={() => setMediaOpen(false)}
        onSelect={(url) =>
          setEditing((prev) =>
            prev
              ? {
                  ...prev,
                  item: { ...prev.item, images: [...prev.item.images, url].slice(0, 60) },
                }
              : null
          )
        }
      />
    </div>
  );
}
