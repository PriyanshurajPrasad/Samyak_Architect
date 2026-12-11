# 🏛️ SAMYAK | Architecture & Interior Design Platform

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:29231F,50:593D2B,100:A67C52&height=240&section=header&text=SAMYAK&fontSize=65&fontColor=F5F0E8&animation=fadeIn&fontAlignY=38&desc=Designing%20Spaces,%20Defining%20Lifestyles&descAlignY=60&descSize=18" width="100%" alt="SAMYAK Architecture Banner"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js"/>
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/Architecture-Modern%20Design-A67C52?style=for-the-badge" alt="Architecture"/>
</p>

<p align="center">
  A premium architecture and interior design platform built to showcase creative spaces, architectural projects, and design excellence through a refined digital experience.
</p>

---

## 📌 Overview

**SAMYAK** is a modern architecture and interior design website designed to bring creativity, aesthetics, and functionality together in one digital platform.

The platform provides visitors with an elegant experience to explore architectural projects, discover design services, understand the brand's vision, and connect with the design team.

With a sophisticated visual identity, carefully structured content, and a modern full-stack architecture, SAMYAK aims to create a premium digital presence for an architecture and interior design business.

The project focuses on delivering an experience where every section communicates creativity, professionalism, and attention to detail.

### ✨ Our Philosophy

**Designing Spaces, Defining Lifestyles.**

We believe that great architecture is not just about creating buildings; it is about designing meaningful spaces that inspire the way people live and experience their surroundings.

---

## ✨ Key Features

- **Premium Homepage:** Modern landing page with an architecture-focused visual experience.
- **Projects & Portfolio:** Dedicated presentation of architectural and interior design projects.
- **Project Details:** Structured project information and visual storytelling.
- **Services Showcase:** Organized presentation of architecture and interior design services.
- **Client Perspectives:** Dedicated space for showcasing client feedback and experiences.
- **Journal Section:** Editorial-style content related to architecture, design, and creativity.
- **Contact Experience:** A dedicated way for visitors to connect with the business.
- **Consultation Experience:** Consultation-related enquiry and booking interface, where implemented.
- **Responsive Design:** Layout designed to adapt across desktop, tablet, and mobile screens.
- **Premium UI:** Carefully selected typography, spacing, imagery, and color combinations.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Communication | HTTP REST API |
| Version Control | Git, GitHub |
| Development | JavaScript Full Stack |

---

## 🎨 Design System

SAMYAK follows a sophisticated architectural visual identity inspired by natural materials, warm tones, and contemporary design.

| Color | Hex Code | Purpose |
|---|---|---|
| Dark Brown | `#593D2B` | Primary brand color |
| Warm Brown | `#A67C52` | Accent color |
| Ivory White | `#F5F0E8` | Background |
| Sand Beige | `#D8C5AF` | Secondary surfaces |
| Charcoal | `#29231F` | Typography and contrast |

---

## 🏗️ Application Architecture

The application follows a client-server architecture with a React frontend, Node.js and Express backend, and MongoDB database.

```text
                   ┌─────────────────────────┐
                   │         VISITOR         │
                   └────────────┬────────────┘
                                │
                                ▼
                   ┌─────────────────────────┐
                   │     React Frontend      │
                   │       + Vite            │
                   └────────────┬────────────┘
                                │
                         HTTP Requests
                                │
                                ▼
                   ┌─────────────────────────┐
                   │    Express.js API       │
                   │      Node.js            │
                   └────────────┬────────────┘
                                │
                                ▼
                   ┌─────────────────────────┐
                   │      Mongoose           │
                   │    Data Modeling        │
                   └────────────┬────────────┘
                                │
                                ▼
                   ┌─────────────────────────┐
                   │      MongoDB Atlas      │
                   │        Database         │
                   └─────────────────────────┘
```

---

## 📂 Project Structure

The following is a reference structure. Adjust it to match the actual repository.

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
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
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
│   └── screenshots/
│
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

Follow these instructions to run SAMYAK locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- MongoDB Atlas account (if using Atlas)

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

Open another terminal:

```bash
cd backend
npm install
```

### 5. Configure Environment Variables

Create the required `.env` files based on the environment variables used by your application.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Only configure variables that are actually required by the backend.

**Security Note:** Never upload `.env` files, database credentials, private API keys, or secret tokens to GitHub.

### 6. Start the Backend

```bash
cd backend
npm run dev
```

Use the actual backend start script configured in `package.json`.

### 7. Start the Frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Vite will provide the local development URL in the terminal.

---

## 🖼️ Application Screenshots

Add your actual application screenshots inside `docs/screenshots/` and use the corresponding image paths below.

### 🏠 Homepage

<p align="center">
  <img src="docs/screenshots/homepage.png" width="100%" alt="SAMYAK Homepage"/>
</p>

### 🏗️ Projects & Portfolio

<p align="center">
  <img src="docs/screenshots/projects.png" width="100%" alt="SAMYAK Projects"/>
</p>

### 🎨 Services

<p align="center">
  <img src="docs/screenshots/services.png" width="100%" alt="SAMYAK Services"/>
</p>

### 💬 Client Perspectives

<p align="center">
  <img src="docs/screenshots/client-perspectives.png" width="100%" alt="SAMYAK Client Perspectives"/>
</p>

### 📰 Journal

<p align="center">
  <img src="docs/screenshots/journal.png" width="100%" alt="SAMYAK Journal"/>
</p>

### 📩 Contact

<p align="center">
  <img src="docs/screenshots/contact.png" width="100%" alt="SAMYAK Contact"/>
</p>

---

## 💡 Advantages & Benefits

- **Professional Digital Identity:** Establishes a premium online presence for an architecture business.
- **Better Project Presentation:** Helps visitors explore architectural work through organized visual sections.
- **Improved User Experience:** Provides structured navigation and an intuitive browsing experience.
- **Business Connectivity:** Makes it easier for potential clients to discover services and contact the business.
- **Scalable Technology:** Uses a modern full-stack JavaScript architecture.
- **Maintainable Codebase:** Separates frontend, backend, and database responsibilities.

---

## 🧩 Core Application Components

**Frontend – React.js**

- Builds the user interface and page layouts.
- Handles navigation and reusable components.
- Displays project, service, and journal content.
- Communicates with backend APIs where integrated.

**Backend – Node.js & Express.js**

- Handles server-side application logic.
- Provides API functionality.
- Processes frontend requests.
- Connects application logic with the database.

**Database – MongoDB**

- Stores application data where database integration is implemented.
- Uses Mongoose for schema-based data modeling.
- Supports structured data management.

---

## 🚀 Future Enhancements

- Advanced project filtering and search.
- Enhanced architectural image and video galleries.
- Dynamic content management dashboard.
- Online consultation scheduling.
- Improved client enquiry management.
- SEO and performance optimization.
- Analytics and reporting features.

---

## 📄 License

License information should reflect the license included in the repository. If no license file exists, add an appropriate license before declaring the project open source.

---

## 👨‍💻 Author

**Priyanshuraj Prasad**

B.Tech – Information Technology  
Parul University

- **GitHub:** [PriyanshurajPrasad](https://github.com/PriyanshurajPrasad)
- **LinkedIn:** [Connect on LinkedIn](https://www.linkedin.com/in/priyanshuraj-prasad-2098342b7/)
- **Portfolio:** [Visit Portfolio](https://priyanshurajprasad.github.io/Priyanshuraj_Portfolio/)

---

## 🔗 Project Repository

**SAMYAK – Architecture & Interior Design**

[View Source Code on GitHub](https://github.com/PriyanshurajPrasad/Samyak_Architect)

---

<p align="center">
  <b>Crafted with creativity. Designed with purpose.</b>
</p>

<p align="center">
  ⭐ If you like this project, consider giving the repository a star!
</p>

<p align="center">
  © SAMYAK — Architecture & Interior Design
</p>
