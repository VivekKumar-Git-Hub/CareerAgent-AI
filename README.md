# CareerAgent-AI

A full-stack, state-of-the-art **AI Job Recommendation System** designed for beginners and college project presentations. The system allows users to securely register, log in, upload their resume in PDF format, automatically extract key technical skills, and instantly match them with relevant job openings using a precise, percentage-based scoring system.

---

## 🎨 Tech Stack & Visual Design

- **Frontend**: React + Vite (Fast compilation, modular components, modern SPA router)
- **Styling**: Tailwind CSS (Professional SaaS aesthetics, glowing gradients, class-based Dark/Light toggling, custom scrollbars, and circular SVG progress loaders)
- **Backend**: Node.js + Express (Robust REST API architecture, secure controllers, memory-based file uploading)
- **Database**: MongoDB (Flexible, fast document storage using Mongoose Schemas)
- **Resume Parsing**: `pdf-parse` (Extracts plain text directly from binary PDF streams in RAM)
- **Authentication**: JSON Web Token (JWT) + custom Express protection middleware

---

## 📂 Folder Structure

```
Impact Project/
├── backend/
│   ├── config/
│   │   └── db.js            # MongoDB Mongoose connection
│   ├── controllers/
│   │   ├── authController.js   # Registration, Login, and Profile fetching
│   │   ├── jobController.js    # Fetching jobs (with search/filter) & toggle saves
│   │   └── resumeController.js # PDF parsing, skills extracting, match calculations
│   ├── middleware/
│   │   └── auth.js             # JWT header token validator middleware
│   ├── models/
│   │   ├── User.js             # User Schema (hashed password, text, skills, saved jobs)
│   │   └── Job.js              # Job Schema (title, company, requiredSkills, description)
│   ├── routes/
│   │   ├── auth.js             # /api/auth paths
│   │   ├── jobs.js             # /api/jobs paths
│   │   └── resume.js           # /api/resume paths
│   ├── utils/
│   │   └── skillExtractor.js   # Boundary Regex boundary match processor
│   ├── scripts/
│   │   └── seed.js             # Auto-seeding database populator script
│   ├── .env                    # PORT, MONGO_URI, JWT_SECRET
│   ├── package.json            # Node backend dependencies
│   └── server.js               # Main Express entrance
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx     # Navigation sidebar with Dark Mode & Profile toggles
    │   │   ├── Navbar.jsx      # Mobile header responsive toggle drawer
    │   │   ├── JobCard.jsx     # Job listings featuring SVG Circular Match Rings
    │   │   └── ResumeUpload.jsx# Drag & Drop PDF upload Dropzone widget
    │   ├── context/
    │   │   └── AuthContext.jsx # Central state (Login, Register, JWT, Dark Mode)
    │   ├── pages/
    │   │   ├── Dashboard.jsx   # Core upload workspace & real-time search board
    │   │   ├── SavedJobs.jsx   # List of user bookmarked/saved job openings
    │   │   └── Profile.jsx     # Profile specs, skills tag board, and "Reset" trigger
    │   ├── App.jsx             # Routes & layout wrappers
    │   ├── index.css           # Custom CSS scrollbars, glassmorphism, ring animations
    │   └── main.jsx            # React root mount
    ├── tailwind.config.js      # Custom theme setup
    ├── vite.config.js          # API proxy forwarding setup (Port 3000 -> 5000)
    └── index.html              # Google Outfit & Inter premium fonts injection
```

---

## ⚡ Step-by-Step Installation Guide

### Prerequisites
1. **Node.js** (Version 18+ recommended) installed on your system.
2. **MongoDB** installed locally (running on standard port `27017`) OR a **MongoDB Atlas** cloud connection string.

---

### Step 1: Set Up and Run the Backend

1. Navigate to the `backend/` folder:
   ```bash
   cd backend
   ```
2. Install all required Node.js backend packages:
   ```bash
   npm install
   ```
3. Configure the environment variables in `backend/.env`. A default file has been provided for you:
   - `PORT=5000` (Server running port)
   - `MONGO_URI=mongodb://127.0.0.1:27017/job-recommendation` (Locally running MongoDB)
   - `JWT_SECRET=super_secret_key_for_college_project` (Secret token encoding signature)

4. **[Optional] Manually Reset and Seed Jobs**:
   You can run the seeding tool to populate your database with 8 high-quality vacancies and a default candidate profile:
   ```bash
   npm run seed
   ```
   *(Note: The server will automatically seed these on first startup if your database is empty!)*

5. Start the backend developer server:
   ```bash
   npm run dev
   ```
   *(Alternatively, run `npm start` for production execution)*

---

### Step 2: Set Up and Run the Frontend

1. Open a new terminal window and navigate to the `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Install all React, Tailwind CSS, and icon dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React local server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the URL shown (typically `http://localhost:3000`).

---

## 🔑 Demo Presentation Credentials

To make your live demonstration completely smooth, we have built a **one-click login** feature:
- Click the **"⚡ Quick Demo Login"** button on the Login page.
- It will automatically log you in as a candidate with a pre-configured skill profile: `['JavaScript', 'React', 'HTML', 'CSS']`.
- You can instantly see matching percentages (e.g. **66%** on *Frontend React Developer* and **57%** on *Full Stack Engineer*).
- You can also register a fresh account by clicking "Sign Up" and typing any credentials.

---

## 📖 Presentation & Viva Cheat-Sheet (How it Works)

If your external examiner or professor asks you how this project operates under the hood, you can confidently explain the following 3 steps:

### 1. How is the Resume Parsed?
> *"When a candidate uploads a PDF resume, the file is sent as a `multipart/form-data` stream using `multer`. The backend receives the binary file directly into RAM buffer (avoiding slow disk read/writes). We pass the buffer to the `pdf-parse` package, which parses the PDF binary stream, decodes the text layouts, and returns raw plain text representation of the resume. We save this raw text directly in MongoDB under the User document."*

### 2. How are Skills Extracted?
> *"We use a predefined skills dictionary consisting of 15 core industry skills (React, Python, Node, etc.). Instead of doing a simple index substring search, we use case-insensitive, boundary-aware Regular Expressions (e.g., `/\breact(\.js)?\b/i`). The word boundary (`\b`) is critical because it ensures we don't return false positive hits—for example, it prevents the letters in 'JavaScript' from matching 'Java' twice. Extracted skills are stored as an array of strings in the User collection."*

### 3. How are recommendations and percentages calculated?
> *"When calculating recommendations, our backend queries the database for all available jobs. For each job, we compare its `requiredSkills` array with the candidate's extracted `skills` array. We compute the size of their intersection (skills they have that the job wants). The matching percentage is calculated with the formula: **(Count of Matched Skills / Total Required Skills of the Job) * 100**, rounded to the nearest integer. We identify missing skills as the difference set between required and user skills, and sort all recommendations in descending order (highest matching scores first)."*

---

## 📡 REST API Endpoints

### 🔐 Authentication (`/api/auth`)
- `POST /register`: Registers a fresh account (hashes password using bcrypt).
- `POST /login`: Logs in user and signs a JWT token valid for 30 days.
- `GET /profile` **[Protected]**: Retrieves logged-in user profile, skills count, and text.

### 📄 Resume & Matching (`/api/resume`)
- `POST /upload` **[Protected]**: Accepts PDF upload via Multer, extracts plain text, parses skills, updates User collection, and returns array.
- `GET /recommendations` **[Protected]**: Compares user skills with all jobs, returns calculated matches, missing skills, and percentages sorted in descending order.
- `POST /reset` **[Protected]**: Clears the user's parsed resume and skills array in MongoDB, allowing you to demonstrate a clean-slate upload.

### 💼 Jobs Board (`/api/jobs`)
- `GET /` **[Protected]**: Lists all jobs in database (supports `?search=keyword` and `?location=loc` search filters).
- `GET /saved` **[Protected]**: Lists all bookmarked job vacancies for the current user.
- `POST /:id/save` **[Protected]**: Toggles saving/bookmarking a job opening.
>>>>>>> 1a708d5 (Initial commit)
