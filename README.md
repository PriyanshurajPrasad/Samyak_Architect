# 🏛️ SAMYAK | Architecture & Interior Design Platform

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:29231F,50:593D2B,100:A67C52&height=220&section=header&text=SAMYAK&fontSize=60&fontColor=F5F0E8&animation=fadeIn&fontAlignY=38&desc=Designing%20Spaces,%20Defining%20Lifestyles&descAlignY=60&descSize=18" width="100%" alt="SAMYAK Banner"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white" alt="Express.js"/>
  <img src="https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/Architecture-Interior%20Design-A67C52" alt="Architecture"/>
</p>

<p align="center">
  A modern architecture and interior design platform built to showcase creative spaces, architectural projects, premium interiors, and professional design services.
</p>

---

## 📌 Overview

**SAMYAK** is a modern architecture and interior design platform designed to bring creativity, aesthetics, and functionality together through a premium digital experience.

The platform provides visitors with an organized way to explore architectural projects, discover interior design services, understand the brand's creative philosophy, and connect with design professionals.

With an elegant visual identity, responsive layouts, and modern web technologies, SAMYAK aims to establish a sophisticated digital presence for an architecture and interior design brand.

**Project Tagline:** Designing Spaces, Defining Lifestyles.

## ✨ Key Features

- **Modern Landing Page:** Premium homepage with an attractive hero section and brand introduction.
- **About Section:** Presents the brand's philosophy, vision, values, and approach to design.
- **Projects & Portfolio:** Showcases architectural and interior design projects.
- **Project Categories:** Organizes projects into relevant design categories.
- **Project Details:** Provides dedicated project information and presentation pages, where implemented.
- **Services Section:** Highlights architecture and interior design services.
- **Client Perspectives:** Dedicated area for presenting client feedback and experiences.
- **Journal Section:** Shares architecture, interior design, and creative insights.
- **Contact Section:** Helps visitors connect with the design team.
- **Consultation Call-to-Action:** Encourages potential clients to initiate a design consultation.
- **Responsive Interface:** Designed to provide a consistent experience across desktop, tablet, and mobile devices.
- **Premium Design System:** Uses an elegant combination of brown, beige, ivory, and charcoal tones.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Development | Git, GitHub, npm |

## 🎨 Design System

SAMYAK follows a premium, minimal, and elegant visual identity inspired by modern architecture and interior design.

| Color | Hex Code | Purpose |
|---|---|---|
| Dark Brown | `#593D2B` | Primary brand color |
| Warm Brown | `#A67C52` | Accent color |
| Ivory White | `#F5F0E8` | Background |
| Sand Beige | `#D8C5AF` | Supporting color |
| Charcoal | `#29231F` | Text and contrast |

**Design Principles:**
- Minimal and sophisticated layouts.
- Premium architectural aesthetics.
- Consistent typography and spacing.
- Clean navigation and visual hierarchy.
- Responsive and user-friendly interface.

## 🏗️ Application Architecture

The application follows a frontend-backend architecture.

```text
                  SAMYAK PLATFORM
                         |
             +-----------+-----------+
             |                       |
         FRONTEND                 BACKEND
             |                       |
          React.js                Node.js
             |                       |
           Vite                  Express.js
             |                       |
        Tailwind CSS             REST APIs
             |                       |
             +-----------+-----------+
                         |
                      MongoDB
                         |
                   Data Storage
```

## 📂 Project Structure

The following is a reference structure. Update it according to the actual repository files and folders.

```text
SAMYAK/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/PriyanshurajPrasad/Samyak_Architect.git
```

### 2. Navigate to the Project Directory

```bash
cd Samyak_Architect
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Install Backend Dependencies

Open another terminal and navigate to the backend directory:

```bash
cd backend
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the backend directory and configure the environment variables required by your application.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

**Note:** Keep all actual credentials private. Do not upload your `.env` file to GitHub.

### 6. Run the Backend

```bash
npm run dev
```

### 7. Run the Frontend

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

**Note:** Make sure the commands and environment variables match the scripts and configuration in your actual project.

## 💡 How to Use

1. Open the SAMYAK website in your browser.
2. Explore the homepage and brand introduction.
3. Navigate through the About section.
4. Browse architectural and interior design projects.
5. Explore available design services.
6. Read client perspectives and journal content.
7. Visit the Contact section to connect with the team.

## 🎨 User Interface Highlights

- Elegant brown and ivory color palette.
- Modern typography and premium visual presentation.
- Clean navigation structure.
- Architectural imagery and project-focused layouts.
- Consistent design elements across sections.
- Responsive page layouts.
- User-friendly calls to action.

## 🧩 Core Application Components

**Frontend (React.js)**

- Handles the user interface and page rendering.
- Organizes reusable components.
- Provides navigation between website sections.
- Manages responsive layouts and user interactions.

**Styling (Tailwind CSS)**

- Provides utility-based styling.
- Maintains consistent design patterns.
- Supports responsive layouts and visual customization.

**Backend (Node.js & Express.js)**

- Provides the server-side application foundation.
- Handles API requests where implemented.
- Connects the frontend with backend functionality.

**Database (MongoDB)**

- Provides document-based data storage.
- Supports application data management where database integration is implemented.

## 🚀 Advantages & Benefits

### Advantages

- Premium digital brand identity.
- Organized architectural portfolio presentation.
- Structured service and project discovery.
- Modern JavaScript-based technology stack.
- Responsive and user-friendly interface.
- Expandable application architecture.

### Benefits

- Helps visitors discover architectural projects.
- Creates a professional online presence.
- Makes design services easier to explore.
- Provides a digital communication channel for potential clients.
- Creates a foundation for future business expansion.

## 🔮 Future Enhancements

- Advanced project filtering and search.
- Dynamic project management.
- Admin dashboard and content management.
- Online consultation booking system.
- Client inquiry management.
- Dynamic journal publishing.
- Enhanced SEO and performance optimization.
- Additional interactive project galleries.

## 📄 License

This project is developed as a portfolio and learning project. Licensing and distribution terms can be specified according to the project's intended usage.

---

## 👨‍💻 Author

**Priyanshuraj Prasad**

B.Tech Information Technology | Full Stack Developer

- **GitHub:** [PriyanshurajPrasad](https://github.com/PriyanshurajPrasad)
- **LinkedIn:** [Connect on LinkedIn](https://www.linkedin.com/in/priyanshuraj-prasad-2098342b7/)
- **Portfolio:** [Visit My Portfolio](https://priyanshurajprasad.github.io/Priyanshuraj_Portfolio/)

- **Project Repository:** [SAMYAK – Architecture & Interior Design Platform](https://github.com/PriyanshurajPrasad/Samyak_Architect)

<p align="center">
  ⭐ If you find this project interesting, consider giving the repository a star!
</p>

<p align="center">
  <strong>SAMYAK</strong>
  <br/>
  <em>Designing Spaces, Defining Lifestyles.</em>
  <br/><br/>
  Made with ❤️ by Priyanshuraj Prasad
</p>
