import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';

import { AuthProvider } from './context/AuthContext';
import { UserAuthProvider } from './context/UserAuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { LoadingSpinner } from './components/common/FeedbackStates';
import { ToastNotification } from './components/common/FormField';

// Public Pages (Route-based code splitting)
const Home = lazy(() => import('./pages/public/Home').then((m) => ({ default: m.Home })));
const About = lazy(() => import('./pages/public/About').then((m) => ({ default: m.About })));
const Portfolio = lazy(() =>
  import('./pages/public/Portfolio').then((m) => ({ default: m.Portfolio }))
);
const ProjectDetails = lazy(() =>
  import('./pages/public/ProjectDetails').then((m) => ({ default: m.ProjectDetails }))
);
const Services = lazy(() =>
  import('./pages/public/Services').then((m) => ({ default: m.Services }))
);
const ServiceDetails = lazy(() =>
  import('./pages/public/ServiceDetails').then((m) => ({ default: m.ServiceDetails }))
);
const Booking = lazy(() => import('./pages/public/Booking').then((m) => ({ default: m.Booking })));
const Contact = lazy(() => import('./pages/public/Contact').then((m) => ({ default: m.Contact })));
const Blogs = lazy(() => import('./pages/public/Blogs').then((m) => ({ default: m.Blogs })));
const BlogDetails = lazy(() =>
  import('./pages/public/BlogDetails').then((m) => ({ default: m.BlogDetails }))
);
const ClientPerspectives = lazy(() =>
  import('./pages/public/ClientPerspectives').then((m) => ({ default: m.ClientPerspectives }))
);
const UserAuth = lazy(() =>
  import('./pages/public/UserAuth').then((m) => ({ default: m.UserAuth }))
);
const UserAccount = lazy(() =>
  import('./pages/public/UserAccount').then((m) => ({ default: m.UserAccount }))
);
const NotFound = lazy(() =>
  import('./pages/public/NotFound').then((m) => ({ default: m.NotFound }))
);

// Admin Pages
const AdminLogin = lazy(() =>
  import('./pages/admin/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const Dashboard = lazy(() =>
  import('./pages/admin/Dashboard').then((m) => ({ default: m.Dashboard }))
);
const ProjectsManagement = lazy(() =>
  import('./pages/admin/ProjectsManagement').then((m) => ({ default: m.ProjectsManagement }))
);
const ServicesManagement = lazy(() =>
  import('./pages/admin/ServicesManagement').then((m) => ({ default: m.ServicesManagement }))
);
const BookingsManagement = lazy(() =>
  import('./pages/admin/BookingsManagement').then((m) => ({ default: m.BookingsManagement }))
);
const EnquiriesManagement = lazy(() =>
  import('./pages/admin/EnquiriesManagement').then((m) => ({ default: m.EnquiriesManagement }))
);
const ClientsManagement = lazy(() =>
  import('./pages/admin/ClientsManagement').then((m) => ({ default: m.ClientsManagement }))
);
const TestimonialsManagement = lazy(() =>
  import('./pages/admin/TestimonialsManagement').then((m) => ({
    default: m.TestimonialsManagement,
  }))
);
const BlogsManagement = lazy(() =>
  import('./pages/admin/BlogsManagement').then((m) => ({ default: m.BlogsManagement }))
);
const MediaManagement = lazy(() =>
  import('./pages/admin/MediaManagement').then((m) => ({ default: m.MediaManagement }))
);
const WebsiteSettings = lazy(() =>
  import('./pages/admin/WebsiteSettings').then((m) => ({ default: m.WebsiteSettings }))
);

export const App = () => {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <SettingsProvider>
          <UserAuthProvider>
            <AuthProvider>
              <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <ToastNotification />
                <Suspense fallback={<LoadingSpinner fullScreen label="Loading page..." />}>
                  <Routes>
                    {/* Public Website */}
                    <Route element={<PublicLayout />}>
                      <Route path="/" element={<Home />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/portfolio" element={<Portfolio />} />
                      <Route path="/projects/:slug" element={<ProjectDetails />} />
                      <Route path="/services" element={<Services />} />
                      <Route path="/services/:slug" element={<ServiceDetails />} />
                      <Route path="/booking" element={<Booking />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/journal" element={<Blogs />} />
                      <Route path="/journal/:slug" element={<BlogDetails />} />
                      <Route path="/blogs" element={<Blogs />} />
                      <Route path="/blogs/:slug" element={<BlogDetails />} />
                      <Route path="/testimonials" element={<ClientPerspectives />} />
                      <Route path="/client-perspectives" element={<ClientPerspectives />} />
                      <Route path="/login" element={<UserAuth initialMode="login" />} />
                      <Route path="/register" element={<UserAuth initialMode="register" />} />
                      <Route path="/account" element={<UserAccount />} />
                    </Route>

                    {/* Admin Auth */}
                    <Route path="/admin/login" element={<AdminLogin />} />

                    {/* Protected Admin Dashboard */}
                    <Route element={<ProtectedRoute />}>
                      <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="projects" element={<ProjectsManagement />} />
                        <Route path="services" element={<ServicesManagement />} />
                        <Route path="bookings" element={<BookingsManagement />} />
                        <Route path="enquiries" element={<EnquiriesManagement />} />
                        <Route path="clients" element={<ClientsManagement />} />
                        <Route path="testimonials" element={<TestimonialsManagement />} />
                        <Route path="blogs" element={<BlogsManagement />} />
                        <Route path="media" element={<MediaManagement />} />
                        <Route path="settings" element={<WebsiteSettings />} />
                      </Route>
                    </Route>

                    {/* 404 */}
                    <Route element={<PublicLayout />}>
                      <Route path="*" element={<NotFound />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </AuthProvider>
          </UserAuthProvider>
        </SettingsProvider>
      </MotionConfig>
    </HelmetProvider>
  );
};

export default App;
