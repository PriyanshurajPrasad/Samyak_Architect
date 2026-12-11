import { useEffect, useState, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Calendar, MessageSquare, LogOut, Save, User } from 'lucide-react';
import { useUserAuth } from '../../context/UserAuthContext';
import { usersApi } from '../../api/users.api';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton } from '../../components/common/Buttons';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { LoadingSpinner } from '../../components/common/FeedbackStates';
import { extractApiErrorMessage, formatDate } from '../../utils/formatters';

export const UserAccount = () => {
  const { user, isAuthenticated, isLoading, updateProfile, logout } = useUserAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const loadAccountActivity = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoadingRecords(true);
    try {
      const [bookRes, enqRes] = await Promise.all([
        usersApi.getMyBookings({ limit: 15 }),
        usersApi.getMyEnquiries({ limit: 15 }),
      ]);
      setBookings(bookRes.data || []);
      setEnquiries(enqRes.data || []);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to load your studio activity.'));
    } finally {
      setLoadingRecords(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadAccountActivity();
  }, [loadAccountActivity]);

  if (isLoading) return <LoadingSpinner fullScreen label="Loading your client portal..." />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      toast.success('Profile updated in MongoDB.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <>
      <SEOHead title="My Client Account" description="Manage your SAMYAK profile and track bookings and enquiries." />

      <section className="bg-ivory-white pb-20 pt-28 sm:pt-32 lg:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-sand-beige pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Client Portal
              </p>
              <h1 className="mt-1 font-serif text-3xl text-dark-brown sm:text-4xl">
                Welcome, {user.name}
              </h1>
              <p className="mt-1 text-sm text-charcoal/70">{user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/booking"
                className="rounded-sm bg-dark-brown px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-ivory-white transition hover:bg-warm-brown"
              >
                Book Consultation
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-dark-brown transition hover:border-warm-brown"
              >
                <LogOut className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Profile Settings */}
            <aside className="lg:col-span-4">
              <form
                onSubmit={handleSaveProfile}
                className="border border-sand-beige bg-pure-white p-6 shadow-subtle"
              >
                <div className="mb-5 flex items-center gap-2 border-b border-sand-beige/60 pb-3">
                  <User className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                  <h2 className="font-serif text-xl text-dark-brown">Profile Details</h2>
                </div>

                <div className="space-y-4">
                  <FormField label="Full Name" name="accountName" required>
                    <input
                      id="accountName"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputBaseClasses}
                    />
                  </FormField>

                  <FormField label="Email Address" name="accountEmail">
                    <input
                      id="accountEmail"
                      disabled
                      value={user.email}
                      className={`${inputBaseClasses} cursor-not-allowed bg-ivory-white/70 text-charcoal/65`}
                    />
                  </FormField>

                  <FormField label="Phone Number" name="accountPhone">
                    <input
                      id="accountPhone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={inputBaseClasses}
                    />
                  </FormField>

                  <PrimaryButton type="submit" loading={savingProfile} className="w-full justify-center">
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Profile</span>
                  </PrimaryButton>
                </div>
              </form>
            </aside>

            {/* Activity: Bookings & Enquiries */}
            <div className="space-y-8 lg:col-span-8">
              <div className="border border-sand-beige bg-pure-white p-6 shadow-subtle">
                <div className="mb-4 flex items-center justify-between border-b border-sand-beige/60 pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                    <h2 className="font-serif text-xl text-dark-brown">My Consultation Bookings</h2>
                  </div>
                  <Link
                    to="/booking"
                    className="text-xs font-medium uppercase tracking-[0.14em] text-warm-brown hover:text-dark-brown"
                  >
                    + New Booking
                  </Link>
                </div>

                {loadingRecords ? (
                  <p className="py-6 text-sm text-charcoal/65">Loading bookings...</p>
                ) : bookings.length === 0 ? (
                  <p className="py-6 text-sm text-charcoal/65">
                    You have not submitted any consultation bookings under this account yet.
                  </p>
                ) : (
                  <div className="divide-y divide-sand-beige/50">
                    {bookings.map((bk) => (
                      <div key={bk._id} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-medium text-dark-brown">
                            {bk.serviceName}{' '}
                            <span className="text-xs font-normal text-warm-brown">
                              ({bk.referenceNumber})
                            </span>
                          </p>
                          <p className="text-xs text-charcoal/70">
                            {formatDate(bk.preferredDate)} at {bk.preferredTime} &bull; {bk.meetingType}
                          </p>
                        </div>
                        <span className="inline-block self-start border border-sand-beige bg-ivory-white px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-dark-brown">
                          {bk.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-sand-beige bg-pure-white p-6 shadow-subtle">
                <div className="mb-4 flex items-center justify-between border-b border-sand-beige/60 pb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                    <h2 className="font-serif text-xl text-dark-brown">My Project Enquiries</h2>
                  </div>
                  <Link
                    to="/contact"
                    className="text-xs font-medium uppercase tracking-[0.14em] text-warm-brown hover:text-dark-brown"
                  >
                    + New Enquiry
                  </Link>
                </div>

                {loadingRecords ? (
                  <p className="py-6 text-sm text-charcoal/65">Loading enquiries...</p>
                ) : enquiries.length === 0 ? (
                  <p className="py-6 text-sm text-charcoal/65">
                    No project enquiries found under your account.
                  </p>
                ) : (
                  <div className="divide-y divide-sand-beige/50">
                    {enquiries.map((enq) => (
                      <div key={enq._id} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-medium text-dark-brown">
                            {enq.subject}{' '}
                            <span className="text-xs font-normal text-warm-brown">
                              ({enq.referenceNumber})
                            </span>
                          </p>
                          <p className="text-xs text-charcoal/70">
                            {enq.serviceCategory} &bull; {enq.projectLocation} &bull; Submitted{' '}
                            {formatDate(enq.createdAt)}
                          </p>
                        </div>
                        <span className="inline-block self-start border border-sand-beige bg-ivory-white px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-dark-brown">
                          {enq.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
