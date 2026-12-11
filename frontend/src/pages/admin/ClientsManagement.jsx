import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  Trash2,
  Users,
  Search,
  X,
  RefreshCw,
  LayoutGrid,
  List,
  Mail,
  Phone,
  CalendarClock,
  MessageSquare,
  UserCheck,
  GitBranch,
  History,
} from 'lucide-react';
import { toast } from 'sonner';
import { clientsApi } from '../../api/clients.api';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { Modal, ConfirmationDialog } from '../../components/common/Modal';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { SkeletonLoader, ErrorState } from '../../components/common/FeedbackStates';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage, formatDate } from '../../utils/formatters';

const CLIENT_STATUSES = ['lead', 'active', 'completed', 'archived'];

const CRM_PILLARS = [
  {
    code: '01',
    icon: UserCheck,
    title: 'Zero-Duplicate Intake',
    desc: 'Clients are registered automatically and merged by email when enquiries or bookings arrive.',
  },
  {
    code: '02',
    icon: GitBranch,
    title: 'Engagement Lifecycle',
    desc: 'Track relationships cleanly across Lead, Active Commission, Completed, and Archived phases.',
  },
  {
    code: '03',
    icon: History,
    title: 'Linked Studio History',
    desc: 'Inspect all associated appointments, project briefs, and contact details from one profile.',
  },
];

const getStatusBadgeClasses = (status) => {
  if (status === 'active') {
    return 'bg-dark-brown text-ivory-white';
  }
  if (status === 'lead') {
    return 'bg-warm-brown/20 text-dark-brown border border-warm-brown/40';
  }
  if (status === 'completed') {
    return 'bg-ivory-white text-dark-brown border border-dark-brown/40';
  }
  return 'border border-sand-beige bg-ivory-white/60 text-charcoal/70';
};

export const ClientsManagement = () => {
  const [clients, setClients] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('table');

  const [selected, setSelected] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    status: 'lead',
    note: '',
  });
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const fetchClients = useCallback(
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
        const res = await clientsApi.getAll(params);
        setClients(res.data || []);
        setPagination(res.pagination || null);
      } catch (err) {
        setError(extractApiErrorMessage(err, 'Unable to load clients.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, statusFilter, debouncedSearch]
  );

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const openClient = async (id) => {
    try {
      const res = await clientsApi.getById(id);
      const c = res.data;
      setSelected(c);
      setEditForm({
        fullName: c.fullName || '',
        phone: c.phone || '',
        address: c.address || '',
        status: c.status || 'lead',
        note: '',
      });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    try {
      const payload = {
        fullName: editForm.fullName,
        phone: editForm.phone,
        address: editForm.address,
        status: editForm.status,
      };
      if (editForm.note.trim()) payload.note = editForm.note.trim();
      await clientsApi.update(selected._id, payload);
      toast.success('Client record updated.');
      setSelected(null);
      fetchClients({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await clientsApi.remove(deleteTarget._id);
      toast.success('Client removed.');
      setDeleteTarget(null);
      fetchClients({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const totalCount = pagination?.total ?? clients.length;
  const leadCount = clients.filter((c) => c.status === 'lead').length;
  const activeCount = clients.filter((c) => c.status === 'active').length;
  const completedCount = clients.filter((c) => c.status === 'completed').length;
  const isFiltered = Boolean(statusFilter || debouncedSearch.trim());

  const clearFilters = () => {
    setStatusFilter('');
    setSearch('');
    setPage(1);
  };

  return (
    <>
      <SEOHead title="Manage Clients" />
      <div className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                CRM Directory
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Client Management
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Unified directory of studio clients, active commissions, and linked consultation histories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex h-10 items-center rounded-sm border border-sand-beige bg-pure-white p-1"
              role="group"
              aria-label="Clients layout view"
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
              onClick={() => fetchClients({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh clients"
              className="inline-flex h-10 items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white/50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-warm-brown ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/admin/bookings"
              className="inline-flex h-10 items-center gap-2 rounded-sm bg-dark-brown px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-white transition-colors hover:bg-warm-brown"
            >
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Consultations</span>
            </Link>
          </div>
        </section>

        {/* Compact CRM Snapshot Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Clients Snapshot">
          {[
            { label: 'Total Clients', value: totalCount },
            { label: 'Leads', value: leadCount },
            { label: 'Active Commissions', value: activeCount },
            { label: 'Completed', value: completedCount },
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
          aria-label="Filter and Search Clients"
          className="flex flex-col gap-3 border border-sand-beige/85 bg-pure-white p-3.5 lg:flex-row lg:items-center lg:justify-between lg:px-5"
        >
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Client lifecycle statuses">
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
              All Clients
            </button>
            {CLIENT_STATUSES.map((st) => {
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
              placeholder="Search name, email, phone..."
              aria-label="Search clients"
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
          <ErrorState message={error} onRetry={() => fetchClients()} />
        ) : clients.length === 0 ? (
          <section
            aria-label="Empty Clients State"
            className="border border-sand-beige/85 bg-pure-white p-6 sm:p-8"
          >
            {isFiltered ? (
              <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dark-brown">
                  No matching client records
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-charcoal/65">
                  No clients match your selected lifecycle filter or search query. Reset filters to view all records.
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
                      <Users className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Unified CRM Directory
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl text-dark-brown">
                      Awaiting Client Records
                    </h2>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-charcoal/70">
                      Clients are automatically registered without duplicates whenever new project
                      enquiries or consultation appointments are submitted on your website.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to="/admin/bookings"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm bg-dark-brown px-5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-white transition-colors hover:bg-warm-brown"
                    >
                      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Review Bookings</span>
                    </Link>
                    <Link
                      to="/admin/enquiries"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      <span>Open Enquiries</span>
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  {CRM_PILLARS.map((pillar) => {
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
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Clients Grid">
            {clients.map((c) => (
              <article
                key={c._id}
                className="flex flex-col justify-between border border-sand-beige/85 bg-pure-white transition-colors hover:border-warm-brown"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-dark-brown font-serif text-base text-ivory-white">
                        {c.fullName?.charAt(0)?.toUpperCase() || 'C'}
                      </span>
                      <div>
                        <h2 className="font-serif text-xl text-dark-brown">{c.fullName}</h2>
                        <p className="text-[11px] text-charcoal/55">
                          Registered {formatDate(c.registeredAt)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-sm px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] ${getStatusBadgeClasses(
                        c.status
                      )}`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1 text-xs text-charcoal/70">
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      {c.email}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      {c.phone}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-4 border-t border-sand-beige/45 pt-3 text-xs text-charcoal/75">
                    <span>{c.bookings?.length || 0} booking(s)</span>
                    <span>&bull;</span>
                    <span>{c.enquiries?.length || 0} enquiry(s)</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-sand-beige/60 bg-ivory-white/35 px-5 py-3">
                  <button
                    type="button"
                    onClick={() => openClient(c._id)}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown transition-colors hover:border-warm-brown"
                  >
                    <Eye className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(c)}
                    aria-label={`Delete ${c.fullName}`}
                    className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:border-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </section>
        ) : (
          /* Table View */
          <div className="overflow-x-auto border border-sand-beige bg-pure-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-sand-beige bg-ivory-white/70 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown">
                <tr>
                  <th className="px-5 py-3.5">Client</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Bookings / Enquiries</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-beige/45">
                {clients.map((c) => (
                  <tr key={c._id} className="transition-colors hover:bg-ivory-white/35">
                    <td className="px-5 py-4">
                      <p className="font-medium text-dark-brown">{c.fullName}</p>
                      <p className="text-xs text-charcoal/55">Registered {formatDate(c.registeredAt)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-charcoal">{c.email}</p>
                      <p className="text-xs text-charcoal/65">{c.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-charcoal/80">
                      {c.bookings?.length || 0} booking(s) &bull; {c.enquiries?.length || 0} enquiry(s)
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${getStatusBadgeClasses(
                          c.status
                        )}`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openClient(c._id)}
                          aria-label={`View ${c.fullName}`}
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          aria-label={`Delete ${c.fullName}`}
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Client Profile Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Client Profile: ${selected?.fullName || ''}`}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-6 text-sm">
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Full Name" name="fullName" required>
                  <input
                    required
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Phone" name="phone" required>
                  <input
                    required
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Status" name="status">
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className={inputBaseClasses}
                  >
                    {CLIENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Address" name="address">
                  <input
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Add New Note (Optional)" name="note" className="sm:col-span-2">
                  <input
                    value={editForm.note}
                    onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
              </div>
              <div className="flex justify-end gap-3">
                <SecondaryButton onClick={() => setSelected(null)}>Close</SecondaryButton>
                <PrimaryButton type="submit" loading={saving}>
                  Save Client
                </PrimaryButton>
              </div>
            </form>

            <div className="grid grid-cols-1 gap-4 border-t border-sand-beige/60 pt-5 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 text-xs uppercase tracking-editorial text-warm-brown">
                  Bookings ({selected.bookings?.length || 0})
                </h4>
                <ul className="space-y-2 text-xs">
                  {(selected.bookings || []).map((b) => (
                    <li key={b._id} className="border border-sand-beige/50 bg-ivory-white/50 p-2.5">
                      <strong>{b.referenceNumber}</strong> &bull; {b.serviceName} ({b.status})
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 text-xs uppercase tracking-editorial text-warm-brown">
                  Enquiries ({selected.enquiries?.length || 0})
                </h4>
                <ul className="space-y-2 text-xs">
                  {(selected.enquiries || []).map((enq) => (
                    <li key={enq._id} className="border border-sand-beige/50 bg-ivory-white/50 p-2.5">
                      <strong>{enq.referenceNumber}</strong> &bull; {enq.subject} ({enq.status})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Client"
        message={`Delete client record for "${deleteTarget?.fullName}"?`}
        confirmLabel="Delete"
      />
    </>
  );
};
