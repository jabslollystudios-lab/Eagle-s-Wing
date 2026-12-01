import { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';

type InboxSubTab = 'volunteers' | 'contacts' | 'newsletter' | 'donations';

function formatTimestamp(ts?: { toDate?: () => Date } | null): string {
  if (!ts?.toDate) return 'Just now';
  return ts.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const escape = (val: string) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function CmsSubmissionsTab() {
  const {
    isPrimaryAdmin,
    volunteerRegistrations,
    contactSubmissions,
    newsletterSubscribers,
    donationRecords,
    updateSubmissionStatus,
    deleteSubmissionRecord,
  } = useCms();

  const [activeTab, setActiveTab] = useState<InboxSubTab>('volunteers');
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  if (!isPrimaryAdmin) {
    return (
      <div className="bg-white border border-[#E4DFD3] p-6 space-y-2">
        <h2 className="font-serif text-xl font-medium text-[#181A18]">
          Primary Administrator Access Required
        </h2>
        <p className="text-sm text-[#3F433E]">
          Personal contact, volunteer, newsletter, and donation records are restricted to the
          primary Eagles Wings Network administrator for privacy protection.
        </p>
      </div>
    );
  }

  const handleExport = () => {
    if (activeTab === 'volunteers') {
      downloadCsv(
        'ewn-volunteers.csv',
        [
          'Registration ID',
          'Full Name',
          'Email',
          'Phone',
          'Interests',
          'Credential',
          'Availability',
          'Commitment',
          'Region',
          'Status',
        ],
        volunteerRegistrations.map((v) => [
          v.registrationId,
          v.fullName,
          v.email,
          v.phone || '',
          v.interests.join('; '),
          v.medicalCredential || '',
          v.availabilityDays.join('; '),
          v.commitment,
          v.regionPreference,
          v.status,
        ])
      );
    } else if (activeTab === 'contacts') {
      downloadCsv(
        'ewn-inquiries.csv',
        ['Reference ID', 'Name', 'Email', 'Topic', 'Message', 'Status'],
        contactSubmissions.map((c) => [c.referenceId, c.name, c.email, c.topic, c.message, c.status])
      );
    } else if (activeTab === 'newsletter') {
      downloadCsv(
        'ewn-newsletter.csv',
        ['Subscription ID', 'Email', 'Status'],
        newsletterSubscribers.map((n) => [n.subscriptionId, n.email, n.status])
      );
    } else {
      downloadCsv(
        'ewn-donations.csv',
        [
          'Receipt ID',
          'Amount USD',
          'Frequency',
          'Designation',
          'Donor Name',
          'Donor Email',
          'Method',
          'Status',
        ],
        donationRecords.map((d) => [
          d.receiptId,
          (d.amountCents / 100).toFixed(2),
          d.frequency,
          d.designationLabel,
          d.donorName,
          d.donorEmail,
          d.method,
          d.status,
        ])
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4DFD3]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#145233]">
            Outreach Inbox &amp; Records
          </p>
          <h2 className="font-serif text-2xl font-medium text-[#181A18]">
            Volunteers, Inquiries, Subscribers &amp; Gifts
          </h2>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-[#D4CEC0] bg-white hover:border-[#145233] text-xs sm:text-sm font-semibold text-[#181A18] rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 text-[#145233]" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-[#F2EFE7] p-1.5 rounded-lg w-full sm:w-fit border border-[#E4DFD3]">
        {[
          { id: 'volunteers' as const, label: `Volunteers (${volunteerRegistrations.length})` },
          { id: 'contacts' as const, label: `Inquiries (${contactSubmissions.length})` },
          { id: 'newsletter' as const, label: `Newsletter (${newsletterSubscribers.length})` },
          { id: 'donations' as const, label: `Donations (${donationRecords.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#145233] font-semibold shadow-xs'
                : 'text-[#3F433E]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Volunteers List */}
      {activeTab === 'volunteers' && (
        <div className="divide-y divide-[#E4DFD3] bg-white border border-[#E4DFD3]">
          {volunteerRegistrations.map((v) => {
            const delKey = `vol-${v.id}`;
            return (
              <div key={v.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#565B55] font-mono tabular-nums">
                      {v.registrationId} · {formatTimestamp(v.createdAt)} · {v.regionPreference}
                    </p>
                    <h3 className="font-serif text-lg font-medium text-[#181A18]">{v.fullName}</h3>
                    <p className="text-xs text-[#3F433E]">
                      {v.email}
                      {v.phone ? ` · ${v.phone}` : ''}
                      {v.medicalCredential ? ` · Credential: ${v.medicalCredential}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${v.fullName}`}
                      value={v.status}
                      onChange={(e) =>
                        updateSubmissionStatus('volunteerRegistrations', v.id, e.target.value)
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="active">Active</option>
                      <option value="archived">Archived</option>
                    </select>
                    {confirmDeleteKey === delKey ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSubmissionRecord('volunteerRegistrations', v.id);
                          setConfirmDeleteKey(null);
                        }}
                        className="px-2.5 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(delKey)}
                        aria-label={`Delete volunteer ${v.fullName}`}
                        className="p-1.5 border border-[#E4DFD3] text-[#565B55] hover:text-red-700 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-xs text-[#3F433E] space-y-1">
                  <p>
                    <strong className="text-[#181A18]">Areas of Interest:</strong>{' '}
                    <span className="capitalize">{v.interests.join(', ')}</span> ·{' '}
                    <strong className="text-[#181A18]">Availability:</strong>{' '}
                    {v.availabilityDays.join(', ')} ({v.commitment})
                  </p>
                  {v.notes && <p className="text-[#565B55]">Notes: {v.notes}</p>}
                </div>
              </div>
            );
          })}
          {volunteerRegistrations.length === 0 && (
            <p className="p-8 text-center text-sm text-[#565B55]">
              No volunteer registrations recorded yet. New submissions from the Contact page appear
              here automatically.
            </p>
          )}
        </div>
      )}

      {/* Contact & In-Kind Inquiries */}
      {activeTab === 'contacts' && (
        <div className="divide-y divide-[#E4DFD3] bg-white border border-[#E4DFD3]">
          {contactSubmissions.map((c) => {
            const delKey = `con-${c.id}`;
            return (
              <div key={c.id} className="p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#565B55] font-mono tabular-nums">
                      {c.referenceId} · {formatTimestamp(c.createdAt)} · {c.topic}
                    </p>
                    <h3 className="font-serif text-lg font-medium text-[#181A18]">{c.name}</h3>
                    <p className="text-xs text-[#145233]">{c.email}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${c.name}`}
                      value={c.status}
                      onChange={(e) =>
                        updateSubmissionStatus('contactSubmissions', c.id, e.target.value)
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    {confirmDeleteKey === delKey ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSubmissionRecord('contactSubmissions', c.id);
                          setConfirmDeleteKey(null);
                        }}
                        className="px-2.5 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-md cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(delKey)}
                        aria-label={`Delete inquiry ${c.referenceId}`}
                        className="p-1.5 border border-[#E4DFD3] text-[#565B55] hover:text-red-700 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-[#3F433E] leading-relaxed">{c.message}</p>
              </div>
            );
          })}
          {contactSubmissions.length === 0 && (
            <p className="p-8 text-center text-sm text-[#565B55]">
              No inquiries or in-kind supply pledges submitted yet.
            </p>
          )}
        </div>
      )}

      {/* Newsletter Subscribers */}
      {activeTab === 'newsletter' && (
        <div className="divide-y divide-[#E4DFD3] bg-white border border-[#E4DFD3]">
          {newsletterSubscribers.map((n) => {
            const delKey = `sub-${n.id}`;
            return (
              <div
                key={n.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-[#181A18]">{n.email}</p>
                  <p className="text-xs text-[#565B55] font-mono tabular-nums">
                    {n.subscriptionId} · Joined {formatTimestamp(n.subscribedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Status for ${n.email}`}
                    value={n.status}
                    onChange={(e) =>
                      updateSubmissionStatus('newsletterSubscribers', n.id, e.target.value)
                    }
                    className="px-2.5 py-1.5 text-xs font-semibold border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
                  >
                    <option value="active">Active</option>
                    <option value="unsubscribed">Unsubscribed</option>
                  </select>
                  {confirmDeleteKey === delKey ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteSubmissionRecord('newsletterSubscribers', n.id);
                        setConfirmDeleteKey(null);
                      }}
                      className="px-2.5 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-md cursor-pointer"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(delKey)}
                      aria-label={`Remove ${n.email}`}
                      className="p-1.5 border border-[#E4DFD3] text-[#565B55] hover:text-red-700 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {newsletterSubscribers.length === 0 && (
            <p className="p-8 text-center text-sm text-[#565B55]">
              No newsletter subscribers yet. Subscriptions from the Stay Connected footer form sync
              here.
            </p>
          )}
        </div>
      )}

      {/* Donation Receipts */}
      {activeTab === 'donations' && (
        <div className="divide-y divide-[#E4DFD3] bg-white border border-[#E4DFD3]">
          {donationRecords.map((d) => {
            const delKey = `don-${d.id}`;
            return (
              <div
                key={d.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#565B55] font-mono tabular-nums">
                    {d.receiptId} · {formatTimestamp(d.createdAt)} · {d.method.toUpperCase()} ·{' '}
                    {d.frequency}
                  </p>
                  <p className="font-serif text-lg font-semibold text-[#145233] tabular-nums">
                    ${(d.amountCents / 100).toFixed(2)} {d.currency}{' '}
                    <span className="font-sans text-sm font-medium text-[#181A18]">
                      — {d.donorName} ({d.donorEmail})
                    </span>
                  </p>
                  <p className="text-xs text-[#3F433E]">{d.designationLabel}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Reconciliation status for ${d.receiptId}`}
                    value={d.status}
                    onChange={(e) =>
                      updateSubmissionStatus('donationRecords', d.id, e.target.value)
                    }
                    className="px-2.5 py-1.5 text-xs font-semibold border border-[#D4CEC0] rounded-md bg-[#FBF9F5]"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="pending_zelle">Pending Zelle</option>
                    <option value="reconciled">Reconciled</option>
                  </select>
                  {confirmDeleteKey === delKey ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteSubmissionRecord('donationRecords', d.id);
                        setConfirmDeleteKey(null);
                      }}
                      className="px-2.5 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-md cursor-pointer"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(delKey)}
                      aria-label={`Delete receipt ${d.receiptId}`}
                      className="p-1.5 border border-[#E4DFD3] text-[#565B55] hover:text-red-700 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {donationRecords.length === 0 && (
            <p className="p-8 text-center text-sm text-[#565B55]">
              No donation receipts recorded yet. Completed contributions and Zelle pledges appear
              here.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
