# UniConnect

A full-stack university networking platform connecting students, alumni, teachers, and recruiters.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 + Vite, React Router, Lucide Icons, Firebase (Firestore, Storage, Auth), face-api.js, TanStack Query |
| **Backend** | Flask, SQLAlchemy, Flask-JWT-Extended, Flask-CORS, SQLite |
| **AI** | DeepSeek API integration |

## Features

- 🔐 **Authentication** — JWT login, registration, Face ID, voice authentication
- 💬 **Real-time Messaging** — Firebase-powered conversations
- 📅 **Events** — Create, RSVP, and manage events
- 💼 **Jobs Board** — Post and browse job listings
- 🎓 **Career Paths** — Guided career exploration
- 🤖 **AI Tools** — AI-powered study & career assistance
- 📝 **Forums** — Community discussions
- 📊 **Grades Tracker** — Academic performance tracking
- 📆 **Timetable** — Class schedule management
- 📄 **Resume Builder** — Create and export resumes
- 🎤 **Interview Prep** — Practice interview questions
- 🤝 **Networking** — Mentors, study groups, coffee chats
- ⚡ **Productivity** — Goals, notes, deadlines
- 🔍 **Spotlight Search** — Cmd+K command palette

## Getting Started

### Backend
```bash
cd uniconnect-backend
pip install -r requirements.txt
python run.py
# API runs at http://localhost:5000
```

### Frontend
```bash
cd uniconnect-react
npm install
npm run dev
# App runs at http://localhost:5173
```

### Environment Variables
Copy `uniconnect-react/.env.example` to `uniconnect-react/.env` and fill in your API keys.

## Demo Accounts
| Email | Password | Role |
|-------|----------|------|
| test@test.com | password123 | Student |
| john@university.edu | password123 | Alumni |
| teacher@university.edu | password123 | Teacher |
| admin@university.edu | password123 | Admin |
