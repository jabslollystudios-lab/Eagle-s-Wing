import { useEffect, useState, type FormEvent } from 'react';
import { Check, Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react';
import { useCms, type CmsSiteSettings } from '../../context/CmsContext';
import { MediaPickerModal } from './MediaPickerModal';

export function CmsSiteSettingsTab() {
  const { siteSettings, saveSiteSettings } = useCms();
  const [form, setForm] = useState<CmsSiteSettings>(siteSettings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'logo' | 'missionBanner' | null>(null);

  useEffect(() => {
    setForm(siteSettings);
  }, [siteSettings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedNotice(false);
    setSaving(true);
    try {
      await saveSiteSettings(form);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save site settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4DFD3]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
            Global Site Configuration
          </p>
          <h2 className="font-serif text-2xl font-medium text-[#181A18]">
            Site Identity, Hero, Mission &amp; Focus Areas
          </h2>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#145233] hover:bg-[#0E3D25] disabled:opacity-60 text-white text-sm font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : savedNotice ? 'Saved Live' : 'Publish Site Settings'}</span>
        </button>
      </div>

      {errorMsg && (
        <div role="alert" className="p-4 bg-red-50 border border-red-200 text-sm text-red-800">
          {errorMsg}
        </div>
      )}

      {/* 1. Organization Identity & Contact */}
      <section className="bg-white border border-[#E4DFD3] p-5 sm:p-6 space-y-5">
        <h3 className="font-serif text-lg font-semibold text-[#181A18]">
          01. Organization Identity &amp; Official Contact
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">
              Organization Name
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">Short Name</label>
            <input
              type="text"
              required
              maxLength={24}
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">
              Primary Subtitle
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">Footer Tagline</label>
            <input
              type="text"
              required
              maxLength={240}
              value={form.footerTagline}
              onChange={(e) => setForm({ ...form, footerTagline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">Contact Email</label>
            <input
              type="email"
              required
              maxLength={160}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">
              Official Zelle Email
            </label>
            <input
              type="email"
              required
              maxLength={160}
              value={form.zelleEmail}
              onChange={(e) => setForm({ ...form, zelleEmail: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#181A18] mb-1">
              Official Facebook Page URL
            </label>
            <input
              type="url"
              required
              maxLength={400}
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">Logo Image</label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                maxLength={500}
                value={form.logo}
                onChange={(e) => setForm({ ...form, logo: e.target.value })}
                className="flex-1 px-3 py-2 text-xs font-mono border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
              />
              <button
                type="button"
                onClick={() => setPickerTarget('logo')}
                className="px-3 py-2 border border-[#D4CEC0] hover:border-[#145233] rounded-md text-xs font-semibold bg-white cursor-pointer inline-flex items-center gap-1"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Pick</span>
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">
              About Mission Banner Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                maxLength={500}
                value={form.missionBanner}
                onChange={(e) => setForm({ ...form, missionBanner: e.target.value })}
                className="flex-1 px-3 py-2 text-xs font-mono border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
              />
              <button
                type="button"
                onClick={() => setPickerTarget('missionBanner')}
                className="px-3 py-2 border border-[#D4CEC0] hover:border-[#145233] rounded-md text-xs font-semibold bg-white cursor-pointer inline-flex items-center gap-1"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Pick</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Home Hero & Impact Metrics */}
      <section className="bg-white border border-[#E4DFD3] p-5 sm:p-6 space-y-5">
        <h3 className="font-serif text-lg font-semibold text-[#181A18]">
          02. Home Hero Copy &amp; Impact Strip
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1">Hero Kicker</label>
              <input
                type="text"
                required
                maxLength={160}
                value={form.heroKicker}
                onChange={(e) => setForm({ ...form, heroKicker: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181A18] mb-1">
                Donate Callout Heading
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.donateCalloutHeading}
                onChange={(e) => setForm({ ...form, donateCalloutHeading: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">Hero Headline</label>
            <input
              type="text"
              required
              maxLength={240}
              value={form.heroHeadline}
              onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181A18] mb-1">
              Hero Paragraphs (one paragraph per line, max 6)
            </label>
            <textarea
              rows={5}
              value={form.heroParagraphs.join('\n\n')}
              onChange={(e) =>
                setForm({
                  ...form,
                  heroParagraphs: e.target.value
                    .split(/\n{2,}/)
                    .map((p) => p.trim())
                    .filter(Boolean)
                    .slice(0, 6),
                })
              }
              className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-[#E4DFD3]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#565B55]">
                Factual Impact Metrics (up to 6)
              </p>
              {form.impactStats.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      impactStats: [...form.impactStats, { value: '', label: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#145233] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Metric</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {form.impactStats.map((stat, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-[#FBF9F5] border border-[#E4DFD3] space-y-2 relative"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Value (e.g., 205)"
                      maxLength={40}
                      value={stat.value}
                      onChange={(e) => {
                        const next = [...form.impactStats];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setForm({ ...form, impactStats: next });
                      }}
                      className="w-32 px-2.5 py-1.5 text-sm font-mono border border-[#D4CEC0] rounded-md bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          impactStats: form.impactStats.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Remove metric"
                      className="ml-auto p-1.5 text-[#565B55] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Description / Date / Location"
                    maxLength={200}
                    value={stat.label}
                    onChange={(e) => {
                      const next = [...form.impactStats];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setForm({ ...form, impactStats: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#D4CEC0] rounded-md bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mission, Purpose & Donation Callout */}
      <section className="bg-white border border-[#E4DFD3] p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[#181A18]">
          03. Mission, Purpose &amp; Donation Statement
        </h3>
        <div>
          <label className="block text-xs font-semibold text-[#181A18] mb-1">
            Mission Statement
          </label>
          <textarea
            rows={3}
            required
            maxLength={1500}
            value={form.missionStatement}
            onChange={(e) => setForm({ ...form, missionStatement: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#181A18] mb-1">
            Purpose Statement
          </label>
          <textarea
            rows={3}
            required
            maxLength={1500}
            value={form.purposeStatement}
            onChange={(e) => setForm({ ...form, purposeStatement: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#181A18] mb-1">
            Operational Scope
          </label>
          <textarea
            rows={2}
            required
            maxLength={1000}
            value={form.operationalScope}
            onChange={(e) => setForm({ ...form, operationalScope: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#181A18] mb-1">
            Donation Callout Copy
          </label>
          <textarea
            rows={3}
            required
            maxLength={1200}
            value={form.donateCalloutBody}
            onChange={(e) => setForm({ ...form, donateCalloutBody: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
          />
        </div>
      </section>

      {/* 4. Areas of Need & Partners */}
      <section className="bg-white border border-[#E4DFD3] p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-semibold text-[#181A18]">
            04. Core Areas of Need ({form.areasOfNeed.length})
          </h3>
          {form.areasOfNeed.length < 12 && (
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  areasOfNeed: [
                    ...form.areasOfNeed,
                    {
                      index: String(form.areasOfNeed.length + 1).padStart(2, '0'),
                      title: '',
                      description: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#145233] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Area</span>
            </button>
          )}
        </div>

        <div className="space-y-3">
          {form.areasOfNeed.map((area, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start p-3 bg-[#FBF9F5] border border-[#E4DFD3]"
            >
              <input
                type="text"
                placeholder="Area Title"
                maxLength={100}
                value={area.title}
                onChange={(e) => {
                  const next = [...form.areasOfNeed];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setForm({ ...form, areasOfNeed: next });
                }}
                className="md:col-span-4 px-2.5 py-1.5 text-sm border border-[#D4CEC0] rounded-md bg-white"
              />
              <input
                type="text"
                placeholder="Description"
                maxLength={400}
                value={area.description}
                onChange={(e) => {
                  const next = [...form.areasOfNeed];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setForm({ ...form, areasOfNeed: next });
                }}
                className="md:col-span-7 px-2.5 py-1.5 text-sm border border-[#D4CEC0] rounded-md bg-white"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    areasOfNeed: form.areasOfNeed.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove area of need"
                className="md:col-span-1 justify-self-end p-2 text-[#565B55] hover:text-red-700 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#E4DFD3] space-y-2">
          <label className="block text-xs font-semibold text-[#181A18]">
            Documented Partners &amp; Sponsors (one per line, max 30)
          </label>
          <textarea
            rows={5}
            value={form.partnersAndSponsors.join('\n')}
            onChange={(e) =>
              setForm({
                ...form,
                partnersAndSponsors: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, 30),
              })
            }
            className="w-full px-3 py-2 text-sm border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
          />
        </div>
      </section>

      <MediaPickerModal
        open={pickerTarget !== null}
        title={pickerTarget === 'logo' ? 'Choose Organization Logo' : 'Choose Mission Banner'}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (pickerTarget === 'logo') setForm({ ...form, logo: url });
          if (pickerTarget === 'missionBanner') setForm({ ...form, missionBanner: url });
        }}
      />
    </form>
  );
}
