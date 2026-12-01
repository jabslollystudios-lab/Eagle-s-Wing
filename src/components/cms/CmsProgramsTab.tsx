import { useMemo, useState, type FormEvent } from 'react';
import {
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCms, type CmsProgram, type ContentStatus } from '../../context/CmsContext';
import { slugifyId } from '../../firebase';
import { MediaPickerModal } from './MediaPickerModal';

type EditableProgram = Omit<CmsProgram, 'createdAt' | 'updatedAt' | 'updatedBy'>;

function createBlankProgram(): EditableProgram {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: '',
    slug: '',
    title: '',
    date: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    sortDate: today,
    category: 'local-fair',
    categoryLabel: 'Local Community Outreach',
    location: '',
    summary: '',
    highlights: [],
    metrics: [],
    partners: [],
    sponsors: [],
    sections: [],
    bodyParagraphs: [],
    images: [],
    featured: false,
    status: 'draft',
  };
}

export function CmsProgramsTab() {
  const { allPrograms, saveProgram, deleteProgram } = useCms();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ContentStatus>('all');
  const [editing, setEditing] = useState<{ item: EditableProgram; isNew: boolean } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mediaOpen, setMediaOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPrograms.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [allPrograms, search, statusFilter]);

  const openEditor = (prog: CmsProgram) => {
    setErrorMsg(null);
    setEditing({
      isNew: false,
      item: {
        id: prog.id,
        slug: prog.slug,
        title: prog.title,
        date: prog.date,
        sortDate: prog.sortDate,
        category: prog.category,
        categoryLabel: prog.categoryLabel,
        location: prog.location,
        summary: prog.summary,
        highlights: [...(prog.highlights || [])],
        metrics: (prog.metrics || []).map((m) => ({ ...m })),
        partners: [...(prog.partners || [])],
        sponsors: [...(prog.sponsors || [])],
        sections: (prog.sections || []).map((s) => ({ ...s })),
        bodyParagraphs: [...(prog.bodyParagraphs || [])],
        images: [...(prog.images || [])],
        featured: Boolean(prog.featured),
        status: prog.status,
      },
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await saveProgram(editing.item, editing.isNew);
      setEditing(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save program.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleStatus = async (prog: CmsProgram) => {
    const nextStatus: ContentStatus = prog.status === 'published' ? 'draft' : 'published';
    await saveProgram(
      {
        ...prog,
        status: nextStatus,
      },
      false
    );
  };

  const handleQuickToggleFeatured = async (prog: CmsProgram) => {
    await saveProgram(
      {
        ...prog,
        featured: !prog.featured,
      },
      false
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4DFD3]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
            Programs, Events &amp; Field Reports
          </p>
          <h2 className="font-serif text-2xl font-medium text-[#181A18]">
            Manage Outreach Initiatives ({allPrograms.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setEditing({ item: createBlankProgram(), isNew: true });
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#145233] hover:bg-[#0E3D25] text-white text-sm font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Program / Update</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#565B55] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search programs by title, location, or category..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
          />
        </div>
        <div className="flex items-center gap-1 bg-[#F2EFE7] p-1 rounded-md border border-[#E4DFD3] w-full sm:w-fit overflow-x-auto">
          {(['all', 'published', 'draft', 'archived'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm capitalize whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-[#145233] font-semibold shadow-xs'
                  : 'text-[#3F433E]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Program List */}
      <div className="divide-y divide-[#E4DFD3] bg-white border border-[#E4DFD3]">
        {filtered.map((prog) => (
          <div
            key={prog.id}
            className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4 min-w-0">
              {prog.images[0] ? (
                <img
                  src={prog.images[0]}
                  alt={prog.title}
                  referrerPolicy="no-referrer"
                  className="w-16 h-14 sm:w-20 sm:h-16 object-cover object-top border border-[#E4DFD3] shrink-0 bg-[#F2EFE7]"
                />
              ) : (
                <div className="w-16 h-14 sm:w-20 sm:h-16 border border-[#E4DFD3] bg-[#F2EFE7] flex items-center justify-center text-[#565B55] shrink-0">
                  <ImageIcon className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0 space-y-1">
                <p className="text-xs text-[#565B55]">
                  <span
                    className={`font-semibold uppercase tracking-wider ${
                      prog.status === 'published'
                        ? 'text-[#145233]'
                        : prog.status === 'draft'
                          ? 'text-amber-700'
                          : 'text-[#565B55]'
                    }`}
                  >
                    {prog.status}
                  </span>
                  <span> · {prog.date}</span>
                  <span> · {prog.location}</span>
                  <span className="font-mono tabular-nums"> · {prog.images.length} photos</span>
                </p>
                <h3 className="font-serif text-lg font-medium text-[#181A18] truncate">
                  {prog.title}
                </h3>
                <p className="text-xs text-[#3F433E] line-clamp-2 max-w-2xl">{prog.summary}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleQuickToggleFeatured(prog)}
                title={prog.featured ? 'Remove from Home Carousel' : 'Feature on Home Carousel'}
                className={`px-2.5 py-2 rounded-md border text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                  prog.featured
                    ? 'border-[#145233] bg-[#F2EFE7] text-[#145233]'
                    : 'border-[#E4DFD3] text-[#565B55] hover:border-[#145233]'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${prog.featured ? 'fill-[#145233]' : ''}`} />
                <span>{prog.featured ? 'Featured' : 'Feature'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickToggleStatus(prog)}
                className="px-2.5 py-2 rounded-md border border-[#E4DFD3] hover:border-[#145233] text-xs font-medium text-[#3F433E] inline-flex items-center gap-1 cursor-pointer"
              >
                {prog.status === 'published' ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Unpublish</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-[#145233]" />
                    <span>Publish</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => openEditor(prog)}
                className="px-3 py-2 rounded-md bg-[#F2EFE7] hover:bg-[#E4DFD3] text-xs font-semibold text-[#181A18] inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              {confirmDeleteId === prog.id ? (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteProgram(prog.id);
                      setConfirmDeleteId(null);
                    }}
                    className="px-2.5 py-2 rounded-md bg-red-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2 py-2 text-xs text-[#565B55] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(prog.id)}
                  aria-label={`Delete ${prog.title}`}
                  className="p-2 rounded-md border border-[#E4DFD3] text-[#565B55] hover:text-red-700 hover:border-red-300 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="p-8 text-center text-sm text-[#565B55]">
            No programs match the current filter.
          </p>
        )}
      </div>

      {/* Create / Edit Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing.isNew ? 'Create program' : 'Edit program'}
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
                {editing.isNew ? 'Create Outreach Program / Update' : `Edit: ${editing.item.title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close editor"
                className="w-10 h-10 rounded-md border border-[#E4DFD3] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {errorMsg && (
                <p role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
                  {errorMsg}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">Title</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={200}
                    value={editing.item.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setEditing((prev) =>
                        prev
                          ? {
                              ...prev,
                              item: {
                                ...prev.item,
                                title,
                                slug: prev.isNew ? slugifyId(title) : prev.item.slug,
                              },
                            }
                          : null
                      );
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    URL Slug (lowercase letters, digits, hyphens)
                  </label>
                  <input
                    type="text"
                    required
                    pattern="^[a-z0-9-]+$"
                    maxLength={140}
                    value={editing.item.slug}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, slug: slugifyId(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Publication Status
                  </label>
                  <select
                    value={editing.item.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, status: e.target.value as ContentStatus },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  >
                    <option value="published">Published (Live on Website)</option>
                    <option value="draft">Draft (CMS Only)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Category
                  </label>
                  <select
                    value={editing.item.category}
                    onChange={(e) => {
                      const cat = e.target.value as EditableProgram['category'];
                      const labels: Record<EditableProgram['category'], string> = {
                        'local-fair': 'Local Community Outreach',
                        'international-mission': 'International Medical Mission',
                        'youth-education': 'Education & Youth Drive',
                        announcement: 'Program Brief',
                      };
                      setEditing({
                        ...editing,
                        item: {
                          ...editing.item,
                          category: cat,
                          categoryLabel: labels[cat],
                        },
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  >
                    <option value="local-fair">Local Food &amp; Health Fair</option>
                    <option value="international-mission">International Medical Mission</option>
                    <option value="youth-education">Youth &amp; Education Drive</option>
                    <option value="announcement">Program Brief / Announcement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Category Label
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={editing.item.categoryLabel}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, categoryLabel: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Display Date
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="e.g., September 22, 2025"
                    value={editing.item.date}
                    onChange={(e) =>
                      setEditing({ ...editing, item: { ...editing.item, date: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Sort Date (YYYY-MM-DD)
                  </label>
                  <input
                    type="text"
                    required
                    pattern="^[0-9]{4}(-[0-9]{2}){0,2}$"
                    value={editing.item.sortDate}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, sortDate: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div className="md:col-span-2">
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

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">Summary</label>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    maxLength={1000}
                    value={editing.item.summary}
                    onChange={(e) =>
                      setEditing({ ...editing, item: { ...editing.item, summary: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Full Report Body Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    rows={5}
                    value={editing.item.bodyParagraphs.join('\n\n')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: {
                          ...editing.item,
                          bodyParagraphs: e.target.value
                            .split(/\n{2,}/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Key Highlights (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editing.item.highlights.join('\n')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: {
                          ...editing.item,
                          highlights: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Collaborating Partners (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(editing.item.partners || []).join('\n')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: {
                          ...editing.item,
                          partners: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A18] mb-1">
                    Sponsors (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(editing.item.sponsors || []).join('\n')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: {
                          ...editing.item,
                          sponsors: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>

                {/* Metrics */}
                <div className="md:col-span-2 space-y-2 pt-2 border-t border-[#E4DFD3]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#181A18]">
                      Key Metrics ({editing.item.metrics.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          item: {
                            ...editing.item,
                            metrics: [...editing.item.metrics, { label: '', value: '' }],
                          },
                        })
                      }
                      className="text-xs font-semibold text-[#145233] hover:underline cursor-pointer"
                    >
                      + Add Metric
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {editing.item.metrics.map((m, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Label"
                          value={m.label}
                          onChange={(e) => {
                            const next = [...editing.item.metrics];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setEditing({ ...editing, item: { ...editing.item, metrics: next } });
                          }}
                          className="flex-1 px-2.5 py-1.5 text-xs border border-[#D4CEC0] rounded-md bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Value"
                          value={m.value}
                          onChange={(e) => {
                            const next = [...editing.item.metrics];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setEditing({ ...editing, item: { ...editing.item, metrics: next } });
                          }}
                          className="w-24 px-2.5 py-1.5 text-xs font-mono border border-[#D4CEC0] rounded-md bg-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              item: {
                                ...editing.item,
                                metrics: editing.item.metrics.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="p-1.5 text-[#565B55] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Photos */}
                <div className="md:col-span-2 space-y-3 pt-2 border-t border-[#E4DFD3]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#181A18]">
                      Outreach Photos ({editing.item.images.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setMediaOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D4CEC0] hover:border-[#145233] rounded-md text-xs font-semibold bg-white cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#145233]" />
                      <span>Add Photo from Library / URL</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {editing.item.images.map((img, idx) => (
                      <div key={`${img}-${idx}`} className="relative border border-[#E4DFD3] bg-white">
                        <img
                          src={img}
                          alt={`Photo ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full aspect-[4/3] object-cover object-top"
                        />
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
                          className="absolute top-1 right-1 w-6 h-6 bg-black/70 text-white rounded-xs flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <label className="md:col-span-2 flex items-center gap-2 text-sm text-[#181A18] cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.item.featured)}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        item: { ...editing.item, featured: e.target.checked },
                      })
                    }
                    className="w-4 h-4 accent-[#145233]"
                  />
                  <span>Feature this outreach in the Home page Spotlight Carousel</span>
                </label>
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
                {saving ? 'Saving...' : 'Save Program'}
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        title="Add Outreach Photograph"
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => {
          setEditing((prev) =>
            prev
              ? {
                  ...prev,
                  item: {
                    ...prev.item,
                    images: [...prev.item.images, url].slice(0, 60),
                  },
                }
              : null
          );
        }}
      />
    </div>
  );
}
