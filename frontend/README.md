# Architecture & Interior Design Studio — Frontend

A modern, luxury editorial frontend built with **React 18**, **Vite**, **Tailwind CSS**, **Framer Motion**, **React Hook Form**, **Recharts**, and **Axios**, integrated directly with the Express + MongoDB backend API (`/api/v1`).

---

## 1. Brand Color System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Dark Brown | `#593D2B` | Headings, primary buttons, active accents |
| Warm Brown | `#A67C52` | Button hover states, subtle editorial labels |
| Ivory White | `#F5F0E8` | Main canvas background |
| Pure White | `#FFFFFF` | Secondary section backgrounds & cards |
| Sand Beige | `#D8C5AF` | Borders, dividers, secondary badges |
| Charcoal | `#29231F` | Body typography, footer, admin sidebar |

---

## 2. Folder Structure

```text
frontend/
├── src/
│   ├── api/                 # Centralized Axios instance + typed endpoint wrappers
│   ├── components/
│   │   ├── admin/           # AdminLayout & Cloudinary MediaUploaderField
│   │   ├── common/          # Buttons, Modals, Gallery/Lightbox, VideoPlayer, BeforeAfter, SEOHead
│   │   ├── footer/          # Dynamic studio footer
│   │   ├── layout/          # PublicLayout
│   │   ├── navbar/          # Sticky responsive Navbar
│   │   ├── projects/        # ProjectCard
│   │   └── services/        # ServiceCard
│   ├── context/             # AuthContext (JWT refresh) & SettingsContext
│   ├── hooks/               # useDebounce
│   ├── pages/
│   │   ├── admin/           # Login, Dashboard, Projects, Services, Bookings, Enquiries, Clients, Testimonials, Blogs, Media, Settings
│   │   └── public/          # Home, About, Portfolio, ProjectDetails, Services, ServiceDetails, Booking, Contact, Blogs, BlogDetails, NotFound
│   ├── routes/              # ProtectedRoute
│   ├── styles/              # Tailwind & CSS custom properties
│   ├── utils/               # tokenStorage, formatters, mediaFallbacks
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 3. Setup & Running

### Install Dependencies

```bash
cd frontend
npm install
```

### Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

> Never put secret keys (JWT secrets, Cloudinary API secrets, DB credentials) into `VITE_*` variables.

### Development Server

```bash
npm run dev
```

Runs on `http://localhost:5173`. Ensure the backend API is running on `http://localhost:5000`.

### Production Build

```bash
npm run build
npm run preview
```
