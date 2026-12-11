import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarClock,
  Check,
  X as XIcon,
  Clock,
  Eye,
  Search,
  X,
  RefreshCw,
  LayoutGrid,
  List,
  ExternalLink,
  Mail,
  Phone,
  ClipboardCheck,
  FileCheck2,
} from 'lucide-react';
import { toast } from 'sonner';
import { bookingsApi } from '../../api/bookings.api';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { Modal } from '../../components/common/Modal';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { SkeletonLoader, ErrorState } from '../../components/common/FeedbackStates';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage, formatDate, getTodayISODate } from '../../utils/formatters';

const STATUSES = ['Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled'];

const BOOKING_PILLARS = [
  {
    code: '01',
    icon: ClipboardCheck,
    title: 'Client Brief Review',
    desc: 'Inspect plot scope, project type, preferred budget, and uploaded reference drawings.',
  },
  {
    code: '02',
    icon: FileCheck2,
    title: 'Slot Confirmation',
    desc: 'Approve or decline requests with personalized notes emailed automatically to clients.',
  },
  {
    code: '03',
    icon: Clock,
    title: 'Calendar Rescheduling',
    desc: 'Propose updated consultation dates and meeting formats cleanly inside the desk.',
  },
];

const getStatusBadgeClasses = (status) => {
  if (status === 'Approved') {
    return 'bg-dark-brown text-ivory-white';
  }
  if (status === 'Pending') {
    return 'bg-warm-brown/20 text-dark-brown border border-warm-brown/40';
  }
  if (status === 'Completed') {
    return 'bg-ivory-white text-dark-brown border border-dark-brown/40';
  }
  return 'border border-sand-beige bg-ivory-white/60 text-charcoal/70';
};

export const BookingsManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('table');

  const [selected, setSelected] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [actionNote, setActionNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('11:00');
  const [rescheduleNote, setRescheduleNote] = useState('');

  const debouncedSearch = useDebounce(search, 350);

  const fetchBookings = useCallback(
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
        const res = await bookingsApi.getAll(params);
        setBookings(res.data || []);
        setPagination(res.pagination || null);
      } catch (err) {
        setError(extractApiErrorMessage(err, 'Unable to load bookings.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, statusFilter, debouncedSearch]
  );

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusConfirm = async () => {
    if (!confirmAction || updating) return;
    setUpdating(true);
    try {
      const payload = { status: confirmAction.status };
      if (confirmAction.status === 'Rejected') {
        payload.rejectionReason = actionNote;
      } else {
        payload.adminNotes = actionNote;
      }
      await bookingsApi.updateStatus(confirmAction.booking._id, payload);
      toast.success(`Booking marked as ${confirmAction.status}.`);
      setConfirmAction(null);
      setActionNote('');
      setSelected(null);
      fetchBookings({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update booking status.'));
    } finally {
      setUpdating(false);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || updating) return;
    setUpdating(true);
    try {
      await bookingsApi.reschedule(rescheduleTarget._id, {
        preferredDate: rescheduleDate,
        preferredTime: rescheduleTime,
        adminNotes: rescheduleNote,
      });
      toast.success('Booking rescheduled.');
      setRescheduleTarget(null);
      setRescheduleNote('');
      fetchBookings({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to reschedule booking.'));
    } finally {
      setUpdating(false);
    }
  };

  const totalCount = pagination?.total ?? bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const approvedCount = bookings.filter((b) => b.status === 'Approved').length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const isFiltered = Boolean(statusFilter || debouncedSearch.trim());

  const clearFilters = () => {
    setStatusFilter('');
    setSearch('');
    setPage(1);
  };

  return (
    <>
      <SEOHead title="Manage Bookings" />
      <div className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Consultations Desk
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Bookings Management
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Review architectural consultation appointments, confirm slots, and coordinate client schedules.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex h-10 items-center rounded-sm border border-sand-beige bg-pure-white p-1"
              role="group"
              aria-label="Bookings layout view"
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
              onClick={() => fetchBookings({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh bookings"
              className="inline-flex h-10 items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white/50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-warm-brown ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/booking"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-sm bg-dark-brown px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-white transition-colors hover:bg-warm-brown"
            >
              <span>Public Booking Form</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Compact Consultation Snapshot */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Consultations Snapshot">
          {[
            { label: 'Total Requests', value: totalCount },
            { label: 'Pending Review', value: pendingCount },
            { label: 'Approved Slots', value: approvedCount },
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
          aria-label="Filter and Search Bookings"
          className="flex flex-col gap-3 border border-sand-beige/85 bg-pure-white p-3.5 lg:flex-row lg:items-center lg:justify-between lg:px-5"
        >
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Booking statuses">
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
              All Requests
            </button>
            {STATUSES.map((st) => {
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
              placeholder="Search reference, name, email..."
              aria-label="Search bookings"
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
          <ErrorState message={error} onRetry={() => fetchBookings()} />
        ) : bookings.length === 0 ? (
          <section
            aria-label="Empty Bookings State"
            className="border border-sand-beige/85 bg-pure-white p-6 sm:p-8"
          >
            {isFiltered ? (
              <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dark-brown">
                  No matching bookings found
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-charcoal/65">
                  No consultation requests match your selected status or search term. Reset filters to view all requests.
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
                      <CalendarClock className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Consultation Desk Ready
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl text-dark-brown">
                      Awaiting Client Appointments
                    </h2>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-charcoal/70">
                      Customer consultation bookings submitted through the website appear here automatically
                      for schedule review, approval, rescheduling, and client notifications.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to="/booking"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm bg-dark-brown px-5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-white transition-colors hover:bg-warm-brown"
                    >
                      <span>Open Booking Page</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/admin/services"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <span>Manage Disciplines</span>
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  {BOOKING_PILLARS.map((pillar) => {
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
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Bookings Grid">
            {bookings.map((b) => (
              <article
                key={b._id}
                className="flex flex-col justify-between border border-sand-beige/85 bg-pure-white transition-colors hover:border-warm-brown"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-brown">
                        {b.referenceNumber}
                      </span>
                      <h2 className="mt-1 font-serif text-xl text-dark-brown">{b.fullName}</h2>
                    </div>
                    <span
                      className={`rounded-sm px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] ${getStatusBadgeClasses(
                        b.status
                      )}`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-charcoal/70">
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      {b.email}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      {b.phone}
                    </p>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-sand-beige/50 pt-3.5 text-xs">
                    <p className="font-medium text-dark-brown">{b.serviceName}</p>
                    <p className="text-charcoal/65">
                      {formatDate(b.preferredDate)} at {b.preferredTime} &bull; {b.meetingType}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-sand-beige/60 bg-ivory-white/35 px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setSelected(b)}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown transition-colors hover:border-warm-brown"
                  >
                    <Eye className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                    Details
                  </button>

                  <div className="flex items-center gap-1.5">
                    {b.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setActionNote('');
                            setConfirmAction({ booking: b, status: 'Approved' });
                          }}
                          title="Approve booking"
                          aria-label={`Approve ${b.fullName}`}
                          className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:bg-dark-brown hover:text-ivory-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActionNote('');
                            setConfirmAction({ booking: b, status: 'Rejected' });
                          }}
                          title="Reject booking"
                          aria-label={`Reject ${b.fullName}`}
                          className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:bg-charcoal hover:text-ivory-white"
                        >
                          <XIcon className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleTarget(b);
                        setRescheduleDate(new Date(b.preferredDate).toISOString().split('T')[0]);
                        setRescheduleTime(b.preferredTime);
                      }}
                      title="Reschedule"
                      aria-label={`Reschedule ${b.fullName}`}
                      className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <Clock className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          /* Table View */
          <div className="overflow-x-auto border border-sand-beige bg-pure-white">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-sand-beige bg-ivory-white/70 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown">
                <tr>
                  <th className="px-5 py-3.5">Reference &amp; Client</th>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-5 py-3.5">Schedule</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-beige/45">
                {bookings.map((b) => (
                  <tr key={b._id} className="transition-colors hover:bg-ivory-white/35">
                    <td className="px-5 py-4">
                      <p className="font-medium text-dark-brown">
                        {b.fullName}{' '}
                        <span className="text-xs font-normal text-warm-brown">({b.referenceNumber})</span>
                      </p>
                      <p className="text-xs text-charcoal/65">
                        {b.email} &bull; {b.phone}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-charcoal">{b.serviceName}</p>
                      <p className="text-xs text-charcoal/60">{b.projectType}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-dark-brown">
                        {formatDate(b.preferredDate)} at {b.preferredTime}
                      </p>
                      <p className="text-xs text-charcoal/60">{b.meetingType}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${getStatusBadgeClasses(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelected(b)}
                          title="View details"
                          aria-label="View details"
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {b.status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setActionNote('');
                                setConfirmAction({ booking: b, status: 'Approved' });
                              }}
                              title="Approve booking"
                              aria-label="Approve booking"
                              className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActionNote('');
                                setConfirmAction({ booking: b, status: 'Rejected' });
                              }}
                              title="Reject booking"
                              aria-label="Reject booking"
                              className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:bg-charcoal hover:text-ivory-white"
                            >
                              <XIcon className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(b);
                            setRescheduleDate(new Date(b.preferredDate).toISOString().split('T')[0]);
                            setRescheduleTime(b.preferredTime);
                          }}
                          title="Reschedule"
                          aria-label="Reschedule"
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          <Clock className="h-4 w-4" />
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

      {/* Booking Details Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Booking ${selected?.referenceNumber || ''}`}
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 gap-4 border border-sand-beige bg-ivory-white/50 p-4">
              <div>
                <p className="text-xs text-charcoal/55">Client</p>
                <p className="font-medium text-dark-brown">{selected.fullName}</p>
                <p className="text-xs">{selected.email}</p>
                <p className="text-xs">{selected.phone}</p>
              </div>
              <div>
                <p className="text-xs text-charcoal/55">Appointment</p>
                <p className="font-medium text-dark-brown">
                  {formatDate(selected.preferredDate)} at {selected.preferredTime}
                </p>
                <p className="text-xs">
                  {selected.meetingType} &bull; {selected.status}
                </p>
                {selected.budgetRange && <p className="text-xs">Budget: {selected.budgetRange}</p>}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-refined text-warm-brown">Project Brief</p>
              <p className="mt-1 whitespace-pre-line text-charcoal/85">{selected.projectDescription}</p>
            </div>

            {selected.attachments?.length > 0 && (
              <div>
                <p className="mb-2 text-xs uppercase tracking-refined text-warm-brown">Attachments</p>
                <div className="flex flex-wrap gap-2">
                  {selected.attachments.map((att, idx) => (
                    <a
                      key={att.publicId || idx}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-sand-beige px-3 py-1.5 text-xs text-dark-brown underline"
                    >
                      Attachment {idx + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {selected.history?.length > 0 && (
              <div>
                <p className="mb-2 text-xs uppercase tracking-refined text-warm-brown">History</p>
                <ul className="space-y-1.5 border-l-2 border-sand-beige pl-3 text-xs text-charcoal/75">
                  {selected.history.map((h, i) => (
                    <li key={i}>
                      <strong>{h.status}</strong> &mdash; {h.note} ({formatDate(h.changedAt)})
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-sand-beige/60 pt-4">
              {selected.status === 'Approved' && (
                <SecondaryButton
                  onClick={() => setConfirmAction({ booking: selected, status: 'Completed' })}
                >
                  Mark Completed
                </SecondaryButton>
              )}
              {selected.status === 'Pending' && (
                <>
                  <SecondaryButton
                    onClick={() => setConfirmAction({ booking: selected, status: 'Rejected' })}
                  >
                    Reject
                  </SecondaryButton>
                  <PrimaryButton
                    onClick={() => setConfirmAction({ booking: selected, status: 'Approved' })}
                  >
                    Approve Booking
                  </PrimaryButton>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Status Confirmation */}
      <Modal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={`Confirm ${confirmAction?.status || ''} Booking`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-charcoal/80">
            Update booking <strong>{confirmAction?.booking?.referenceNumber}</strong> to{' '}
            <strong>{confirmAction?.status}</strong>?
          </p>
          <FormField
            label={confirmAction?.status === 'Rejected' ? 'Rejection Reason' : 'Admin Notes (Optional)'}
            name="actionNote"
          >
            <textarea
              rows={3}
              value={actionNote}
              onChange={(e) => setActionNote(e.target.value)}
              className={inputBaseClasses}
              placeholder="Note included in customer notification..."
            />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <SecondaryButton onClick={() => setConfirmAction(null)} disabled={updating}>
              Cancel
            </SecondaryButton>
            <PrimaryButton onClick={handleStatusConfirm} loading={updating}>
              Confirm {confirmAction?.status}
            </PrimaryButton>
          </div>
        </div>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={`Reschedule ${rescheduleTarget?.referenceNumber || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleReschedule} className="space-y-4">
          <FormField label="New Date" name="rescheduleDate" required>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-warm-brown" />
              <input
                type="date"
                required
                min={getTodayISODate()}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className={`${inputBaseClasses} pl-10`}
              />
            </div>
          </FormField>
          <FormField label="New Time (24h HH:MM)" name="rescheduleTime" required>
            <input
              type="text"
              required
              pattern="^([01]?\d|2[0-3]):([0-5]\d)$"
              value={rescheduleTime}
              onChange={(e) => setRescheduleTime(e.target.value)}
              className={inputBaseClasses}
            />
          </FormField>
          <FormField label="Notes" name="rescheduleNote">
            <textarea
              rows={2}
              value={rescheduleNote}
              onChange={(e) => setRescheduleNote(e.target.value)}
              className={inputBaseClasses}
            />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <SecondaryButton onClick={() => setRescheduleTarget(null)} disabled={updating}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={updating}>
              Save Schedule
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </>
  );
};
