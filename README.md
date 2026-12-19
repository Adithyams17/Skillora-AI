# Skillora AI

> **Discover Skills. Build Careers. Grow Smarter.**

Skillora AI is a full-stack MERN (MongoDB, Express, React, Node.js) platform powered by Google Gemini AI and Socket.IO that helps students, developers, and engineers analyze skill gaps, follow structured 5-phase career roadmaps, and discover or host technical workshops with real-time seat tracking.

---

## Key Features

- **Landing & Public Event Discovery**: Modern dark SaaS UI with search, multi-criteria filtering (category, difficulty, format, date, free/paid), sorting, and pagination.
- **Role-Based Authentication**: JWT + HttpOnly cookie authentication with `bcryptjs` hashing, `Attendee` & `Organizer` signup, remember-me persistence, and protected routes.
- **Hybrid AI Event Recommendation Engine**: Combines deterministic skill/goal matching against real MongoDB events with Google Gemini (`@google/genai`) explanations and deterministic fallback when no API key is configured.
- **AI Skill Gap Analysis**: Evaluates current technical skills & proficiency levels against target roles, displaying radar & bar comparisons (Recharts), missing skills, priorities, timelines, and matching events.
- **5-Phase AI Career Roadmap**: Generates structured 5-phase roadmaps (Fundamentals → Core → Advanced → Projects → Interview Readiness) with MongoDB-persisted interactive progress checklists.
- **Real-Time Seat Availability (Socket.IO)**: Atomic conditional database seat decrements prevent race-condition overbooking while broadcasting live availability updates to connected clients.
- **Organizer & Admin Dashboards**: Event CRUD, attendee rosters, Recharts utilization/trend analytics, user governance, and event moderation.

---

## Architecture

```text
Skillora AI/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/socketHandler.js
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/api.test.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── vite.config.js
└── package.json
```

---

## Setup & Installation

### 1. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
USE_IN_MEMORY_DB=true
```

- **MongoDB**: Provide a MongoDB Atlas or local MongoDB URI in `MONGODB_URI`. For quick local testing without an external MongoDB instance, keep `USE_IN_MEMORY_DB=true`.
- **Google Gemini API**: Obtain an API key from Google AI Studio and set `GEMINI_API_KEY`. If omitted, Skillora AI automatically uses its built-in deterministic recommendation, skill-gap, and roadmap fallback engine.
- **Admin Provisioning**: Public registration only allows `attendee` or `organizer`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` to provision an admin user securely.

### 3. Seed Demo Data (22 Tech Events)

```bash
npm --prefix backend run seed
```

### 4. Run Development Servers

Start the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) in separate terminals:

```bash
npm --prefix backend run dev
npm --prefix frontend run dev
```

### 5. Run Backend Integration Tests

```bash
npm --prefix backend test
```
