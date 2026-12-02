# SkillBloom — Skill Exchange Platform

> **"Exchange Skills. Build Connections. Grow Together."**

SkillBloom is a full-stack peer-to-peer skill exchange platform built with **React**, **Node.js / Express**, **MongoDB & Mongoose**, and **Socket.IO**. Members teach skills they know and learn skills they want without paying money, paired through an intelligent mutual skill-matching engine.

---

## Key Features

- **Editorial Butter Yellow & Burgundy Design**: Warm cream (`#FFF8DC`), butter yellow (`#F5E9A6`), and deep burgundy (`#6B1D2A` / `#490D1B`) aesthetic with Cormorant Garamond serif headings and Plus Jakarta Sans body typography.
- **User Authentication & Security**: JWT authentication, `bcryptjs` password hashing, role-based access control (`user` & `admin`), rate limiting, Helmet headers, and Forgot/Reset password flow with Nodemailer.
- **Detailed Skill Profiles**: Bio, location, education, profession, availability, Cloudinary (with local fallback) profile image uploads, `Skills I Can Teach`, and `Skills I Want to Learn`.
- **Intelligent Mutual Skill Matching**: Evaluates mutual & one-way matches based on skill compatibility, preferred vs. teacher experience level, location alignment, and availability overlap.
- **Exchange Request Lifecycle**: Send, accept, reject, cancel, and complete skill exchanges—powered by MongoDB transactions.
- **Real-Time Socket.IO Chat**: Exchange-gated 1-to-1 chat with online presence indicators, live typing indicators, timestamps, and read receipts.
- **Session Scheduling & Reviews**: Schedule, edit, complete, and cancel sessions; submit 1–5 star reviews after exchange completion with duplicate-review prevention.
- **Admin Dashboard**: MongoDB aggregation analytics, registration/skill/exchange charts, user suspension & report handling, skill catalog management, and review moderation.

---

## Project Structure

```text
skillbloom/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/     # Navbar, Footer, Logo, HeroIllustration, Modals
│       ├── context/        # AuthContext & SocketContext
│       ├── layouts/        # PublicLayout & DashboardLayout
│       ├── pages/          # 16 responsive pages
│       ├── services/       # Axios API client
│       ├── styles/         # Butter Yellow & Burgundy theme.css
│       └── utils/          # Constants & helpers
├── server/                 # Node.js + Express + Socket.IO backend
│   ├── config/             # MongoDB & Cloudinary config
│   ├── controllers/        # REST API controllers
│   ├── middleware/         # JWT auth, validation, centralized error handler
│   ├── models/             # 8 Mongoose schemas + ContactMessage
│   ├── routes/             # Express route modules
│   ├── seeders/            # Realistic demo seeder
│   ├── services/           # Matching engine & notification dispatcher
│   ├── sockets/            # Socket.IO chat handler
│   └── utils/              # JWT, email (Nodemailer), transactions
├── .env.example
└── README.md
```

---

## Setup & Installation

### 1. Clone & Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` in the root directory (or `server/.env`):

```bash
cp .env.example .env
```

Fill in:
- `MONGO_URI`: Your MongoDB Atlas connection string (`mongodb+srv://<user>:<password>@cluster0.mongodb.net/skillbloom?retryWrites=true&w=majority`).
  > **Local Development Fallback:** If `MONGO_URI` is left blank or retains placeholder text, SkillBloom automatically starts a local `MongoMemoryReplSet` instance and seeds demo accounts so you can test every feature—including MongoDB transactions and aggregations—immediately.
- `JWT_SECRET`: A strong secret string.
- `CLOUDINARY_*` (optional): Cloudinary credentials for cloud avatar uploads (falls back to `server/uploads/`).
- `SMTP_*` (optional): Nodemailer SMTP credentials for transactional emails (falls back to console preview).

### 3. Seed Demo Data (Optional for Atlas)

```bash
npm --prefix server run seed
```

Demo credentials included in seed data:
- **Member:** `aarav@skillbloom.app` / `Password123!`
- **Member (Mutual Match):** `ananya@skillbloom.app` / `Password123!`
- **Admin:** `admin@skillbloom.app` / `AdminPassword123!`

### 4. Run in Development

Start the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`):

```bash
npm run dev:server
npm run dev:client
```

### 5. Build for Production

```bash
npm run build
npm start
```

When `client/dist` is built, the Express server automatically serves the compiled React frontend alongside the `/api` routes and Socket.IO server.
