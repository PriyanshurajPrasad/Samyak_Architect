import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Building2,
  Compass,
  Users,
  CalendarClock,
  MessageSquare,
  ArrowUpRight,
  Plus,
  RefreshCw,
  BarChart3,
  TrendingUp,
} from 'lucide-react';
import { dashboardApi } from '../../api/dashboard.api';
import { SEOHead } from '../../components/common/SEOHead';
import { LoadingSpinner, ErrorState } from '../../components/common/FeedbackStates';
import { extractApiErrorMessage, formatDate } from '../../utils/formatters';

const STATUS_STYLE_DEFAULT =
  'border border-sand-beige bg-ivory-white px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-dark-brown';

export const Dashboard = () => {
  const [overview, setOverview] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const [ovRes, anRes, actRes] = await Promise.all([
        dashboardApi.getOverview(),
        dashboardApi.getAnalytics(12),
        dashboardApi.getRecentActivity(6),
      ]);
      setOverview(ovRes.data || {});
      setAnalytics(anRes.data || {});
      setActivity(actRes.data || {});
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load dashboard analytics.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingSpinner label="Loading studio analytics..." />;
  if (error) return <ErrorState message={error} onRetry={() => loadDashboard()} />;

  const kpis = [
    {
      code: '01',
      label: 'Projects',
      value: overview?.totalProjects ?? 0,
      sub: `${overview?.publishedProjects ?? 0} published · ${overview?.featuredProjects ?? 0} featured`,
      icon: Building2,
      to: '/admin/projects',
    },
    {
      code: '02',
      label: 'Services',
      value: overview?.totalServices ?? 0,
      sub: `${overview?.activeServices ?? 0} active disciplines`,
      icon: Compass,
      to: '/admin/services',
    },
    {
      code: '03',
      label: 'Consultations',
      value: overview?.totalBookings ?? 0,
      sub: `${overview?.pendingBookings ?? 0} pending · ${overview?.approvedBookings ?? 0} approved`,
      icon: CalendarClock,
      to: '/admin/bookings',
    },
    {
      code: '04',
      label: 'Enquiries',
      value: overview?.totalEnquiries ?? 0,
      sub: `${overview?.newEnquiries ?? 0} new · ${overview?.convertedEnquiries ?? 0} converted`,
      icon: MessageSquare,
      to: '/admin/enquiries',
    },
    {
      code: '05',
      label: 'Clients',
      value: overview?.totalClients ?? 0,
      sub: `${overview?.approvedTestimonials ?? 0} approved reviews`,
      icon: Users,
      to: '/admin/clients',
    },
  ];

  const monthlyBookings = analytics?.monthlyBookings || [];
  const monthlyEnquiries = analytics?.monthlyEnquiries || [];

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <>
      <SEOHead title="Admin Overview" />
      <div className="space-y-8">
        {/* Editorial Studio Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Studio Overview &middot; {todayFormatted}
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Executive Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Live architectural portfolio metrics, consultation flow, and incoming client briefs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/projects"
              className="inline-flex h-10 items-center gap-2 rounded-sm bg-dark-brown px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-white transition-colors hover:bg-warm-brown"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manage Projects</span>
            </Link>
            <Link
              to="/admin/bookings"
              className="inline-flex h-10 items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white/50"
            >
              <CalendarClock className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
              <span>Consultations</span>
            </Link>
            <button
              type="button"
              onClick={() => loadDashboard({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh analytics"
              className="inline-flex h-10 items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white/50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-warm-brown ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </section>

        {/* Architectural KPI Grid */}
        <section aria-label="Key Performance Metrics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {kpis.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="group relative flex flex-col justify-between overflow-hidden border border-sand-beige/85 bg-pure-white p-5 transition-colors duration-200 hover:border-warm-brown"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-transparent transition-colors duration-200 group-hover:bg-warm-brown"
                  />

                  <div className="flex min-h-[44px] items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block font-serif text-xs text-warm-brown">{item.code}</span>
                      <span className="mt-1 block truncate text-[10.5px] font-medium uppercase tracking-[0.14em] text-charcoal/70">
                        {item.label}
                      </span>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-sand-beige/80 bg-ivory-white/70 text-dark-brown transition-colors duration-200 group-hover:border-dark-brown group-hover:bg-dark-brown group-hover:text-ivory-white">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-5 font-serif text-4xl tabular-nums text-dark-brown">
                    {item.value}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-sand-beige/50 pt-3">
                    <span className="truncate text-xs text-charcoal/65">{item.sub}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-warm-brown transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Analytics Trends */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2" aria-label="Trend Analytics">
          {/* Monthly Bookings */}
          <div className="flex flex-col border border-sand-beige/85 bg-pure-white p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-sand-beige/50 pb-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                  Appointment Velocity
                </p>
                <h2 className="mt-1 font-serif text-2xl text-dark-brown">Monthly Bookings</h2>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-charcoal/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-[2px] bg-dark-brown" aria-hidden="true" />
                  Total
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-[2px] bg-warm-brown" aria-hidden="true" />
                  Approved
                </span>
              </div>
            </div>

            {monthlyBookings.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyBookings} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D8C5AF" opacity={0.45} vertical={false} />
                    <XAxis dataKey="period" stroke="#29231F" fontSize={11} tickLine={false} />
                    <YAxis allowDecimals={false} stroke="#29231F" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D8C5AF',
                        borderRadius: '2px',
                        fontSize: '12px',
                        color: '#29231F',
                      }}
                    />
                    <Bar dataKey="total" name="Total" fill="#593D2B" radius={[2, 2, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="approved" name="Approved" fill="#A67C52" radius={[2, 2, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-12 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <BarChart3 className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-xl text-dark-brown">Awaiting Booking History</h3>
                <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-charcoal/65">
                  Monthly booking charts will populate automatically once clients schedule consultations.
                </p>
                <Link
                  to="/admin/bookings"
                  className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown hover:text-warm-brown"
                >
                  <span>Open Consultation Queue</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          {/* Monthly Enquiries */}
          <div className="flex flex-col border border-sand-beige/85 bg-pure-white p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-sand-beige/50 pb-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                  Lead Conversion
                </p>
                <h2 className="mt-1 font-serif text-2xl text-dark-brown">Monthly Enquiries</h2>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-charcoal/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-[2px] bg-dark-brown" aria-hidden="true" />
                  Total Enquiries
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-[2px] bg-warm-brown" aria-hidden="true" />
                  Converted
                </span>
              </div>
            </div>

            {monthlyEnquiries.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyEnquiries} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D8C5AF" opacity={0.45} vertical={false} />
                    <XAxis dataKey="period" stroke="#29231F" fontSize={11} tickLine={false} />
                    <YAxis allowDecimals={false} stroke="#29231F" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D8C5AF',
                        borderRadius: '2px',
                        fontSize: '12px',
                        color: '#29231F',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="total"
                      name="Total Enquiries"
                      stroke="#593D2B"
                      strokeWidth={2}
                      dot={{ fill: '#593D2B', r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="converted"
                      name="Converted"
                      stroke="#A67C52"
                      strokeWidth={2}
                      dot={{ fill: '#A67C52', r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-12 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <TrendingUp className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-xl text-dark-brown">Awaiting Enquiry Activity</h3>
                <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-charcoal/65">
                  Enquiry trends and conversion ratios will chart here as project inquiries arrive.
                </p>
                <Link
                  to="/admin/enquiries"
                  className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown hover:text-warm-brown"
                >
                  <span>Open Enquiries Desk</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Studio Activity Desk */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3" aria-label="Recent Studio Activity">
          {/* Recent Bookings */}
          <div className="flex flex-col border border-sand-beige/85 bg-pure-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-sand-beige/50 pb-3.5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-warm-brown">
                  Consultations
                </p>
                <h2 className="mt-0.5 font-serif text-xl text-dark-brown">Recent Bookings</h2>
              </div>
              <Link
                to="/admin/bookings"
                className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-dark-brown hover:text-warm-brown"
              >
                <span>View All</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
            {activity?.recentBookings?.length ? (
              <ul className="divide-y divide-sand-beige/45 text-sm">
                {activity.recentBookings.map((b) => (
                  <li key={b._id} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-dark-brown">{b.fullName}</span>
                      <span className={STATUS_STYLE_DEFAULT}>{b.status}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-charcoal/65">
                      {b.referenceNumber} &bull; {b.serviceName}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-1 flex-col justify-between rounded-sm bg-ivory-white/50 p-4 text-xs text-charcoal/65">
                <p>No consultation requests recorded yet.</p>
                <Link
                  to="/admin/bookings"
                  className="mt-3 inline-flex items-center gap-1 font-medium uppercase tracking-[0.14em] text-dark-brown hover:text-warm-brown"
                >
                  <span>Go to Bookings</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          {/* Recent Enquiries */}
          <div className="flex flex-col border border-sand-beige/85 bg-pure-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-sand-beige/50 pb-3.5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-warm-brown">
                  Inbox
                </p>
                <h2 className="mt-0.5 font-serif text-xl text-dark-brown">Recent Enquiries</h2>
              </div>
              <Link
                to="/admin/enquiries"
                className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-dark-brown hover:text-warm-brown"
              >
                <span>View All</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
            {activity?.recentEnquiries?.length ? (
              <ul className="divide-y divide-sand-beige/45 text-sm">
                {activity.recentEnquiries.map((e) => (
                  <li key={e._id} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-dark-brown">{e.fullName}</span>
                      <span className={STATUS_STYLE_DEFAULT}>{e.status}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-charcoal/65">
                      {e.referenceNumber} &bull; {e.subject}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-1 flex-col justify-between rounded-sm bg-ivory-white/50 p-4 text-xs text-charcoal/65">
                <p>No client enquiries submitted yet.</p>
                <Link
                  to="/admin/enquiries"
                  className="mt-3 inline-flex items-center gap-1 font-medium uppercase tracking-[0.14em] text-dark-brown hover:text-warm-brown"
                >
                  <span>Go to Enquiries</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          {/* Recent Projects */}
          <div className="flex flex-col border border-sand-beige/85 bg-pure-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-sand-beige/50 pb-3.5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-warm-brown">
                  Portfolio
                </p>
                <h2 className="mt-0.5 font-serif text-xl text-dark-brown">Recent Projects</h2>
              </div>
              <Link
                to="/admin/projects"
                className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-dark-brown hover:text-warm-brown"
              >
                <span>Manage</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
            {activity?.recentProjects?.length ? (
              <ul className="divide-y divide-sand-beige/45 text-sm">
                {activity.recentProjects.map((p) => (
                  <li key={p._id} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-dark-brown">{p.title}</span>
                      <span className={STATUS_STYLE_DEFAULT}>{p.publicationStatus}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-charcoal/65">
                      {p.category} &bull; Updated {formatDate(p.updatedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-1 flex-col justify-between rounded-sm bg-ivory-white/50 p-4 text-xs text-charcoal/65">
                <p>No published or draft projects added to the portfolio yet.</p>
                <Link
                  to="/admin/projects"
                  className="mt-3 inline-flex items-center gap-1 font-medium uppercase tracking-[0.14em] text-dark-brown hover:text-warm-brown"
                >
                  <span>Add First Project</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};
