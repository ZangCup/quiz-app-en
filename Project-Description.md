# Quiz Competition Platform — Project Description

---

## 1. Project Overview

Quiz App is a real-time online quiz competition platform that enables organizers to create quizzes and participants to join live via room codes, with automatic scoring and leaderboard functionality. The project uses a frontend-backend separation architecture with WebSocket for real-time question delivery and synchronized answering.

**Core Features:**
- User registration and login (dual roles: Participant / Organizer)
- Organizer creates quizzes, manages questions (single-choice, multi-choice, text + image)
- Participants join in real time via 6-character room codes
- Questions delivered one at a time with countdown timers and automatic scoring
- Real-time leaderboard and final ranking display
- Profile center (participation history, answer details)

---

## 2. Technology Stack & Rationale

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend Framework** | React 18 + TypeScript | Component-based development efficiency; TypeScript provides type safety, reducing runtime errors |
| **Build Tool** | Vite 6 | Ultra-fast HMR, zero-config setup, significantly better DX than Webpack |
| **UI Styling** | Tailwind CSS 4 | Utility-first CSS; no custom stylesheets needed; rapid consistent UI development |
| **State Management** | Zustand 5 | Lightweight (< 1KB), minimal API, ~80% less boilerplate than Redux |
| **Routing** | React Router 6 | Standard React routing, supports nested routes and route guards |
| **Backend Framework** | Express 4 | Most mature and stable Node.js web framework with rich ecosystem |
| **Database** | SQLite (better-sqlite3) | Zero-config, no server setup, synchronous API with excellent performance, ideal for MVP |
| **Real-time** | Socket.io 4 | Automatic fallback (WebSocket → long-polling), built-in rooms/broadcast/namespace |
| **Authentication** | JWT + bcryptjs | Stateless auth, no server-side sessions needed, ideal for SPA architecture |
| **File Upload** | Multer | Standard Express middleware for image uploads |
| **Validation** | Zod | Shared schemas across frontend and backend — define once, validate everywhere |

**Why not alternatives:**
- **Next.js**: This is a pure SPA — no SSR/SSG needed; Vite + React is lighter and faster
- **PostgreSQL/MySQL**: SQLite requires zero ops for MVP; migrations are straightforward later
- **Redux**: Zustand is simpler — 5 minutes to learn vs. Redux's complex boilerplate
- **REST polling**: WebSocket is essential for real-time quiz delivery; polling latency is unacceptable

---

## 3. Database Design

9 tables covering the full lifecycle: users, quizzes, questions, sessions, and answer records.

```
users                 — (id, username, email, password_hash, role)
quizzes               — (id, title, room_code, answer_time, status, creator_id)
categories            — (id, name)
quiz_categories       — quiz-category junction table
questions             — (id, quiz_id, type, content, image_url, points)
question_options      — (id, question_id, content, is_correct, order_label)
quiz_sessions         — (id, quiz_id, status, current_question_index)
session_participants  — (session_id, user_id, total_score)
participant_answers   — (session_id, user_id, question_id, is_correct, points_earned)
```

**Design highlights:**
- Foreign key cascading deletes ensure data consistency
- UNIQUE(session_id, user_id, question_id) on `participant_answers` prevents duplicate submissions
- WAL mode enabled for better concurrent write performance
- 8 default categories pre-seeded (Mathematics, Science, History, Geography, Literature, General Knowledge, Programming, Entertainment)

---

## 4. Development Phases

### Phase 1: Project Initialization & Tech Stack Setup
- Initialized Vite + React + TypeScript frontend
- Initialized Express + TypeScript backend
- Configured Tailwind CSS, Vite proxy (API → 3001, WebSocket → 3001)
- Created 15 page route skeletons, Layout/Navbar/ProtectedRoute components
- Configured `concurrently` for one-command dev startup

### Phase 2: Database & Page Scaffolding
- Designed and created 9 database tables (SQLite + WAL mode)
- Implemented full TypeScript type definitions
- Created Zustand stores (authStore, quizStore, socketStore)
- Implemented Axios interceptors (auto-attach JWT, 401 redirect to login)
- Built reusable components (Loading, ErrorMessage, ImageUpload, Timer, Leaderboard)

### Phase 3: Authentication & CRUD
- User registration/login API (bcrypt hashing + JWT signing)
- JWT auth middleware + role-based permission middleware
- Quiz CRUD API (create/edit/delete/list)
- Question management API (CRUD + image upload)
- Room code generation algorithm (6 alphanumeric characters, excluding confusable ones)
- All frontend form pages fully implemented

### Phase 4: WebSocket Real-time Features
- Socket.io server: join-room, submit-answer, organizer-action event handlers
- Server-side auto-timer for question display duration (setTimeout)
- Anti-cheat: server-side time window validation, duplicate submission detection
- Scoring algorithm: base points + speed bonus (faster answers earn more)
- Frontend real-time pages: Waiting Lobby, Quiz Play, Organizer Control Panel, Results Page
- End-to-end testing with dual browser windows passed

### Phase 5: Profile & Polish
- Profile center: stat cards, participation history (expandable answer details), created quizzes
- Server-side SQL ranking calculation
- ErrorBoundary for global error handling
- Responsive navbar (mobile hamburger menu)
- Comprehensive testing checklist verified

---

## 5. System Architecture

```
┌──────────────────────────────────────────────────┐
│  Browser (React 18 + Vite + Tailwind CSS)         │
│  ┌────────────┐ ┌────────────┐ ┌──────────────┐  │
│  │ REST/Axios │ │ Socket.io  │ │ Zustand      │  │
│  │ (HTTP)     │ │ Client     │ │ (State Mgmt) │  │
│  └─────┬──────┘ └─────┬──────┘ └──────────────┘  │
└────────┼──────────────┼──────────────────────────┘
         │              │
    HTTP │              │ WebSocket
         │              │
┌────────┴──────────────┴──────────────────────────┐
│  Express Server (Port 3001)                       │
│  ┌───────────────┐ ┌────────────────────────┐    │
│  │ REST Routes   │ │ Socket.io /quiz NS      │    │
│  │ /api/auth     │ │ • join-room             │    │
│  │ /api/quiz     │ │ • submit-answer         │    │
│  │ /api/question │ │ • organizer-action      │    │
│  │ /api/profile  │ │ • Auto-timer + broadcast│    │
│  └───────┬───────┘ └────────────┬───────────┘    │
│          │                      │                 │
│  ┌───────┴──────────────────────┴───────────┐    │
│  │         Model Layer (better-sqlite3)      │    │
│  └───────────────────┬──────────────────────┘    │
└──────────────────────┼───────────────────────────┘
                       │
              ┌────────┴────────┐
              │  SQLite (WAL)   │
              │  quiz.db        │
              └─────────────────┘
```

**Real-time Quiz Data Flow:**
```
Organizer clicks "Next Question"
  → Server: setCurrentQuestion() + question_started_at timestamp
  → Broadcast: question-show {question, timer} to all participants in room
  → Server starts: setTimeout(answer_time)
  → Participants answer → submit-answer → server validates time & duplicates → scores
  → Timer expires → Broadcast: question-end {correct answer, statistics}
  → Loop until last question → Broadcast: quiz-finished {final leaderboard}
```

---

## 6. Deliverables

| Metric | Value |
|--------|-------|
| Source files | 64 (Frontend 45 + Backend 16 + Config 3) |
| Frontend build size | JS 370KB + CSS 28KB (gzip ~116KB) |
| Database tables | 9 |
| REST API endpoints | 15+ |
| Concurrent capacity | 100+ simultaneous participants (SQLite WAL mode) |

---

## Appendix

- **UI Prototype Link**: (to be added — Figma/Miro)
- **Code Repository Link**: (to be added — GitHub)
- **Deployed Product Link**: (optional — to be added after deployment)
