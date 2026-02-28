# 🌀 Silent Spiral

**Personal Mental-State Awareness Companion**

> A private, text-first self-awareness companion. Journal your thoughts, notice emotional patterns, and explore gentle reflections — at your own pace.

⚠️ **Disclaimer**: Silent Spiral is NOT a therapy, diagnostic, or medical application. It does not diagnose, treat, or recommend medical actions. It provides reflection and awareness only.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Guided Journaling** | Daily entries with optional reflective prompts |
| **NLP Emotion Detection** | Transformer-based multi-class emotion analysis (7 emotions) |
| **Pattern & Trend Detection** | Weekly/monthly emotional frequency, intensity trends, behavioral signals |
| **Reflection Prompts** | Context-aware, non-prescriptive self-exploration questions |
| **Insights Dashboard** | Emotion distribution charts, trend visualizations, behavioral observations |
| **Data Export** | User-controlled JSON export of all journal data |
| **Privacy First** | Encrypted storage, no third-party tracking, user owns all data |
| **Safety Layer** | 150+ blocked clinical terms, output post-processing, safe alternative language |

---

## 🏗️ Architecture

```
┌─────────────────────┐     ┌──────────────────────────┐
│  Next.js Frontend   │────▶│   FastAPI Backend         │
│  (React + TypeScript)│     │   (Python 3.10+)          │
│                     │     │                          │
│  • Landing page     │     │  • Auth (JWT + bcrypt)    │
│  • Journal editor   │     │  • Journal CRUD           │
│  • Insights dash    │     │  • Emotion detection (ML) │
│  • Reflection page  │     │  • Trend analysis         │
│  • Settings         │     │  • Safety filter          │
└─────────────────────┘     │  • Prompt generation      │
                            │  • Rate limiting          │
                            └──────────┬───────────────┘
                                       │
                            ┌──────────▼───────────────┐
                            │  SQLite / PostgreSQL      │
                            │  (user data, emotions,    │
                            │   journal entries)        │
                            └──────────────────────────┘
```

### ML Pipeline

```
User Text → Safety Input Filter → DistilRoBERTa Emotion Model
         → Lexicon Fallback → Intensity Scoring → Safety Output Filter
         → Safe Summary Generation
```

**Model**: `j-hartmann/emotion-english-distilroberta-base`
- 7 emotion classes: anger, disgust, fear, joy, neutral, sadness, surprise
- DistilRoBERTa-based (lightweight, fast inference)
- Lexicon fallback for explainability

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.10+** (backend)
- **Node.js 18+** (frontend)
- **pip** and **npm**

### 1. Clone & Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment variables
cp .env.example .env
# Edit .env if needed (change JWT_SECRET_KEY for production!)

# Start the API server
uvicorn app.main:app --reload --port 8000
```

The ML model will auto-download from HuggingFace on the first request (~250MB).

### 2. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Open the App

Visit **http://localhost:3000** in your browser.

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | No | Create account |
| `POST` | `/auth/login` | No | Sign in |
| `GET` | `/auth/me` | Yes | Get current user |
| `POST` | `/journals/` | Yes | Create journal entry (with auto-emotion analysis) |
| `GET` | `/journals/` | Yes | List journal entries |
| `GET` | `/journals/{id}` | Yes | Get specific entry |
| `DELETE` | `/journals/{id}` | Yes | Delete entry |
| `POST` | `/analyze/` | Yes | Analyze text for emotions |
| `GET` | `/insights/trends` | Yes | Get emotion trends (week/month) |
| `GET` | `/insights/weekly` | Yes | Weekly emotion insights |
| `GET` | `/insights/monthly` | Yes | Monthly emotion insights |
| `GET` | `/insights/prompts` | Yes | Personalized reflection prompts |
| `GET` | `/insights/guided-question` | No | Random guided journaling question |
| `GET` | `/health` | No | Health check |

Full API docs: **http://localhost:8000/docs** (Swagger UI)

---

## 🎯 Demo Flow

1. **Visit landing page** → See calming design with feature overview
2. **Create account** → Quick signup with email/password
3. **Write a journal entry** → Use guided prompts or free-write
4. **See emotion analysis** → Dominant emotion, probability bars, intensity score
5. **Check insights dashboard** → Emotion frequency chart, trend patterns, behavioral signals
6. **Explore reflection prompts** → Get context-aware self-exploration questions
7. **Export your data** → Download all entries as JSON from Settings

---

## 🔒 Safety & Ethics

### Hardcoded Protections

- **150+ blocked clinical terms** (depression, anxiety disorder, PTSD, etc.)
- **Diagnosis phrase blocking** ("you have", "this indicates", "you should seek")
- **Output post-processing** on every AI response
- **Safe alternative language** ("You may notice..." instead of "You have...")
- **Disclaimers** in UI, API responses, and footer

### Allowed Language

| ✅ Allowed | ❌ Blocked |
|-----------|-----------|
| "You may notice..." | "You have..." |
| "This has appeared more often..." | "This indicates a disorder..." |
| "Would you like to reflect on..." | "You should seek treatment..." |

---

## 💰 Business Model

| Tier | Features |
|------|----------|
| **Free** | Basic journaling, weekly insights, guided prompts |
| **Premium** | Advanced pattern detection, monthly trends, data export, extended history |

Feature flags are built into both backend (`user.tier`) and frontend (conditional rendering).

---

## 🗂️ Project Structure

```
Mindful/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── database.py          # SQLAlchemy setup
│   │   ├── models.py            # ORM models
│   │   ├── schemas.py           # Pydantic schemas
│   │   ├── auth.py              # JWT authentication
│   │   ├── safety.py            # Ethics & safety filter
│   │   ├── ml/
│   │   │   ├── emotion_detector.py  # HuggingFace pipeline
│   │   │   ├── intensity.py         # Emotional intensity scoring
│   │   │   ├── trend_analyzer.py    # Pattern & trend detection
│   │   │   └── prompt_generator.py  # Reflection prompt engine
│   │   └── routers/
│   │       ├── auth_router.py
│   │       ├── journal_router.py
│   │       ├── analysis_router.py
│   │       └── insights_router.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx         # Landing page
│   │   │   ├── layout.tsx       # Root layout + disclaimer footer
│   │   │   ├── globals.css      # Design system
│   │   │   ├── auth/            # Sign in/up pages
│   │   │   ├── journal/         # Journal editor
│   │   │   ├── dashboard/       # Insights dashboard
│   │   │   ├── reflect/         # Reflection prompts
│   │   │   └── settings/        # Account & data management
│   │   ├── components/
│   │   │   └── Navbar.tsx       # App navigation
│   │   └── lib/
│   │       ├── api.ts           # API client
│   │       └── auth-context.tsx # Auth state management
│   └── .env.local
└── README.md
```

---

## 📋 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Python 3.10+, FastAPI, SQLAlchemy |
| ML | HuggingFace Transformers (DistilRoBERTa) |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | JWT + bcrypt |
| Styling | Custom CSS design system (glassmorphism, dark mode) |

---

## 📄 License

This project is for educational and demonstration purposes. Not intended for clinical or medical use.
