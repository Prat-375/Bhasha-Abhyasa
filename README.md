# 🌿 Bhasha Abhyāsa — German Learning Platform

> A gamified, RPG-style German language learning platform with multi-language support, AI-powered sentence checking, and immersive vocabulary flashcards.

![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20MongoDB-blueviolet)
![Deployment](https://img.shields.io/badge/Frontend-Vercel-black)
![Deployment](https://img.shields.io/badge/Backend-Render-46E3B7)
![AI](https://img.shields.io/badge/AI-Google%20Gemini-4285F4)

---

## 🎮 Overview

**Bhasha Abhyāsa** (Sanskrit for *Language Practice*) is a full-stack German language learning application built with an RPG game aesthetic. Users progress through CEFR levels (A1 to C1), complete vocabulary and grammar quests, and receive AI-powered feedback on their German writing — all in their native language.

### ✨ Key Highlights

- 🗺️ **RPG Quest UI** — Level select, rank progression (Novice → Grand Master), XP bars and quest cards
- 📚 **Stacked Flashcards** — Physical index card style with flip animations, vibrant colors, and swipe-away mechanics
- 🌍 **11-Language Support** — English, Russian, Ukrainian, Hindi, Odia, Bengali, Telugu, Tamil, Sanskrit, Spanish, French
- 🤖 **AI Sentence Checker** — Gemini-powered German writing feedback with grammar and word order analysis
- 🔒 **Sequential Unlocking** — Each lesson/topic unlocks only after completing the previous one
- 📊 **Progress Tracking** — Per-level dashboards with vocabulary and grammar completion metrics
- 🏫 **Blackboard Grammar UI** — Grammar rules displayed on animated chalkboard sliders

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 + Vite | UI framework and build tool |
| React Router v7 | Client-side routing |
| CSS Custom Properties | Design system and theming |
| Context API | Global translation and auth state |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js + Express | REST API server (ES Modules) |
| MongoDB + Mongoose | Database and ODM |
| JWT | Authentication |
| Brevo (HTTPS email API) | Password-reset emails |
| Google Gemini API | AI translation + sentence checking |

### Infrastructure
| Service | Purpose |
|---------|---------|
| Vercel | Frontend deployment |
| Render | Backend deployment |
| MongoDB Atlas | Cloud database |

---

## 🗂️ Project Structure

```
bhasha_abhyasa/
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.jsx          # Level select with animated cards
│   │   │   ├── ModePage.jsx          # RPG quest selection per level
│   │   │   ├── LearnPage.jsx         # Vocabulary flashcards + grammar lessons
│   │   │   ├── PracticePage.jsx      # Quizzes, drills and AI writing
│   │   │   ├── ProgressPage.jsx      # User progress dashboard
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── ForgotPasswordPage.jsx
│   │   │   ├── VerifyOtpPage.jsx
│   │   │   └── ResetPasswordPage.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── UserDashboard.jsx
│   │   │   └── LanguagePickerModal.jsx
│   │   ├── context/
│   │   │   └── TranslationContext.jsx # Global language + translation state
│   │   ├── hooks/
│   │   │   └── useRouteBackground.js  # Dynamic background per route
│   │   ├── utils/
│   │   │   └── auth.js
│   │   ├── App.jsx
│   │   ├── index.css                  # Complete design system
│   │   └── routeBackgrounds.css
│   ├── .env
│   └── vercel.json
│
└── backend/
    └── src/
        ├── models/
        │   ├── User.js
        │   ├── Vocab.js
        │   ├── Grammar.js
        │   ├── LessonProgress.js
        │   ├── SentenceCheckUsage.js
        │   └── Translation.js
        ├── controllers/
        │   ├── authController.js
        │   ├── vocabController.js
        │   ├── grammarController.js
        │   ├── progressController.js
        │   ├── sentenceCheckController.js
        │   └── translationController.js
        ├── routes/
        │   ├── authRoutes.js
        │   ├── vocabRoutes.js
        │   ├── grammarRoutes.js
        │   ├── progressRoutes.js
        │   ├── sentenceCheckRoutes.js
        │   └── translationRoutes.js
        ├── middleware/
        │   └── auth.js
        └── index.js
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 24** (the same version as production and the Docker images)
- **Docker**, used by the seed script, and for a local test database
- **A MongoDB database:** a local Docker container (below) or a MongoDB Atlas cluster
- *Optional:* a Google Gemini API key (AI features) and email settings (password reset). The app runs without them; only those features are off.

### Quick start with Docker

With Docker installed and `backend/.env` created (step 4 below; only `JWT_SECRET` is required), the whole app runs with one command, against a local database:

```bash
docker compose up --build
```

Open <http://localhost:8080>. `docker compose down` stops it and keeps the data; `docker compose down -v` also deletes the local database. The steps below run the parts one by one instead.

### 1. Clone

```bash
git clone https://github.com/Prat-375/Bhasha-Abhyasa.git
cd Bhasha-Abhyasa
```

### 2. Start a database

**Local (quickest):**

```bash
docker run -d --rm --name bhasha-mongo -p 27017:27017 mongo:8
```

Database URI: `mongodb://localhost:27017/Bhasha_abhyasha_config`

**Or MongoDB Atlas:** create a cluster, a database user with read/write on the app's database only, and allow your IP. URI: `mongodb+srv://<USER>:<PASSWORD>@<HOST>/<DB_NAME>`

### 3. Load the lesson content

From the repository root:

```bash
SEED_URI='<your database URI>' SEED_NETWORK=host ./scripts/seed-content.sh
```

`SEED_NETWORK=host` is only needed for a database on `localhost`; leave it out for Atlas. The script asks for confirmation and can be run again safely (it upserts, it never deletes).

### 4. Backend

```bash
cd backend
npm ci
cp .env.example .env
chmod 600 .env
openssl rand -hex 32        # use the output as JWT_SECRET
```

In `backend/.env`, set at least `MONGO_URI` (your database URI) and `JWT_SECRET`. Leave the rest empty unless you need those features.

```bash
npm run dev
```

The log should show `MongoDB connected`. The backend runs at `http://localhost:5000`.

### 5. Run the backend tests

In a new terminal, from the repository root:

```bash
cd backend
npm test
```

The tests start their own temporary MongoDB (downloaded on the first run, about 100 MB) and never connect to Atlas.

### 6. Frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
cp .env.example .env        # points the frontend at http://localhost:5000
npm run dev
```

Open `http://localhost:5173`, sign up a test user, and open a lesson.

> `.env` files are git-ignored and must never be committed. All settings are listed in `backend/.env.example`.

---

## 🌍 Multi-Language Translation

When a user selects a CEFR level, a language picker appears. After selecting their preferred language:

1. **Loading screen** displays while Gemini translates all content for that level
2. Translations are **cached in MongoDB** — only fetched from Gemini once per language per level
3. All UI text, vocabulary, grammar rules, and examples display in the chosen language
4. German words always remain in German — only translations change

### Supported Languages

| Code | Language | Native |
|------|----------|--------|
| en | English | English |
| ru | Russian | Русский |
| uk | Ukrainian | Українська |
| hi | Hindi | हिन्दी |
| or | Odia | ଓଡ଼ିଆ |
| bn | Bengali | বাংলা |
| te | Telugu | తెలుగు |
| ta | Tamil | தமிழ் |
| sa | Sanskrit | संस्कृतम् |
| es | Spanish | Español |
| fr | French | Français |

---

## 🎯 Features

### 🏠 Homepage
- Horizontal card slider showing all CEFR levels (A1–C1)
- Each level has a unique gradient theme
- Responsive: 3 cards on desktop, 2 on tablet, 1 on mobile
- Language picker popup on level click

### 🗺️ Mode Page (RPG Quest)
- Level crest with spinning dashed ring animation
- Rank title (Novice / Apprentice / Warrior / Knight / Grand Master)
- XP progress bar with animated fill
- Stat badges: Vocab, Grammar, Mastery %
- Two quest cards: Learn and Practice

### 📚 Learn Page

#### Vocabulary
- Topics shown as a circular slider (3/2/1 per viewport)
- Sequential topic unlocking — complete one to unlock the next
- **Stacked index cards** with vibrant colors (yellow, pink, teal, purple, orange, blue)
- Physical ruled lines and red margin on each card
- Flip animation to reveal translation
- "Got it!" flies card left, "Keep Reviewing" sends card to bottom of stack
- Completion screen when all cards cleared

#### Grammar
- Quest-style lesson list with lock/unlock indicators
- **Blackboard UI** for rules and examples — chalk text on green chalkboard with wooden frame
- Circular slider for rules (3/2/1 per viewport)
- Tables for declension and conjugation patterns
- Fill-in-the-blank exercises with hints

### 🎯 Practice Page
- **Vokabeln** — Vocabulary multiple choice quizzes
- **Grammatik** — Grammar exercises
- **Artikel** — Article (der/die/das) drills
- **Gemischt** — Mixed mode
- **Schreiben** (AI Writing) — Gemini generates an English sentence, user writes it in German, AI checks grammar, word order, and meaning with detailed feedback

### 📊 Progress Page
- Level tabs showing only visited levels
- Per-section progress bars (Vocabulary / Grammar)
- Lesson completion pills
- Overall mastery percentage with animated ring

### 🔐 Authentication
- JWT-based login/signup
- Email OTP verification for password reset
- Protected routes for all learning content

---

## 🤖 AI Features (Google Gemini)

### Sentence Writing Check (`/api/sentence`)
- Generates English sentences using vocabulary words the user has studied
- Checks user's German translation for:
  - Overall score (0–100)
  - Detailed feedback
  - Word order notes (V2 rule)
  - Grammar corrections
- Rate limited: `floor(completionPct / 10)` checks per hour
- Resets hourly

### Multi-Language Translation (`/api/translate`)
- Bulk translates all content for a level in one API call
- Results cached permanently in MongoDB
- Falls back to English if translation fails
- Supports 11 languages

---

## 🎨 Design System

### Color Palette per Level
| Level | Color | Theme |
|-------|-------|-------|
| A1 | `#a78bfa` | Purple — Novice |
| A2 | `#34d399` | Green — Apprentice |
| B1 | `#f472b6` | Pink — Warrior |
| B2 | `#fbbf24` | Gold — Knight |
| C1 | `#38bdf8` | Blue — Grand Master |

### Route Backgrounds
Each section has its own background theme that transitions smoothly:
- **Home** — Deep blue cosmos
- **Mode** — Dark with colored gradients
- **Learn** — Purple-magenta gradient
- **Practice** — Deep ocean blue
- **Auth** — Dark minimal

---

## 🔗 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/forgot-password` | Send OTP email |
| POST | `/api/auth/verify-otp` | Verify OTP |
| POST | `/api/auth/reset-password` | Reset password |

### Vocabulary & Grammar
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vocab/:level` | Get vocabulary topics for level |
| GET | `/api/grammar/:level` | Get grammar lessons for level |

### Progress
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/progress/lesson` | Save lesson completion |
| GET | `/api/progress/lesson/:userId` | Get lesson progress |
| GET | `/api/progress/dashboard/:userId` | Get dashboard summary |

### AI Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sentence/generate/:level` | Generate English sentence |
| POST | `/api/sentence/check/:level` | Check German sentence |
| POST | `/api/translate/bulk` | Bulk translate texts |
| GET | `/api/translate/cached` | Get cached translations |

---

## 🚢 Deployment

### Frontend (Vercel)
1. Connect GitHub repo to Vercel
2. Set environment variable: `VITE_API_URL=https://your-render-url.onrender.com`
3. Add `vercel.json` for SPA routing:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### Backend (Render)
1. Connect GitHub repo to Render
2. Set environment variables (same as `.env` above)
3. Build command: `npm install`
4. Start command: `node src/index.js`

### MongoDB Atlas
- Whitelist IP: `0.0.0.0/0` for Render compatibility
- Create database user with read/write permissions

---

## ⚙️ Operations

### Architecture (current)

```mermaid
flowchart LR
  U[Users] --> FE[Frontend<br/>React · Vercel]
  FE --> API[Backend API<br/>Node.js · Render free]
  API --> DB[(MongoDB Atlas<br/>production project)]
  UR[UptimeRobot<br/>every 5 min] -.-> API
  OP[Operator laptop] -. read-only backup user .-> DB
  OP -. encrypted backup .-> OD[(Off-site copy)]
```

### Environments

| Environment | Frontend | Backend | Database | Who has access |
| --- | --- | --- | --- | --- |
| **Production** | Vercel | Render (free plan) | MongoDB Atlas, production project: real user data | Users through the website. The backend with its own database user. The operator through a read-only backup user |
| **Development** | personal laptop `npm run dev` | personal laptop `npm run dev` | bhasha-dev Atlas project, lesson content only and no users | Developer only: Atlas accepts the developer's IP; dev user with read/write on one database |

### Recovery targets

- **RPO (data that may be lost):** target 24 hours. Today: up to 14 days of user progress, because backups are taken by hand every two weeks; automated nightly backups are planned.
- **RTO (time the app may be down):** target 1 hour. Today: not measured. Production has never been restored from a backup. Detection now takes about 5 minutes (uptime monitoring). In incident #9 it took four weeks. A timed restore drill is planned.

### Monitoring

UptimeRobot calls the backend's `/api/health` endpoint every 5 minutes and emails the operator when it does not answer with success. The regular calls also keep the free backend awake, so its database connection stays open and the cluster is never paused for inactivity (incident #9).

`/api/health` also pings the database. It answers `200` (`{"status":"ok","db":"up"}`) when the database responds and `503` (`{"status":"error","db":"down"}`) when it does not, so a database outage triggers the same alert. The backend only starts accepting requests after the database has connected. If it cannot connect, the process exits, so a deploy that cannot reach the database fails instead of going live.

### Runbooks and incidents

- [Backup and restore runbook](docs/runbooks/backup-restore.md)
- [Incident log and postmortems](docs/incidents/README.md)
- [Drill: bad database connection and outage](docs/drills/2026-12-24-bad-database-uri.md)
- [CI: Azure Pipelines vs Jenkins](docs/ci-comparison.md)
- Every change goes through a pull request; `main` is protected.

### Known risks

Production's IP access list is open (0.0.0.0/0) because the free backend host has no fixed outgoing IP. Access is protected by strong credentials. The email API key (Brevo) is not restricted to an IP address for the same reason. It is limited to sending transactional email only.

Login, signup and password-reset requests are rate-limited per visitor (20 tries per 15 minutes, 5 reset emails per hour). The counters live in the backend's memory, so they reset on every deploy and would not be shared if the backend ran on several instances.

## 📝 Data Models

### Vocabulary Word
```json
{
  "de": "der Mann",
  "en": "man / husband",
  "article": "der",
  "plural": "Männer",
  "example": "Mein Mann arbeitet bei der Polizei.",
  "tip": "Also means husband in context"
}
```

### Grammar Lesson
```json
{
  "id": "articles",
  "title": "Articles with Nouns",
  "icon": "📖",
  "explanation": "German has three genders...",
  "rules": ["Rule 1...", "Rule 2..."],
  "table": { "headers": [...], "rows": [...] },
  "examples": [{ "de": "...", "en": "..." }],
  "exercises": [{ "sentence": "...", "answer": "...", "hint": "..." }]
}
```

---

## 🤝 Contributing

`main` is protected: every change goes through a pull request.

1. Start every branch from an up-to-date `main`:
   ```bash
   git checkout main && git pull --ff-only && git checkout -b feat/short-description
   ```
   Prefixes: `feat/`, `fix/`, `docs/`, `chore/`, `test/`.
2. Before pushing: `npm test` in `backend/` and `npm run lint` in `frontend/` must pass.
3. Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), e.g. `fix: limit wrong reset-code attempts to 5`.
4. Open a pull request and fill in the template. Pull requests are squash-merged; keep the title in the same format.
5. After the merge, delete the branch. Use `git branch -D <branch>`: after a squash merge Git does not recognise the branch as merged.

---

## 📄 License

This project is licensed under the MIT License.

---

## 👤 Author

**Prateek Nayak**
- GitHub: [@Prat-375](https://github.com/Prat-375)
- Email: prateek.nayak50@gmail.com

---

## 🙏 Acknowledgements

- [Google AI Studio](https://aistudio.google.com) — Gemini API for AI features
- [MongoDB Atlas](https://www.mongodb.com/atlas) — Cloud database
- [Vercel](https://vercel.com) — Frontend hosting
- [Render](https://render.com) — Backend hosting
- Inspired by Duolingo, Anki, and classic RPG games

---

*Built with ❤️ and a deep love for languages*
