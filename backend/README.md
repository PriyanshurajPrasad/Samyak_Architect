# Architecture & Interior Design Platform — Backend API

A production-ready, modular, and secure RESTful backend built with **Node.js (ES Modules)**, **Express.js**, **MongoDB / Mongoose**, **Cloudinary**, and **Nodemailer** for a premium Architecture & Interior Design Company.

---

## 1. Project Overview

This backend powers both a public-facing React + Vite website and a protected Admin Dashboard for managing:

- **Admin Authentication & RBAC**: JWT access & refresh token rotation, HTTP-only cookies, `bcryptjs` password hashing, and rate-limited login.
- **Project Portfolio**: Residential, Commercial, Interior, and Exterior projects with unique SEO slugs, draft/published states, featured flags, gallery images, videos, and before/after comparison media.
- **Services Management**: Architectural Planning, Interior Designing, 2D Floor Plans, 3D Elevation Design, Landscape Architecture, Renovation & Remodeling, Construction Consultation, and dynamic custom services.
- **Consultation Booking System**: Public booking submissions with future date/time validation, unique reference numbers, confirmed-slot conflict prevention, approval/rejection/rescheduling workflows, booking history, and email notifications.
- **Contact & Enquiry Management**: Public enquiry intake, unique reference numbers, status workflow (`New`, `Contacted`, `In Progress`, `Converted`, `Closed`), internal notes, response logs, and future-compatible team assignment.
- **Client CRM**: Automatic deduplication across enquiries and bookings using normalized email and phone numbers.
- **Testimonials & Blog**: Moderated customer testimonials (publicly visible only after approval) and SEO-ready blog posts with draft/published workflows.
- **Media Management (Cloudinary)**: In-memory upload validation (MIME types & size limits), folder separation (`projects`, `services`, `blogs`, `testimonials`, `bookings`, `settings`, `other`), and automatic cleanup of replaced or orphaned Cloudinary assets.
- **Dashboard Analytics**: Real-time counts, 12-month booking/enquiry trend aggregations, category breakdowns, and recent activity.
- **Website Settings**: Dynamic studio branding, WhatsApp number, office address, Google Maps coordinates/URL, business hours, and SEO defaults with strict separation of public vs. admin-only fields.

---

## 2. Technology Stack

- **Runtime**: Node.js (JavaScript ES Modules)
- **Framework**: Express.js v4
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` + `cookie-parser`
- **Validation & Security**: `express-validator`, `helmet`, `cors`, `express-rate-limit`, custom MongoDB/XSS payload sanitization
- **Media Storage**: Cloudinary (`cloudinary`) + `multer` v2 (memory storage)
- **Email**: `nodemailer` with responsive HTML templates
- **Logging**: `morgan`
- **Testing**: `vitest`, `supertest`, `mongodb-memory-server`

---

## 3. Folder Structure

```text
backend/
├── scripts/
│   └── createAdmin.js          # Secure admin initialization script
├── src/
│   ├── config/
│   │   ├── cloudinary.js       # Cloudinary SDK configuration
│   │   ├── cors.js             # Strict origin whitelist CORS config
│   │   ├── db.js               # MongoDB connection & graceful disconnect
│   │   ├── email.js            # Nodemailer SMTP transporter factory
│   │   └── env.js              # Environment validation & typed config
│   ├── controllers/            # Request/response handlers for all modules
│   ├── middleware/             # Auth, RBAC, Multer, rate limits, sanitization, errors
│   ├── models/                 # Mongoose schemas & indexes
│   ├── routes/                 # Versioned /api/v1 route definitions
│   ├── services/               # Business logic (bookings, enquiries, clients, media, email)
│   ├── templates/              # Responsive HTML transactional email templates
│   ├── utils/                  # ApiError, ApiResponse, asyncHandler, slug, ref, pagination
│   ├── validators/             # express-validator chains
│   ├── app.js                  # Express app configuration
│   └── server.js               # Server bootstrap & graceful shutdown
├── tests/                      # Automated Vitest + Supertest API test suite
├── .env.example
├── .gitignore
├── package.json
├── vitest.config.js
└── README.md
```

---

## 4. Installation & Setup

### Prerequisites

- Node.js `>= 18.x` (tested on Node `v22.18.0`)
- MongoDB instance (local `mongod` or MongoDB Atlas)
- Cloudinary account (for image & video uploads)
- SMTP credentials (for transactional emails)

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required and optional environment variables:

| Variable | Description |
| :--- | :--- |
| `PORT` | HTTP server port (default: `5000`) |
| `NODE_ENV` | `development`, `production`, or `test` |
| `MONGODB_URI` | MongoDB connection string |
| `CLIENT_URL` | Primary frontend URL (e.g. `http://localhost:5173`) |
| `ALLOWED_ORIGINS` | Comma-separated CORS allowed origins |
| `JWT_ACCESS_SECRET` | Strong secret (32+ chars in production) for access tokens |
| `JWT_REFRESH_SECRET` | Distinct strong secret for refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | Access token TTL (e.g. `15m`) |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL (e.g. `7d`) |
| `COOKIE_SECURE` | `true` in HTTPS production environments |
| `COOKIE_SAME_SITE` | `lax` (same-site dev) or `none` (cross-site HTTPS) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CLOUDINARY_BASE_FOLDER` | Root Cloudinary folder (default: `architecture-studio`) |
| `MAX_IMAGE_SIZE_MB` | Max image upload size in MB (default: `10`) |
| `MAX_VIDEO_SIZE_MB` | Max video upload size in MB (default: `100`) |
| `EMAIL_HOST` | SMTP host (e.g. `smtp.gmail.com` or Resend/Brevo SMTP) |
| `EMAIL_PORT` | SMTP port (`587` or `465`) |
| `EMAIL_SECURE` | `true` for port `465`, `false` for STARTTLS |
| `EMAIL_USER` | SMTP username |
| `EMAIL_PASS` | SMTP password / app password |
| `EMAIL_FROM` | Sender header (`Studio <noreply@domain.com>`) |
| `ADMIN_NOTIFICATION_EMAIL` | Destination email for admin alerts |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used by `scripts/createAdmin.js` |

### Step 3: Initialize the First Administrator

There is intentionally **no public admin registration endpoint**. Create the initial administrator securely via CLI:

```bash
npm run seed:admin
```

You can provide `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` via `.env` or enter them interactively when prompted.

### Step 4: Run the Backend

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

Health check: `GET http://localhost:5000/api/v1/health`

---

## 5. Authentication Flow

1. **Login** (`POST /api/v1/auth/login`): Validates credentials against `bcryptjs` hash, sets HTTP-only `accessToken` and `refreshToken` cookies, and returns tokens in JSON for bearer-based SPAs.
2. **Protected Requests**: Send `Authorization: Bearer <accessToken>` or rely on cookies (`withCredentials: true`).
3. **Refresh Rotation** (`POST /api/v1/auth/refresh`): Validates refresh token against its stored SHA-256 hash in MongoDB, revokes the used token, and issues a fresh access/refresh pair.
4. **Logout** (`POST /api/v1/auth/logout`): Revokes the active refresh token in MongoDB and clears auth cookies.

---

## 6. API Endpoints (`/api/v1`)

### Auth
- `POST /api/v1/auth/login` — Admin login (rate-limited)
- `POST /api/v1/auth/refresh` — Rotate refresh & access tokens
- `POST /api/v1/auth/logout` — Revoke refresh token & clear cookies
- `GET /api/v1/auth/me` — Get current authenticated admin *(Protected)*

### Projects
- `GET /api/v1/projects` — List projects (`category`, `projectStatus`, `featured`, `completionYear`, `search`, `page`, `limit`, `sort`)
- `GET /api/v1/projects/featured` — List published featured projects
- `GET /api/v1/projects/:slug` — Get project by unique slug
- `POST /api/v1/projects` — Create project *(Protected)*
- `PUT /api/v1/projects/:id` — Update project & clean up replaced media *(Protected)*
- `DELETE /api/v1/projects/:id` — Delete project & associated Cloudinary assets *(Protected)*

### Services
- `GET /api/v1/services` — List active services (admins may filter inactive)
- `GET /api/v1/services/:slug` — Get service by unique slug
- `POST /api/v1/services` — Create service *(Protected)*
- `PUT /api/v1/services/:id` — Update service *(Protected)*
- `DELETE /api/v1/services/:id` — Delete service *(Protected)*

### Bookings
- `POST /api/v1/bookings` — Submit consultation request (JSON or `multipart/form-data` with `attachments`)
- `GET /api/v1/bookings` — List & filter bookings *(Protected)*
- `GET /api/v1/bookings/:id` — Get booking details *(Protected)*
- `PATCH /api/v1/bookings/:id/status` — Approve, reject, complete, or cancel booking *(Protected)*
- `PATCH /api/v1/bookings/:id/reschedule` — Reschedule booking date/time *(Protected)*

### Enquiries
- `POST /api/v1/enquiries` — Submit public project enquiry
- `GET /api/v1/enquiries` — List & search enquiries *(Protected)*
- `GET /api/v1/enquiries/:id` — Get enquiry details *(Protected)*
- `PATCH /api/v1/enquiries/:id/status` — Update status, assign team member, or log response *(Protected)*
- `POST /api/v1/enquiries/:id/notes` — Add internal admin note *(Protected)*

### Clients *(All Protected)*
- `GET /api/v1/clients` — Search & filter clients
- `GET /api/v1/clients/:id` — Get client with booking & enquiry history
- `PATCH /api/v1/clients/:id` — Update client info/status or append note
- `DELETE /api/v1/clients/:id` — Delete client record

### Testimonials
- `GET /api/v1/testimonials` — List approved testimonials (admins see all statuses)
- `POST /api/v1/testimonials` — Submit testimonial (public submissions are forced to `pending`)
- `PUT /api/v1/testimonials/:id` — Approve, reject, feature, or edit testimonial *(Protected)*
- `DELETE /api/v1/testimonials/:id` — Delete testimonial *(Protected)*

### Blogs
- `GET /api/v1/blogs` — List published blogs (`category`, `tag`, `search`, pagination)
- `GET /api/v1/blogs/:slug` — Get blog post by slug
- `POST /api/v1/blogs` — Create blog post *(Protected)*
- `PUT /api/v1/blogs/:id` — Update blog post *(Protected)*
- `DELETE /api/v1/blogs/:id` — Delete blog post *(Protected)*

### Media Uploads *(All Protected)*
- `POST /api/v1/uploads/image` — Upload single image (`image` field + `folder`)
- `POST /api/v1/uploads/video` — Upload single video (`video` field + `folder`)
- `POST /api/v1/uploads/multiple-images` — Upload up to 15 images (`images` field + `folder`)
- `DELETE /api/v1/uploads/:publicId` — Delete asset from Cloudinary (supports URL-encoded or slash paths)

### Dashboard *(All Protected)*
- `GET /api/v1/dashboard/overview` — Real-time counts across all modules
- `GET /api/v1/dashboard/analytics` — Monthly booking/enquiry trends & category aggregations
- `GET /api/v1/dashboard/recent-activity` — Latest bookings, enquiries, and project updates

### Website Settings
- `GET /api/v1/settings/public` — Safe public configuration (branding, contact, WhatsApp, Maps, hours, SEO)
- `GET /api/v1/settings/admin` — Full settings document *(Protected)*
- `PUT /api/v1/settings` — Update settings *(Protected)*

---

## 7. Sample API Requests & Responses

### Standard Success Response
```json
{
  "success": true,
  "message": "Projects fetched successfully",
  "data": [],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 12,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

### Standard Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "preferredDate",
      "message": "Preferred date must be a valid date (YYYY-MM-DD)"
    }
  ]
}
```

---

## 8. Running Tests

Tests run against an isolated in-memory MongoDB database via `mongodb-memory-server` and never touch production data:

```bash
npm test
```

---

## 9. Deployment Checklist

1. Set `NODE_ENV=production`.
2. Provide strong 32+ character secrets for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
3. Configure `ALLOWED_ORIGINS` with your production React/Vite domain(s).
4. Set `COOKIE_SECURE=true` (and `COOKIE_SAME_SITE=none` if frontend and backend are on different domains over HTTPS).
5. Connect MongoDB Atlas via `MONGODB_URI`, configure Cloudinary credentials, and configure SMTP credentials.
6. Run `npm run seed:admin` once against the production database.
7. Start with `npm start` behind a reverse proxy (Nginx / Render / Railway / AWS ECS) with `trust proxy` enabled.
