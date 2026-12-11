import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  MessageSquare,
  Search,
  X,
  RefreshCw,
  LayoutGrid,
  List,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Inbox,
  Send,
  StickyNote,
} from 'lucide-react';
import { toast } from 'sonner';
import { enquiriesApi } from '../../api/enquiries.api';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { Modal } from '../../components/common/Modal';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { SkeletonLoader, ErrorState } from '../../components/common/FeedbackStates';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage, formatDate } from '../../utils/formatters';

const ENQUIRY_STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];

const ENQUIRY_PILLARS = [
  {
    code: '01',
    icon: Inbox,
    title: 'Lead Qualification',
    desc: 'Inspect project locations, budgets, and service scopes submitted through the website.',
  },
  {
    code: '02',
    icon: Send,
    title: 'Logged Outreach',
    desc: 'Record client responses across email, phone, WhatsApp, or in-studio meetings.',
  },
  {
    code: '03',
    icon: StickyNote,
    title: 'Private Studio Notes',
    desc: 'Capture internal architectural feasibility remarks shared strictly among studio admins.',
  },
];

const getStatusBadgeClasses = (status) => {
  if (status === 'Converted') {
    return 'bg-dark-brown text-ivory-white';
  }
  if (status === 'New') {
    return 'bg-warm-brown/20 text-dark-brown border border-warm-brown/40';
  }
  if (status === 'In Progress' || status === 'Contacted') {
    return 'bg-ivory-white text-dark-brown border border-dark-brown/40';
  }
  return 'border border-sand-beige bg-ivory-white/60 text-charcoal/70';
};

export const EnquiriesManagement = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('table');

  const [selected, setSelected] = useState(null);
  const [nextStatus, setNextStatus] = useState('New');
  const [responseMessage, setResponseMessage] = useState('');
  const [responseChannel, setResponseChannel] = useState('Email');
  const [internalNote, setInternalNote] = useState('');
  const [saving, setSaving] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const fetchEnquiries = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const params = { page, limit: 12 };
        if (statusFilter) params.status = statusFilter;
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
        const res = await enquiriesApi.getAll(params);
        setEnquiries(res.data || []);
        setPagination(res.pagination || null);
      } catch (err) {
        setError(extractApiErrorMessage(err, 'Unable to load enquiries.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, statusFilter, debouncedSearch]
  );

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const openDetail = async (id) => {
    try {
      const res = await enquiriesApi.getById(id);
      setSelected(res.data);
      setNextStatus(res.data.status);
      setResponseMessage('');
      setInternalNote('');
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleUpdateEnquiry = async (e) => {
    e.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    try {
      const payload = { status: nextStatus };
      if (responseMessage.trim()) {
        payload.responseMessage = responseMessage.trim();
        payload.responseChannel = responseChannel;
      }
      const res = await enquiriesApi.updateStatus(selected._id, payload);
      setSelected(res.data);
      setResponseMessage('');
      toast.success('Enquiry updated.');
      fetchEnquiries({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!selected || !internalNote.trim() || saving) return;
    setSaving(true);
    try {
      const res = await enquiriesApi.addNote(selected._id, internalNote.trim());
      setSelected(res.data);
      setInternalNote('');
      toast.success('Internal note added.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const totalCount = pagination?.total ?? enquiries.length;
  const newCount = enquiries.filter((e) => e.status === 'New').length;
  const activeCount = enquiries.filter(
    (e) => e.status === 'Contacted' || e.status === 'In Progress'
  ).length;
  const convertedCount = enquiries.filter((e) => e.status === 'Converted').length;
  const isFiltered = Boolean(statusFilter || debouncedSearch.trim());

  const clearFilters = () => {
    setStatusFilter('');
    setSearch('');
    setPage(1);
  };

  return (
    <>
      <SEOHead title="Manage Enquiries" />
      <div className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Leads &amp; Inbox
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Enquiries Management
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Track incoming project briefs, log client follow-ups, and guide leads through studio conversion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex h-10 items-center rounded-sm border border-sand-beige bg-pure-white p-1"
              role="group"
              aria-label="Enquiries layout view"
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                className={`flex h-8 w-8 items-center justify-center rounded-sm transition-colors ${
                  viewMode === 'table'
                    ? 'bg-dark-brown text-ivory-white'
                    : 'text-charcoal/60 hover:text-dark-brown'
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`flex h-8 w-8 items-center justify-center rounded-sm transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-dark-brown text-ivory-white'
                    : 'text-charcoal/60 hover:text-dark-brown'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => fetchEnquiries({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh enquiries"
              className="inline-flex h-10 items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white/50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-warm-brown ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/contact"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-sm bg-dark-brown px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-white transition-colors hover:bg-warm-brown"
            >
              <span>Public Enquiry Form</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Compact Leads Snapshot Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Enquiries Snapshot">
          {[
            { label: 'Total Enquiries', value: totalCount },
            { label: 'New Leads', value: newCount },
            { label: 'In Progress', value: activeCount },
            { label: 'Converted', value: convertedCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between border border-sand-beige/85 bg-pure-white px-4 py-3"
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal/65">
                {stat.label}
              </span>
              <span className="font-serif text-2xl tabular-nums text-dark-brown">
                {stat.value}
              </span>
            </div>
          ))}
        </section>

        {/* Filter & Search Control Bar */}
        <section
          aria-label="Filter and Search Enquiries"
          className="flex flex-col gap-3 border border-sand-beige/85 bg-pure-white p-3.5 lg:flex-row lg:items-center lg:justify-between lg:px-5"
        >
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Enquiry statuses">
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === ''}
              onClick={() => {
                setStatusFilter('');
                setPage(1);
              }}
              className={`rounded-sm px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                statusFilter === ''
                  ? 'bg-dark-brown text-ivory-white'
                  : 'border border-sand-beige/80 bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown hover:text-dark-brown'
              }`}
            >
              All Enquiries
            </button>
            {ENQUIRY_STATUSES.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`rounded-sm px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-dark-brown text-ivory-white'
                      : 'border border-sand-beige/80 bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown hover:text-dark-brown'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search reference, subject, location..."
              aria-label="Search enquiries"
              className="h-10 w-full rounded-sm border border-sand-beige bg-ivory-white/30 pl-10 pr-9 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-dark-brown focus:bg-pure-white focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-charcoal/50 hover:text-dark-brown"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        {/* Main Content */}
        {loading ? (
          <SkeletonLoader count={5} type="table" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchEnquiries()} />
        ) : enquiries.length === 0 ? (
          <section
            aria-label="Empty Enquiries State"
            className="border border-sand-beige/85 bg-pure-white p-6 sm:p-8"
          >
            {isFiltered ? (
              <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dark-brown">
                  No matching enquiries found
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-charcoal/65">
                  No client enquiries match your selected status or search criteria. Reset filters to view all leads.
                </p>
                <div className="mt-6">
                  <SecondaryButton onClick={clearFilters}>Clear Filters</SecondaryButton>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-sm border border-dashed border-sand-beige bg-ivory-white/50 p-7 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-dark-brown">
                      <MessageSquare className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Client Inbox Ready
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl text-dark-brown">
                      Awaiting Project Enquiries
                    </h2>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-charcoal/70">
                      Leads submitted through your website&apos;s Start a Conversation form flow here automatically
                      for triage, logged studio responses, and private collaboration notes.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to="/contact"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm bg-dark-brown px-5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-white transition-colors hover:bg-warm-brown"
                    >
                      <span>Open Contact Page</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/admin/bookings"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <span>Review Consultations</span>
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  {ENQUIRY_PILLARS.map((pillar) => {
                    const PillarIcon = pillar.icon;
                    return (
                      <div
                        key={pillar.code}
                        className="flex items-start gap-4 border border-sand-beige/80 bg-pure-white p-4 transition-colors hover:border-warm-brown"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-sand-beige bg-ivory-white/60 text-warm-brown">
                          <PillarIcon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-serif text-xs text-warm-brown">{pillar.code}</span>
                            <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-dark-brown">
                              {pillar.title}
                            </h3>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-charcoal/65">
                            {pillar.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Enquiries Grid">
            {enquiries.map((enq) => (
              <article
                key={enq._id}
                className="flex flex-col justify-between border border-sand-beige/85 bg-pure-white transition-colors hover:border-warm-brown"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-brown">
                        {enq.referenceNumber}
                      </span>
                      <h2 className="mt-1 font-serif text-xl text-dark-brown">{enq.fullName}</h2>
                    </div>
                    <span
                      className={`rounded-sm px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] ${getStatusBadgeClasses(
                        enq.status
                      )}`}
                    >
                      {enq.status}
                    </span>
                  </div>

                  <p className="mt-2.5 line-clamp-1 text-sm font-medium text-charcoal">
                    {enq.subject}
                  </p>

                  <div className="mt-3 space-y-1 text-xs text-charcoal/70">
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      {enq.email}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      {enq.phone}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      {enq.projectLocation || 'Location unspecified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-sand-beige/60 bg-ivory-white/35 px-5 py-3">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/60">
                    {enq.serviceCategory}
                  </span>
                  <button
                    type="button"
                    onClick={() => openDetail(enq._id)}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown transition-colors hover:border-warm-brown"
                  >
                    <Eye className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                    Inspect
                  </button>
                </div>
              </article>
            ))}
          </section>
        ) : (
          /* Table View */
          <div className="overflow-x-auto border border-sand-beige bg-pure-white">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-sand-beige bg-ivory-white/70 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown">
                <tr>
                  <th className="px-5 py-3.5">Reference &amp; Sender</th>
                  <th className="px-5 py-3.5">Subject &amp; Category</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-beige/45">
                {enquiries.map((enq) => (
                  <tr key={enq._id} className="transition-colors hover:bg-ivory-white/35">
                    <td className="px-5 py-4">
                      <p className="font-medium text-dark-brown">
                        {enq.fullName}{' '}
                        <span className="text-xs font-normal text-warm-brown">({enq.referenceNumber})</span>
                      </p>
                      <p className="text-xs text-charcoal/65">
                        {enq.email} &bull; {enq.phone}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-dark-brown">{enq.subject}</p>
                      <p className="text-xs text-charcoal/60">{enq.serviceCategory}</p>
                    </td>
                    <td className="px-5 py-4 text-charcoal/80">{enq.projectLocation}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${getStatusBadgeClasses(
                          enq.status
                        )}`}
                      >
                        {enq.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(enq._id)}
                        aria-label={`Inspect ${enq.fullName}`}
                        className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Enquiry Inspector Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Enquiry ${selected?.referenceNumber || ''}`}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-6 text-sm">
            <div className="grid grid-cols-1 gap-4 border border-sand-beige bg-ivory-white/50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-charcoal/55">Client</p>
                <p className="font-medium text-dark-brown">{selected.fullName}</p>
                <p className="text-xs">
                  {selected.email} &bull; {selected.phone}
                </p>
                <p className="text-xs">Prefers: {selected.preferredContactMethod}</p>
              </div>
              <div>
                <p className="text-xs text-charcoal/55">Scope</p>
                <p className="font-medium text-dark-brown">{selected.serviceCategory}</p>
                {selected.projectType && (
                  <p className="text-xs">Type: {selected.projectType}</p>
                )}
                <p className="text-xs">Location: {selected.projectLocation}</p>
                {selected.budgetRange && <p className="text-xs">Budget: {selected.budgetRange}</p>}
                {selected.preferredStartDate && (
                  <p className="text-xs">Target Start: {selected.preferredStartDate}</p>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-refined text-warm-brown">Project Brief</p>
              <p className="mt-1 whitespace-pre-line text-charcoal/85">{selected.projectDescription}</p>
            </div>

            <form onSubmit={handleUpdateEnquiry} className="space-y-4 border-t border-sand-beige/60 pt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Status" name="nextStatus">
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className={inputBaseClasses}
                  >
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Response Channel" name="responseChannel">
                  <select
                    value={responseChannel}
                    onChange={(e) => setResponseChannel(e.target.value)}
                    className={inputBaseClasses}
                  >
                    <option value="Email">Email</option>
                    <option value="Phone">Phone</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </FormField>
              </div>
              <FormField label="Record Response (Optional)" name="responseMessage">
                <textarea
                  rows={2}
                  value={responseMessage}
                  onChange={(e) => setResponseMessage(e.target.value)}
                  placeholder="Log summary of your reply to the client..."
                  className={inputBaseClasses}
                />
              </FormField>
              <PrimaryButton type="submit" loading={saving}>
                Update Status &amp; Log Response
              </PrimaryButton>
            </form>

            {selected.responses?.length > 0 && (
              <div className="space-y-2 border-t border-sand-beige/60 pt-4">
                <p className="text-xs uppercase tracking-refined text-warm-brown">
                  Logged Responses ({selected.responses.length})
                </p>
                <ul className="space-y-2">
                  {selected.responses.map((resp, idx) => (
                    <li
                      key={resp._id || idx}
                      className="border border-sand-beige/60 bg-ivory-white/40 p-3 text-xs"
                    >
                      <p className="text-charcoal">{resp.message}</p>
                      <p className="mt-1 text-[11px] text-charcoal/55">
                        Via {resp.channel || 'Email'} &bull; {formatDate(resp.respondedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={handleAddNote} className="space-y-3 border-t border-sand-beige/60 pt-4">
              <FormField label="Add Internal Note" name="internalNote">
                <div className="flex gap-2">
                  <input
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Private studio team note..."
                    className={inputBaseClasses}
                  />
                  <SecondaryButton type="submit" loading={saving}>
                    Add Note
                  </SecondaryButton>
                </div>
              </FormField>
              {selected.internalNotes?.length > 0 && (
                <ul className="space-y-2 pt-2">
                  {selected.internalNotes.map((n, idx) => (
                    <li key={n._id || idx} className="border border-sand-beige/60 bg-ivory-white/60 p-3 text-xs">
                      <p className="text-charcoal">{n.note}</p>
                      <p className="mt-1 text-[11px] text-charcoal/55">{formatDate(n.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </form>
          </div>
        )}
      </Modal>
    </>
  );
};
