# 🏛️ SAMYAK — Architecture & Interior Design

<p align="center">
  <img src="docs/assets/samyak-banner.png" alt="SAMYAK Architecture Banner" width="100%" />
</p>

<h3 align="center">Designing Spaces, Defining Lifestyles.</h3>

<p align="center">
  A modern architecture and interior design platform showcasing thoughtfully designed spaces, creative concepts, and architectural excellence.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
</p>

---

## 📖 Introduction

**SAMYAK** is an architecture and interior design website created to present architectural projects through a refined digital experience.

The platform focuses on combining elegant aesthetics, modern design principles, and intuitive navigation to help visitors explore architectural work, discover services, and connect with the design team.

From residential spaces to commercial environments, SAMYAK aims to communicate the vision behind every project through a clean, sophisticated, and visually engaging interface.

### ✨ Our Vision

To create a digital space where architecture meets creativity, functionality, and timeless design.

---

## 🚀 Key Features

> Features listed below should reflect the functionality currently implemented in the project.

### 1. 🏠 Modern Homepage
- Premium landing page experience.
- Architecture-focused hero section.
- Elegant typography and visual presentation.
- Dedicated sections for projects and services.
- Clear navigation and calls to action.

### 2. 🏗️ Projects & Portfolio
- Showcase architectural and interior design projects.
- Organized project presentation.
- Dedicated project detail pages, where implemented.
- Project imagery and descriptions.

### 3. 🎨 Services Showcase
- Present architecture and interior design services.
- Dedicated service descriptions.
- Structured service presentation.

### 4. 💬 Client Perspectives
- Dedicated section for client feedback and testimonials.
- Builds trust through customer experiences.

### 5. 📰 Journal
- Architecture and design-related content.
- Editorial-style content presentation.
- Individual article pages, where implemented.

### 6. 📩 Contact & Consultation
- Contact information and enquiry experience.
- Consultation-related calls to action.
- Booking or enquiry functionality, where implemented.

### 7. 🔐 Administration
- Administrative functionality for managing website content, if enabled.
- Protected access and role-based permissions, if implemented.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive layouts |
| Node.js | Backend runtime |
| Express.js | Backend API framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |

---

## 🏗️ System Architecture

The intended application architecture follows a client-server model:

```text
                 ┌──────────────────────┐
                 │       VISITOR        │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │    React Frontend    │
                 │      + Vite          │
                 └──────────┬───────────┘
                            │
                       HTTP Requests
                            │
                            ▼
                 ┌──────────────────────┐
                 │   Node.js + Express  │
                 │      Backend API     │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │    MongoDB Atlas     │
                 │       Database       │
                 └──────────────────────┘
```

---

## 📂 Project Structure

The following is a reference structure. Update it to match the actual repository folders and files.

```text
Samyak_Architect/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   └── package.json
│
├── docs/
│   └── assets/
│       └── samyak-banner.png
│
└── README.md
```

---

## ⚙️ Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account (if using the database)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/PriyanshurajPrasad/Samyak_Architect.git
```

### 2. Navigate to the Project

```bash
cd Samyak_Architect
```

### 3. Install Dependencies

Install frontend and backend dependencies from their respective directories:

```bash
cd frontend
npm install
```

```bash
cd ../backend
npm install
```

### 4. Configure Environment Variables

Create the required `.env` files according to the variables referenced in the actual application code.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Only include variables that your backend actually uses.

**Important:** Never commit `.env` files, database credentials, API keys, or secret tokens to GitHub.

### 5. Run the Backend

```bash
cd backend
npm run dev
```

Use the backend start command defined in your `package.json` if it differs.

### 6. Run the Frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

The Vite development server will display the local URL in your terminal.

---

## 🖼️ Application Screenshots

Add genuine screenshots of the implemented application here.

| Section | Preview |
|---|---|
| Homepage | Add homepage screenshot |
| Projects | Add projects page screenshot |
| Services | Add services page screenshot |
| Journal | Add journal screenshot |
| Contact | Add contact page screenshot |

Suggested screenshot directory:

```text
docs/
└── screenshots/
    ├── homepage.png
    ├── projects.png
    ├── services.png
    ├── journal.png
    └── contact.png
```

---

## 💡 Advantages & Benefits

- **Premium Brand Presentation:** Creates a professional digital identity for an architecture business.
- **Better Project Visibility:** Presents architectural work in a structured and visually appealing way.
- **Improved User Experience:** Makes it easier for visitors to explore services and projects.
- **Business Enquiries:** Provides a digital channel for potential clients to connect.
- **Scalable Architecture:** Uses a modern frontend and backend technology stack.
- **Maintainability:** Separates frontend, backend, and database responsibilities.

---

## 🎯 Project Highlights

- Modern architecture-focused web experience.
- Premium visual design and structured content presentation.
- Responsive design approach.
- Full-stack development using JavaScript technologies.
- Designed around an architecture and interior design business.

---

## 🔮 Future Enhancements

Potential improvements for future development:

- Advanced project filtering and search.
- Dynamic project management dashboard.
- Online consultation scheduling.
- Enhanced media gallery with project videos.
- Client enquiry management.
- SEO improvements and performance optimization.
- Analytics and reporting dashboard.

---

## 👨‍💻 Developer

**Priyanshuraj Prasad**

B.Tech – Information Technology  
Parul University

- **GitHub:** https://github.com/PriyanshurajPrasad
- **LinkedIn:** https://www.linkedin.com/in/priyanshuraj-prasad-2098342b7/
- **Portfolio:** https://priyanshurajprasad.github.io/Priyanshuraj_Portfolio/

---

## 📌 Repository

**Project Name:** SAMYAK – Architecture & Interior Design

**GitHub Repository:**  
https://github.com/PriyanshurajPrasad/Samyak_Architect

---

<p align="center">
  <b>Designed with creativity. Built with purpose.</b>
</p>

<p align="center">
  © SAMYAK — Architecture & Interior Design
</p>
