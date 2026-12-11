<p align="center">
  <img src="docs/assets/samyak-readme-cover.png" alt="SAMYAK luxury contemporary villa cover" width="100%" />
</p>

<h1 align="center">SAMYAK</h1>

<p align="center">
  <strong>Designing Spaces, Defining Lifestyles.</strong>
</p>

<p align="center">
  A premium architecture and interior design platform built with the MERN stack, featuring a public studio website, consultation booking workflow, client accounts, journal, testimonial moderation, media management, and a protected administrative dashboard.
</p>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18" /></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6" /></a>
  <a href="https://expressjs.com/"><img src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" alt="Express 4" /></a>
  <a href="https://www.mongodb.com/"><img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white" alt="MongoDB and Mongoose" /></a>
  <a href="https://github.com/PriyanshurajPrasad/Samyak_Architect"><img src="https://img.shields.io/badge/GitHub-Samyak_Architect-181717?logo=github" alt="GitHub repository" /></a>
</p>

---

## Table of Contents

- [Introduction](#introduction)
- [Website Functionalities](#website-functionalities)
- [Advantages](#advantages)
- [Benefits](#benefits)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Architecture](#database-architecture)
- [API Documentation](#api-documentation)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Screenshots & Website Preview](#screenshots--website-preview)
- [Future Enhancements](#future-enhancements)
- [Conclusion](#conclusion)
- [Repository Information](#repository-information)

---

## Introduction

**SAMYAK** is a full-stack architecture and interior design platform designed to present a design studio professionally while converting visitors into qualified enquiries and scheduled consultations.

The application combines:

- A responsive public website for showcasing architecture, interior, commercial, and exterior projects.
- Service discovery pages with process steps, features, benefits, duration, and starting-price information.
- A guided consultation booking flow with scheduling, meeting-type selection, project details, and file attachments.
- A structured enquiry system for general project briefs and service inquiries.
- Client registration, login, profile management, and access to the client's own bookings and enquiries.
- A journal/blog section with categories, search, reading-time estimates, related articles, sharing, and newsletter subscription.
- Client testimonial submissions with administrative approval before publication.
- A protected admin dashboard for managing projects, services, bookings, enquiries, clients, testimonials, blog posts, media, analytics, and website settings.

SAMYAK is intended for architecture studios, interior design firms, and creative agencies that need a polished digital presence and an operational workflow for lead capture, content publishing, and client communication.

> **Demo content note:** Public pages support clearly labeled demo fallbacks for projects, services, testimonials, and articles when CMS data is unavailable. These fallbacks are controlled by `VITE_ENABLE_DEMO_*` environment variables and are not the same as published CMS records.

---

## Website Functionalities

### A. Public Website

#### 1. Global Public Experience

- Responsive public layout with navigation, footer, SEO metadata, loading states, error states, and empty states.
- Centralized website settings fetched from the backend for company name, logo, contact details, WhatsApp number, office address, Google Maps URL, social links, business hours, footer content, and SEO defaults.
- API modules use Axios with credentialed requests; admin and client sessions have separate token storage and refresh handling.

#### 2. Home

- Hero and brand presentation aligned with the SAMYAK identity.
- Featured project, service, testimonial, and journal content sections populated from the CMS when available.
- Demo content fallbacks can be enabled for local previews or environments without seeded data.

#### 3. About

- Public about page describing the studio and design approach.
- SEO metadata managed through reusable `SEOHead` components.

#### 4. Portfolio

- Public `/portfolio` route displaying published projects.
- Category filtering for `Residential`, `Commercial`, `Interior`, and `Exterior`.
- Featured-project filtering, search, pagination, and loading/error/empty states.
- Project cards link to SEO-friendly project detail URLs.
- Labeled demo portfolio cards are used only when demo fallbacks are enabled and live data is unavailable.

#### 5. Project Details

- Dynamic route: `/projects/:slug`.
- Displays cover imagery, gallery images, videos, before/after comparisons, project specifications, location, area, completion year, architectural style, structural system, materials, floors, duration, sustainability features, and client sector.
- Related published projects are shown when available.
- Draft or unpublished projects are not returned to public visitors.

#### 6. Services

- Public `/services` route listing active services.
- Service ordering follows the CMS `displayOrder`.
- Cards present service summaries and lead users into service detail pages or the booking flow.

#### 7. Service Details

- Dynamic route: `/services/:slug`.
- Displays detailed descriptions, cover media, gallery media, promotional video, features, benefits, process steps, estimated duration, starting price, and SEO fields.
- Shows related published projects where applicable.

#### 8. Client Perspectives / Testimonials

- Public routes: `/testimonials` and `/client-perspectives`.
- Displays approved testimonials only.
- Supports filtering and a featured testimonial experience.
- Allows visitors to submit an experience through `ShareExperienceForm`.
- Public testimonial submissions are always stored as `pending`; they do not appear publicly until an admin approves them.
- Authenticated client submissions can be associated with the user account.

#### 9. Journal / Blog

- Public routes: `/journal`, `/journal/:slug`, `/blogs`, and `/blogs/:slug`.
- Journal listing supports category tabs, debounced search, pagination/load-more behavior, featured tags, and newsletter subscription.
- Article details display featured media, video embeds where provided, author information, category, tags, reading time, related articles, and share actions for WhatsApp, LinkedIn, Facebook, and copying the article link.
- Only published articles are visible to public visitors.

#### 10. Contact / Enquiry

- Public `/contact` page with an enquiry form.
- Validates name, email, phone, subject, service category, project details, budget, preferred start date, and preferred contact method.
- Supports `Email`, `Phone`, and `WhatsApp` contact preferences.
- Requires privacy consent before submission.
- Includes FAQ accordion and Google Maps embed when configured through website settings.
- Successful submissions create an enquiry record, a client record when applicable, notification data, and a unique reference number.
- When SMTP is configured, enquiry submission sends customer confirmation and admin notification emails where configured.

#### 11. Start a Conversation / Consultation Booking

- Public `/booking` page implements a four-step booking wizard:
  1. Personal details.
  2. Project scope.
  3. Scheduling and meeting type.
  4. Review and submit.
- Supports online and offline meeting types.
- Uses fixed consultation time slots and validates that selected dates/times are in the future.
- Supports up to five image or PDF attachments.
- Creates a booking with a unique reference number, selected service, preferred date/time, project details, budget range, attachments, and `Pending` status.
- When SMTP is configured, submission, approval, rejection, and reschedule events send templated customer emails; admin notifications are sent when an admin notification email is configured.
- Authenticated users can have bookings linked to their account; anonymous submissions remain public form submissions.

#### 12. User Registration and Login

- Client-facing `/login` and `/register` routes.
- Separate client authentication from admin authentication.
- Registration validates name, email, password, and optional phone.
- Login stores a secure client session through HTTP-only cookies and also returns access/refresh tokens for API clients.
- Session refresh and logout are supported.

#### 13. User Account

- Protected `/account` route.
- Allows users to update name and phone through the account UI; the profile API also accepts a `profileImage` object.
- Displays the user's own bookings and enquiries through paginated endpoints.
- User-owned records are matched by user ID or account email, covering submissions made before and after login.

#### 14. Newsletter Subscription

- `NewsletterSection` on the journal page lets visitors subscribe to “The Journal Dispatch.”
- Duplicate subscriptions are handled safely and existing unsubscribed records can be reactivated.
- Subscriber records store email, status, source, and subscription timestamp.

---

### B. Admin Dashboard

#### 1. Admin Authentication

- Admin login page: `/admin/login`.
- Admin credentials are managed through the `Admin` model and JWT access/refresh token flow.
- Admin routes are protected by authentication middleware, active-account checks, and role restrictions.
- Public user tokens cannot access admin endpoints.
- Login, refresh, logout, and `/auth/me` endpoints are available under `/api/v1/auth`; `/api/admin` provides an auth alias.

#### 2. Overview Dashboard

- Protected route: `/admin/dashboard`.
- Displays KPI cards for projects, services, consultations, enquiries, and clients, including published/featured, active, pending/approved, new/converted, and approved-testimonial context.
- Includes monthly booking and enquiry trend charts using Recharts.
- Shows recent bookings and recent enquiries with links into the relevant management modules.

#### 3. Project Management

- Protected route: `/admin/projects`.
- Full CRUD operations for projects.
- Supports title, slug, descriptions, category, location, area, completion year, project status, publication status, featured flag, media, specifications, and SEO fields.
- Media fields include cover image, gallery images, videos, before images, and after images through Cloudinary-backed upload fields.
- Supports draft/published workflow and featured-project selection.
- Replaced or deleted media is cleaned up through the Cloudinary integration.

#### 4. Service Management

- Protected route: `/admin/services`.
- Full CRUD operations for services.
- Supports name, slug, descriptions, cover/gallery/promo media, features, benefits, process steps, estimated duration, starting price, active state, display order, and SEO title/description.
- Active/inactive and ordering controls determine what appears on the public services experience.

#### 5. Booking Management

- Protected route: `/admin/bookings`.
- Lists bookings with status filters, search, pagination, reference numbers, client details, service, schedule, meeting type, project scope, and attachments.
- Supports status transitions for `Pending`, `Approved`, `Rejected`, `Completed`, and `Cancelled`.
- Supports rescheduling preferred date/time and recording admin notes or rejection reasons.
- Booking history is stored for auditability.

#### 6. Enquiry Management

- Protected route: `/admin/enquiries`.
- Lists enquiries with status tabs/filters, search, pagination, and summary counts.
- Opens an enquiry inspector showing client details, project brief, budget, preferred contact method, and target start date.
- Supports status updates across `New`, `Contacted`, `In Progress`, `Converted`, and `Closed`.
- Allows admins to log responses by channel (`Email`, `Phone`, `WhatsApp`, `In-Person`) and add private internal notes.
- Backend models also support assignment metadata for enquiry ownership.

#### 7. Client Management

- Protected route: `/admin/clients`.
- Displays CRM-style client records.
- Clients are automatically created or updated from public bookings and enquiries by normalized email/phone.
- Supports statuses: `lead`, `active`, `completed`, and `archived`.
- Admins can view client details, associated enquiries/bookings, update profile fields and status, and add internal notes.

#### 8. Testimonial Management

- Protected route: `/admin/testimonials`.
- Lists testimonials with approval status filters, featured state, rating, client details, related project, and moderation actions.
- Supports approve, reject, feature/unfeature, create, edit, and delete operations.
- Admin-created testimonials may be published immediately; public submissions remain pending until reviewed.
- Review metadata records the reviewing admin and review timestamp.

#### 9. Journal Management

- Protected route: `/admin/blogs`.
- Full CRUD operations for blog posts.
- Supports title, slug, short description, content, featured image, video, author, category, tags, SEO fields, publication status, and publish date.
- Publication states are `draft`, `published`, and `archived`.
- Reading time is calculated automatically from content word count.
- Featured-image/video cleanup is handled when records are updated or deleted.

#### 10. Media Management

- Protected route: `/admin/media`.
- Central Cloudinary-backed media library.
- Supports image and video uploads, multiple-image uploads, folder organization, search, resource-type/folder filtering, pagination, metadata editing, and deletion.
- Uploads validate MIME types, extensions, file signatures, and configured size limits before sending files to Cloudinary.

#### 11. Website Settings

- Protected route: `/admin/settings`.
- Manages company identity, logo, company description, contact email/phone, WhatsApp number, office address, Google Maps URL, office coordinates, social media URLs, business hours, footer content, and SEO defaults.
- Public settings endpoint returns only public-safe fields; internal admin notes are excluded from the public response.

#### 12. Security and Audit Logging

- Backend security controls include Helmet headers, strict CORS origin checks, request sanitization, cookie-aware CSRF checks, API rate limits, stricter auth/public-submit limiters, JWT verification, refresh-token hashing, file signature validation, and centralized error handling.
- Default rate limits are 300 API requests, 15 authentication attempts, and 20 public submissions per 15 minutes per IP.
- Authentication and administrative actions can be recorded in `AuditLog` records.
- Admin audit logs are exposed through a protected `/api/v1/audit-logs` endpoint.

---

## Advantages

- **Centralized content management:** Projects, services, journal posts, testimonials, settings, and media are managed from one admin interface instead of requiring code changes.
- **Clear separation of concerns:** The repository is organized into separate `frontend` and `backend` applications with controllers, services, validators, middleware, models, routes, and reusable UI components.
- **Modular MERN architecture:** React handles presentation and user interaction, Express exposes versioned REST APIs, and Mongoose models define persistent data structures.
- **Structured database design:** Dedicated collections/models represent admins, users, projects, services, bookings, enquiries, clients, testimonials, blog posts, media assets, newsletter subscribers, website settings, and audit logs.
- **Role-aware security:** Admin and client authentication are separated, admin routes enforce active-account and role checks, and public forms can optionally attach a verified user session.
- **Reusable frontend components:** Shared layouts, form controls, feedback states, SEO components, admin tables/modals, media upload fields, and API modules reduce duplication.
- **Responsive interface:** The frontend uses Tailwind CSS and responsive layouts for public pages and admin modules.
- **Operational lead workflow:** Bookings and enquiries generate references, notifications, client records, status history, responses, and internal notes.
- **Media pipeline:** Cloudinary integration supports persistent media storage, folders, metadata, image/video uploads, and cleanup when content changes.
- **Scalable foundation:** Route-based code splitting, versioned APIs, pagination, indexes, middleware layers, and service abstractions provide a maintainable base for future expansion.

---

## Benefits

### A. Benefits for Clients

- Browse a polished portfolio of residential, commercial, interior, and exterior work.
- Understand services through detailed descriptions, process steps, duration, and starting-price information.
- Book consultations through a guided flow instead of relying on unstructured email only.
- Submit project enquiries with budget, location, preferred contact method, and project context.
- Register for an account to review personal bookings and enquiries.
- Share project experiences and view approved client perspectives.
- Read architecture and design articles through the journal.
- Receive a unique reference number for submitted requests.

### B. Benefits for Business Owners

- Present the studio professionally with centralized branding, contact information, social links, and SEO defaults.
- Convert website interest into structured bookings and enquiries.
- Publish or unpublish projects, services, and journal content without deploying frontend changes.
- Feature selected projects and testimonials to guide visitor attention.
- Track consultation and enquiry volume through dashboard metrics and monthly trends.
- Maintain a searchable client CRM with statuses, notes, bookings, and enquiries.
- Moderate testimonials before they appear publicly.
- Manage media centrally with folders, search, metadata, and deletion controls.
- Keep website-wide contact, map, social, business-hour, footer, and SEO settings in one place.

### C. Benefits for Administrators

- Access a protected dashboard separate from public client accounts.
- Manage content through purpose-built admin pages rather than editing source files.
- Review booking statuses, reschedule consultations, and maintain booking history.
- Work through enquiry statuses, log client responses, and keep private internal notes.
- Moderate testimonials and control featured content.
- Upload and organize images/videos in Cloudinary-backed media folders.
- Monitor KPIs, monthly trends, and recent activity from the dashboard.
- Review security-relevant events through audit logging.

---

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React 18 | Component-based user interface for public pages, client account, and admin dashboard. |
| Vite 6 | Fast frontend development server and optimized production build. |
| JavaScript / ES Modules | Application logic across frontend and backend. |
| React Router DOM | Client-side routing for public, client, and protected admin pages. |
| Tailwind CSS | Utility-first responsive styling and design-system consistency. |
| Axios | HTTP client with credentialed requests, interceptors, and session refresh handling. |
| React Hook Form + Yup | Form state management and schema validation. |
| Framer Motion | Page and interaction animations with reduced-motion support. |
| Recharts | Admin dashboard bar and line charts. |
| Swiper | Carousel/slider functionality where used by public components. |
| React Helmet Async | Page-level SEO metadata management. |
| Sonner | Toast notifications for user feedback. |
| Lucide React | Icon library for navigation, actions, and dashboard metrics. |
| Node.js | Backend runtime. |
| Express 4 | REST API server, middleware pipeline, routing, and error handling. |
| MongoDB Atlas | Managed cloud database for persistent application data. |
| Mongoose 8 | Schema modeling, validation, indexes, relationships, and MongoDB operations. |
| JWT | Access and refresh token authentication for admin and client sessions. |
| bcryptjs | Password hashing for admin and user accounts. |
| Cookie Parser | HTTP-only cookie handling for browser sessions. |
| Helmet | Security headers including CSP, frame protection, referrer policy, and HSTS in production. |
| CORS | Strict origin whitelist for cross-origin frontend/API communication. |
| express-rate-limit | General, authentication, and public-submission rate limiting. |
| express-validator | Request validation for auth, booking, enquiry, project, service, testimonial, blog, client, settings, and user endpoints. |
| Multer | Multipart memory uploads with MIME, extension, size, and binary-signature checks. |
| Cloudinary | Persistent media storage and delivery for images and videos. |
| Nodemailer | Transactional email integration when SMTP credentials are configured. |
| Morgan | HTTP request logging outside the test environment. |
| Vitest + Supertest + MongoDB Memory Server | Backend API and integration testing. |
| Git and GitHub | Version control and repository hosting. |

---

## System Architecture

SAMYAK follows a decoupled MERN architecture:

```mermaid
flowchart LR
    Visitor["Public Visitor / Client"] --> FE["React + Vite Frontend"]
    Admin["Studio Administrator"] --> FE

    FE -->|"HTTPS · JSON / multipart/form-data"| API["Express REST API · /api/v1"]

    API --> Security["Middleware Layer"]
    Security --> Controllers["Route Controllers"]
    Controllers --> Services["Business Services"]
    Services --> DB[("MongoDB Atlas")]
    Services --> Cloudinary["Cloudinary Media CDN"]
    Services --> Email["SMTP Email Service"]

    DB --> Collections["Mongoose Collections"]
    Collections --> Models["Admin · User · Project · Service · Booking · Enquiry · Client · Testimonial · Blog · MediaAsset · NewsletterSubscriber · WebsiteSettings · AuditLog"]
```

### Request flow

1. The React/Vite frontend renders public, client, or admin experiences.
2. Axios calls the Express API under `/api/v1`.
3. Middleware applies Helmet headers, CORS checks, request sanitization, CSRF checks, rate limits, authentication, and validation.
4. Controllers delegate business behavior to services where needed.
5. Mongoose models persist and query MongoDB Atlas.
6. Cloudinary stores media assets; Nodemailer sends transactional notifications when configured.
7. Standardized API responses return `success`, `message`, `data`, and optional `pagination`.

### Authentication model

- Admin and client accounts are stored in separate collections.
- Admin routes use admin access tokens and require an active `admin` or `super_admin` role.
- Client routes use client access tokens and are limited to `req.user` profile data.
- Browser sessions use separate HTTP-only cookies:
  - Admin: `accessToken`, `refreshToken`
  - Client: `userAccessToken`, `userRefreshToken`
- Public booking, enquiry, and testimonial forms can optionally attach a valid client session so submissions are linked to the account.

---

## Database Architecture

MongoDB stores application data through Mongoose schemas. The implementation uses references for relationships and embedded arrays for history, notes, responses, media metadata, and settings structures.

| Model / Collection | Purpose | Important Fields | Relationships / Operations |
| --- | --- | --- | --- |
| `Admin` | Studio administrator accounts. | `name`, `email`, `passwordHash`, `role`, `status`, `isActive`, `isVerified`, `refreshTokens`, `lastLoginAt` | Referenced by `createdBy`/`updatedBy` on projects and services, `changedBy` on booking history, `addedBy`/`respondedBy` on enquiry records, `reviewedBy` on testimonials, `uploadedBy` on media, `author.admin` on blogs, and `updatedBy` on settings. |
| `User` | Public client accounts. | `name`, `email`, `passwordHash`, `phone`, `profileImage`, `role`, `isActive`, `isVerified`, `refreshTokens`, `lastLoginAt` | Linked from bookings, enquiries, and testimonials when authenticated submissions are made. Used by `/users/me/*` endpoints. |
| `Project` | Architecture/interior portfolio records. | `title`, `slug`, `category`, `location`, `areaSqFt`, `completionYear`, `projectStatus`, `publicationStatus`, `isFeatured`, `coverImage`, `galleryImages`, `videos`, `beforeImages`, `afterImages`, `specifications`, `seo` | Public list/details show only `publicationStatus: 'published'`; admin endpoints can filter all statuses. Uses indexes for publication/category/featured sorting and text search. |
| `Service` | Studio service catalog. | `name`, `slug`, `shortDescription`, `detailedDescription`, `coverImage`, `galleryImages`, `promotionalVideo`, `features`, `benefits`, `processSteps`, `estimatedDuration`, `startingPrice`, `isActive`, `displayOrder`, `seoTitle`, `seoDescription` | Public routes show only active services; booking submissions may reference a service through `selectedService`. |
| `Booking` | Consultation booking requests. | `referenceNumber`, contact fields, `selectedService`, `serviceName`, `preferredDate`, `preferredTime`, `scheduledSlotKey`, `meetingType`, `projectType`, `projectDescription`, `budgetRange`, `attachments`, `status`, `client`, `user`, `adminNotes`, `rejectionReason`, `history` | References `Service`, `Client`, `User`, and `Admin`; supports status/reschedule workflows and slot-conflict checks. |
| `Enquiry` | General project/service inquiries. | `referenceNumber`, contact fields, `subject`, `serviceCategory`, `projectType`, `projectLocation`, `projectDescription`, `budgetRange`, `preferredStartDate`, `preferredContactMethod`, `status`, `client`, `user`, `assignedTo`, `internalNotes`, `responses` | References `Client`, `User`, and `Admin`; supports lead statuses, response logging, internal notes, and assignment metadata. |
| `Client` | CRM profile for prospective/current clients. | `fullName`, `email`, `phone`, `normalizedPhone`, `address`, `company`, `status`, `enquiries`, `bookings`, `notes`, `registeredAt` | Automatically upserted from booking/enquiry submissions; links back to related enquiry and booking records. |
| `Testimonial` | Client reviews and project experiences. | `clientName`, `clientDesignation`, `clientLocation`, `projectCategory`, `content`, `rating`, `clientImage`, `relatedProject`, `approvalStatus`, `isFeatured`, `reviewedBy`, `reviewedAt` | Public routes show approved testimonials only; references `User`, `Project`, and reviewing `Admin`. |
| `Blog` | Journal articles. | `title`, `slug`, `shortDescription`, `content`, `featuredImage`, `video`, `author`, `category`, `tags`, `seo`, `publicationStatus`, `publishedAt`, `readingTimeMinutes` | Public routes show published posts only; author can reference an `Admin`. |
| `MediaAsset` | Cloudinary media metadata. | `publicId`, `url`, `fileName`, `altText`, `mimeType`, `resourceType`, `folder`, `format`, `bytes`, `width`, `height`, `duration`, `uploadedBy` | Used by the media library and referenced through media item objects embedded in projects, services, blogs, testimonials, users, and settings. |
| `NewsletterSubscriber` | Journal newsletter subscribers. | `email`, `status`, `source`, `subscribedAt` | Unique email records support subscribe/reactivation and admin listing. |
| `WebsiteSettings` | Singleton website configuration. | `singletonKey`, company identity, logo, contact details, WhatsApp, office address, coordinates, Google Maps URL, social URLs, business hours, footer content, SEO defaults, `internalAdminNotes`, `updatedBy` | Public endpoint returns `toPublicJSON()` and excludes internal admin notes. |
| `AuditLog` | Security and administrative event trail. | `actorType`, `actorId`, `actorIdentifier`, `action`, `resourceType`, `resourceId`, `outcome`, `statusCode`, `ipAddress`, `userAgent`, `details` | Written by auth, user, booking, enquiry, project, settings, and security services; readable through protected admin endpoint. |

### Notable indexing and integrity patterns

- Unique indexes/constraints are used for admin email, user email, project slug, service slug, blog slug, booking reference number, client email, media `publicId`, newsletter email, and website settings `singletonKey`.
- Status and publication fields are indexed for common admin/public filtering.
- Text indexes support project, service, blog, client, enquiry, and testimonial search use cases.
- Password hashes and refresh-token hashes are excluded from normal safe JSON output.
- Booking slot conflicts are checked through `scheduledSlotKey` for approved bookings.
- Media cleanup removes replaced Cloudinary assets when parent records change.
- Embedded `mediaItem` objects store Cloudinary `url`, `publicId`, `resourceType`, `alt`, `caption`, dimensions, duration, bytes, and format for reuse across content models.

---

## API Documentation

The backend exposes a versioned REST API under `/api/v1`. A root `/health` endpoint is also available.

### Response conventions

Successful responses use this envelope:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {},
  "pagination": null
}
```

Paginated endpoints return pagination metadata and commonly support `page`, `limit`, sorting, and module-specific filters such as `search`, `category`, `status`, `publicationStatus`, `approvalStatus`, `featured`, `folder`, and `resourceType`.

### Authentication legend

| Label | Meaning |
| --- | --- |
| Public | No authentication required. |
| Optional user | Works anonymously, but links the request to a client account when a valid user token is supplied. |
| Admin | Requires an active admin JWT and `admin`/`super_admin` privileges where role checks are applied. |
| User | Requires an active client JWT. |

### Health

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/health` | Root health check with database status. | Public |
| `GET` | `/api/v1/health` | Versioned API health check. | Public |

### Admin Authentication

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Admin login with rate limiting. | Public |
| `POST` | `/api/v1/auth/refresh` | Refresh admin session. | Public |
| `POST` | `/api/v1/auth/logout` | Revoke admin refresh token and clear cookies. | Public |
| `GET` | `/api/v1/auth/me` | Fetch authenticated admin profile. | Admin |
| `POST` | `/api/admin/login` | Admin login alias. | Public |
| `POST` | `/api/admin/refresh` | Admin refresh alias. | Public |
| `POST` | `/api/admin/logout` | Admin logout alias. | Public |
| `GET` | `/api/admin/me` | Admin profile alias. | Admin |

### Client Users

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/v1/users/register` | Register a client account. | Public |
| `POST` | `/api/v1/users/login` | Client login. | Public |
| `POST` | `/api/v1/users/refresh` | Refresh client session. | Public |
| `POST` | `/api/v1/users/logout` | Client logout and refresh-token revocation. | Public |
| `GET` | `/api/v1/users/me` | Fetch authenticated client profile. | User |
| `PATCH` | `/api/v1/users/me` | Update supported profile fields. | User |
| `GET` | `/api/v1/users/me/bookings` | List the client's bookings. | User |
| `GET` | `/api/v1/users/me/enquiries` | List the client's enquiries. | User |

### Projects

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/projects` | List projects with pagination and filters. Public visitors receive published records; admins can inspect all statuses. | Public / Admin |
| `GET` | `/api/v1/projects/featured` | List featured published projects. | Public |
| `GET` | `/api/v1/projects/:slug` | Fetch a project by slug. Public visitors can access published projects only. | Public / Admin |
| `POST` | `/api/v1/projects` | Create a project. | Admin |
| `PUT` | `/api/v1/projects/:id` | Update a project and clean replaced media. | Admin |
| `DELETE` | `/api/v1/projects/:id` | Delete a project and associated Cloudinary media. | Admin |

### Services

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/services` | List services with pagination/search. Public visitors receive active services only. | Public / Admin |
| `GET` | `/api/v1/services/:slug` | Fetch a service by slug. | Public / Admin |
| `POST` | `/api/v1/services` | Create a service. | Admin |
| `PUT` | `/api/v1/services/:id` | Update a service and clean replaced media. | Admin |
| `DELETE` | `/api/v1/services/:id` | Delete a service and associated Cloudinary media. | Admin |

### Bookings

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/v1/bookings` | Submit a consultation booking with optional attachments. | Optional user |
| `GET` | `/api/v1/bookings` | List bookings with filters/pagination. | Admin |
| `GET` | `/api/v1/bookings/:id` | Fetch booking details. | Admin |
| `PATCH` | `/api/v1/bookings/:id/status` | Update booking status, notes, or rejection reason. | Admin |
| `PATCH` | `/api/v1/bookings/:id/reschedule` | Reschedule preferred date/time. | Admin |

### Enquiries

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/v1/enquiries` | Submit a project/service enquiry. | Optional user |
| `GET` | `/api/v1/enquiries` | List enquiries with status/search/pagination. | Admin |
| `GET` | `/api/v1/enquiries/:id` | Fetch enquiry details. | Admin |
| `PATCH` | `/api/v1/enquiries/:id/status` | Update status, assignment, or logged response. | Admin |
| `POST` | `/api/v1/enquiries/:id/notes` | Add an internal enquiry note. | Admin |

### Clients

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/clients` | List/search/filter client records. | Admin |
| `GET` | `/api/v1/clients/:id` | Fetch client details with related bookings, enquiries, and notes. | Admin |
| `PATCH` | `/api/v1/clients/:id` | Update client profile/status and optionally append a note through the `note` field. | Admin |
| `DELETE` | `/api/v1/clients/:id` | Delete a client record. | Admin |

### Testimonials

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/testimonials` | List testimonials. Public visitors receive approved records; admins can filter all statuses. | Public / Admin |
| `POST` | `/api/v1/testimonials` | Submit or create a testimonial. Public submissions become pending; admins may control approval/featured state. | Optional user / Admin |
| `PUT` | `/api/v1/testimonials/:id` | Update testimonial content or moderation state. | Admin |
| `DELETE` | `/api/v1/testimonials/:id` | Delete a testimonial and associated media. | Admin |

### Journal / Blogs

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/blogs` | List blog posts. Public visitors receive published posts; admins can filter all publication states. | Public / Admin |
| `GET` | `/api/v1/blogs/:slug` | Fetch a blog post by slug. | Public / Admin |
| `POST` | `/api/v1/blogs` | Create a blog post. | Admin |
| `PUT` | `/api/v1/blogs/:id` | Update a blog post. | Admin |
| `DELETE` | `/api/v1/blogs/:id` | Delete a blog post and associated media. | Admin |

### Media Uploads

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/uploads` | List media assets with folder/type/search filters. | Admin |
| `PATCH` | `/api/v1/uploads/:id` | Update media metadata such as file name and alt text. | Admin |
| `POST` | `/api/v1/uploads/image` | Upload one image to Cloudinary. Field name: `image`. | Admin |
| `POST` | `/api/v1/uploads/video` | Upload one video to Cloudinary. Field name: `video`. | Admin |
| `POST` | `/api/v1/uploads/multiple-images` | Upload up to 15 images. Field name: `images`. | Admin |
| `DELETE` | `/api/v1/uploads/:publicId(*)` | Delete a Cloudinary asset and metadata record. | Admin |

### Newsletter

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/api/v1/newsletter/subscribe` | Subscribe or reactivate an email address. | Public |
| `GET` | `/api/v1/newsletter` | List newsletter subscribers by status/page. | Admin |

### Dashboard

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/dashboard/overview` | Fetch admin KPI overview. | Admin |
| `GET` | `/api/v1/dashboard/analytics` | Fetch monthly booking/enquiry analytics. | Admin |
| `GET` | `/api/v1/dashboard/recent-activity` | Fetch recent bookings and enquiries. | Admin |

### Website Settings

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/settings/public` | Fetch public-safe website settings. | Public |
| `GET` | `/api/v1/settings/admin` | Fetch full website settings for administration. | Admin |
| `PUT` | `/api/v1/settings` | Update website settings and clean replaced logo media. | Admin |

### Audit Logs

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/v1/audit-logs` | List security/admin audit events with filters and pagination. | Admin |

---

## Installation and Setup

### Prerequisites

- Node.js LTS.
- npm.
- MongoDB Atlas cluster or a local MongoDB instance.
- Optional: Cloudinary account for media uploads.
- Optional: SMTP credentials for transactional email.

### 1. Clone the repository

```bash
git clone https://github.com/PriyanshurajPrasad/Samyak_Architect.git
cd Samyak_Architect
```

### 2. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Edit `backend/.env` with your MongoDB Atlas URI, JWT secrets, CORS origins, and optional Cloudinary/SMTP/admin values.

### 3. Initialize the administrator

The server can bootstrap an admin from `ADMIN_*` environment variables on startup. You can also run the dedicated script:

```bash
npm run seed:admin
```

If `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are not set, the script prompts for them interactively. The script is idempotent and does not overwrite an existing administrator password.

### 4. Start the backend

```bash
npm run dev
```

The API defaults to `http://localhost:5000`; versioned endpoints are available under `http://localhost:5000/api/v1`.

### 5. Configure and start the frontend

```bash
cd ../frontend
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env`.

The Vite development server runs on `http://localhost:5173`.

### 6. Verify the setup

- Open `http://localhost:5173` for the public website.
- Open `http://localhost:5173/admin/login` for the admin dashboard.
- Open `http://localhost:5000/health` to verify backend health.
- Open `http://localhost:5000/api/v1/health` to verify the versioned API health endpoint.

### Useful commands

| Location | Command | Purpose |
| --- | --- | --- |
| `backend/` | `npm run dev` | Start Express with Nodemon. |
| `backend/` | `npm start` | Start Express in normal Node mode. |
| `backend/` | `npm run seed:admin` | Create or verify the initial administrator. |
| `backend/` | `npm test` | Run Vitest backend tests. |
| `backend/` | `npm run test:watch` | Run Vitest in watch mode. |
| `frontend/` | `npm run dev` | Start the Vite development server. |
| `frontend/` | `npm run build` | Create the production frontend build. |
| `frontend/` | `npm run preview` | Preview the production build locally. |

---

## Environment Variables

Never commit real secrets. Use `.env.example` files as templates and keep actual values in `.env` files excluded from version control.

### Backend: `backend/.env`

| Variable | Required | Purpose | Safe example |
| --- | --- | --- | --- |
| `PORT` | No | API port. Defaults to `5000`. | `5000` |
| `NODE_ENV` | Yes for production | Runtime environment. | `development` |
| `MONGODB_URI` | Yes | MongoDB connection string, preferably MongoDB Atlas. | `mongodb://127.0.0.1:27017/architecture_studio` |
| `CLIENT_URL` | Recommended | Primary frontend origin for CORS/cookies. | `http://localhost:5173` |
| `ALLOWED_ORIGINS` | Recommended | Comma-separated allowed frontend origins. | `http://localhost:5173` |
| `JWT_SECRET` | Recommended fallback | Shared JWT fallback secret. | `replace_with_a_strong_random_secret` |
| `JWT_ACCESS_SECRET` | Yes unless `JWT_SECRET` is set | Access-token signing secret; production requires at least 32 characters. | `replace_with_a_strong_random_secret` |
| `JWT_REFRESH_SECRET` | Yes unless `JWT_SECRET` is set | Refresh-token signing secret; production requires at least 32 characters. | `replace_with_a_different_strong_random_secret` |
| `JWT_ACCESS_EXPIRES_IN` | No | Access-token lifetime. | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | No | Refresh-token lifetime. | `7d` |
| `COOKIE_SECURE` | No | Forces secure cookies when `true`; production defaults toward secure behavior. | `false` |
| `COOKIE_SAME_SITE` | No | Cookie SameSite policy. | `lax` |
| `CLOUDINARY_CLOUD_NAME` | For media uploads | Cloudinary cloud name. | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | For media uploads | Cloudinary API key. | `your_api_key` |
| `CLOUDINARY_API_SECRET` | For media uploads | Cloudinary API secret. | `your_api_secret` |
| `CLOUDINARY_BASE_FOLDER` | No | Base folder for uploaded media. | `architecture-studio` |
| `MAX_IMAGE_SIZE_MB` | No | Maximum image upload size. | `10` |
| `MAX_VIDEO_SIZE_MB` | No | Maximum video upload size. | `100` |
| `EMAIL_HOST` | For email | SMTP host. | `smtp.example.com` |
| `EMAIL_PORT` | For email | SMTP port. | `587` |
| `EMAIL_SECURE` | For email | Whether SMTP uses TLS directly. | `false` |
| `EMAIL_USER` | For email | SMTP username. | `your_smtp_username` |
| `EMAIL_PASS` | For email | SMTP password. | `your_smtp_password` |
| `EMAIL_FROM` | For email | Sender identity. | `Studio <noreply@example.com>` |
| `ADMIN_NOTIFICATION_EMAIL` | Optional | Recipient for admin notifications where configured. | `admin@example.com` |
| `ADMIN_NAME` | For bootstrap | Initial admin display name. | `SAMYAK Administrator` |
| `ADMIN_EMAIL` | For bootstrap | Initial admin email. | `admin@example.com` |
| `ADMIN_PASSWORD` | For bootstrap | Initial admin password, minimum 8 characters. | `replace_with_strong_password` |
| `ADMIN_ROLE` | No | Initial admin role; allowed bootstrap roles are `admin` and `super_admin`. | `admin` |
| `DISABLE_RATE_LIMIT` | Test only | Set to `true` only for controlled test environments. | `false` |

### Frontend: `frontend/.env`

| Variable | Required | Purpose | Safe example |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | Yes | Backend API base URL including `/api/v1`. | `http://localhost:5000/api/v1` |
| `VITE_ENABLE_DEMO_PROJECTS` | No | Enables labeled demo project fallback unless set to `false`. | `true` |
| `VITE_ENABLE_DEMO_SERVICES` | No | Enables labeled demo service fallback unless set to `false`. | `true` |
| `VITE_ENABLE_DEMO_TESTIMONIALS` | No | Enables labeled demo testimonial fallback unless set to `false`. | `true` |
| `VITE_ENABLE_DEMO_ARTICLES` | No | Supported by the demo article module; enabled unless set to `false`. Not currently listed in `frontend/.env.example`. | `true` |

### Example `backend/.env`

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/architecture_studio
CLIENT_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173
JWT_SECRET=replace_with_a_strong_random_secret
JWT_ACCESS_SECRET=replace_with_a_strong_random_access_secret
JWT_REFRESH_SECRET=replace_with_a_strong_random_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_BASE_FOLDER=architecture-studio
MAX_IMAGE_SIZE_MB=10
MAX_VIDEO_SIZE_MB=100
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_smtp_username
EMAIL_PASS=your_smtp_password
EMAIL_FROM=Studio <noreply@example.com>
ADMIN_NOTIFICATION_EMAIL=admin@example.com
ADMIN_NAME=SAMYAK Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_strong_initial_admin_password
ADMIN_ROLE=admin
```

### Example `frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_ENABLE_DEMO_PROJECTS=true
VITE_ENABLE_DEMO_SERVICES=true
VITE_ENABLE_DEMO_TESTIMONIALS=true
VITE_ENABLE_DEMO_ARTICLES=true
```

---

## Deployment

The intended production architecture is:

- **Frontend:** React/Vite static application hosted on Vercel.
- **Backend:** Node.js/Express API hosted on Render.
- **Database:** MongoDB Atlas.
- **Media:** Cloudinary.
- **Email:** SMTP provider through Nodemailer.

### MongoDB Atlas

1. Create or select a MongoDB Atlas cluster.
2. Create a database user and allow access from the backend host/IP as required.
3. Copy the connection string into `MONGODB_URI`.
4. Use a dedicated database name, for example `architecture_studio`.
5. Keep credentials out of source control and rotate them if exposed.

### Render backend

1. Create a new Web Service from the repository.
2. Set root directory to `backend`.
3. Use build/start commands appropriate for the service:
   - Build: `npm install`
   - Start: `npm start`
4. Add all required backend environment variables in Render.
5. Set `NODE_ENV=production`.
6. Configure `CLIENT_URL` and `ALLOWED_ORIGINS` to the deployed frontend origin(s).
7. Use production JWT secrets with sufficient entropy.
8. Configure Cloudinary and SMTP variables for media and email features.
9. Optionally set `ADMIN_*` variables so the initial admin bootstrap can run safely on first deployment.

### Vercel frontend

1. Create a new Vercel project from the repository.
2. Set root directory to `frontend`.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Add frontend environment variables:
   - `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api/v1`
   - Demo flags set to `false` for a production CMS-driven experience unless demo content is intentionally desired.
7. Deploy and verify that the frontend can reach the Render API.

### CORS and cookies

- `ALLOWED_ORIGINS`/`CLIENT_URL` must include the exact deployed frontend origin, including `https://` and no trailing slash.
- In production, cookie behavior should use secure cookies and a cross-site-compatible `SameSite` policy when frontend and backend are on different domains.
- The backend uses credentialed CORS, so the frontend origin must be explicitly allowed.

### Persistent media

- Uploads are sent to Cloudinary rather than stored on the Render filesystem.
- Keep `CLOUDINARY_*` variables configured in production.
- The `MediaAsset` collection stores Cloudinary metadata and supports cleanup when media is replaced or deleted.

### Production checklist

- Replace all placeholder secrets.
- Confirm MongoDB Atlas network access and database user permissions.
- Confirm Render health at `/health` or `/api/v1/health`.
- Confirm Vercel environment variables are production values.
- Disable demo content flags for production if live CMS data should be authoritative.
- Test admin login, public booking/enquiry submission, media upload, newsletter subscription, and email notifications.
- Review CSP, CORS, cookie, and rate-limit settings for the deployed domains.

---

## Screenshots & Website Preview

No application screenshots are currently bundled in the repository. The sections below are placeholders for future captures. Add images under `docs/assets/screenshots/` and replace the text boxes with Markdown image tags.

| Page / Module | Suggested capture | Suggested path |
| --- | --- | --- |
| Home page | Hero, featured projects, services, testimonials, and journal sections. | `docs/assets/screenshots/home.png` |
| Projects page | Portfolio filters, project grid, and pagination. | `docs/assets/screenshots/projects.png` |
| Project details | Gallery, before/after comparison, specifications, and related projects. | `docs/assets/screenshots/project-details.png` |
| Services page | Service catalog and service detail content. | `docs/assets/screenshots/services.png` |
| Contact page | Enquiry form, FAQ, and map area. | `docs/assets/screenshots/contact.png` |
| Booking flow | Consultation wizard steps and scheduling interface. | `docs/assets/screenshots/booking.png` |
| Client account | Profile, bookings, and enquiries. | `docs/assets/screenshots/client-account.png` |
| Admin dashboard | KPI cards, charts, and recent activity. | `docs/assets/screenshots/admin-dashboard.png` |
| Admin project management | Project list, editor, media fields, and publish controls. | `docs/assets/screenshots/admin-projects.png` |
| Admin media library | Cloudinary media grid, folders, search, and upload controls. | `docs/assets/screenshots/admin-media.png` |

Example replacement format:

```markdown
![SAMYAK home page](docs/assets/screenshots/home.png)
```

---

## Future Enhancements

The following are realistic future improvements, not claims about currently implemented functionality:

- Add a dedicated admin newsletter-management UI for subscriber export and campaign status workflows.
- Add a dedicated admin audit-log viewer UI backed by the existing protected endpoint.
- Expand client profile management with avatar upload and notification preferences.
- Add email verification and password-reset flows for client accounts.
- Add payment/deposit integration if consultation fees are introduced.
- Add project case-study timelines, team attribution, and downloadable documents.
- Add CMS-level SEO preview and structured-data generation for projects, services, and articles.
- Add automated frontend tests and end-to-end coverage for booking, enquiry, auth, and admin flows.
- Add accessibility audits and performance budgets for public pages.
- Add multi-language support if the studio serves international clients.
- Add a staging deployment checklist and CI pipeline for linting, tests, and production builds.

---

## Conclusion

SAMYAK brings together a premium public architecture portfolio, structured lead-generation workflows, client accounts, editorial content, testimonial moderation, media management, and a protected admin dashboard in one maintainable MERN application.

Its architecture separates public discovery from operational administration while preserving a cohesive brand experience. Verified backend models, validators, middleware, services, and routes support the implemented features documented above, and the frontend uses route-based loading, reusable components, responsive layouts, and centralized API access to deliver a professional studio platform.

**Designing Spaces, Defining Lifestyles.**

---

## Repository Information

- **GitHub repository:** [PriyanshurajPrasad/Samyak_Architect](https://github.com/PriyanshurajPrasad/Samyak_Architect)
- **Frontend:** [`frontend/`](frontend/)
- **Backend:** [`backend/`](backend/)
- **Backend documentation:** [`backend/README.md`](backend/README.md)
- **Frontend documentation:** [`frontend/README.md`](frontend/README.md)
- **Cover asset:** [`docs/assets/samyak-readme-cover.png`](docs/assets/samyak-readme-cover.png)
