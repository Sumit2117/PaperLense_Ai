# PaperLens AI 🔬

> **Transform complex research papers into visual, beginner-friendly explanations powered by Google Gemini AI.**

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (Next.js)                        │
│  Landing (/) → Processing (/processing/[id]) → Paper Page   │
│                    SWR Polling every 2s                      │
└──────────────────┬──────────────────────────────────────────┘
                   │ HTTP
┌──────────────────▼──────────────────────────────────────────┐
│              Next.js API Routes (Node.js)                    │
│  POST /api/analyze   GET /api/status/[id]   GET /api/paper  │
│                    BullMQ Worker                             │
└──────┬───────────────────────┬──────────────────────────────┘
       │ Redis Queue            │ Prisma ORM
┌──────▼──────┐        ┌───────▼──────┐
│    Redis    │        │  PostgreSQL   │
│  (BullMQ)  │        │  (Papers DB)  │
└─────────────┘        └──────────────┘
       │ HTTP POST /process
┌──────▼──────────────────────────────────────────────────────┐
│           Python FastAPI Microservice (:8000)                │
│   PyMuPDF Extraction → Gemini 1.5 Flash → JSON Response     │
└─────────────────────────────────────────────────────────────┘
```

---

## Quick Start

### Prerequisites
- Node.js 20+ (LTS)
- Python 3.11+
- Docker Desktop (for PostgreSQL + Redis)
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)

### 1. Clone & Configure

```bash
git clone <your-repo-url>
cd PaperLenseAi
```

### 2. Start Infrastructure

```bash
# Start PostgreSQL + Redis + Python service
docker-compose up -d
```

### 3. Configure Environment Variables

**`frontend/.env`**
```env
DATABASE_URL="postgresql://paperlens:paperlens@localhost:5432/paperlens?schema=public"
REDIS_URL="redis://localhost:6379"
PYTHON_SERVICE_URL="http://localhost:8000"
GEMINI_API_KEY="your-gemini-api-key-here"
```

**`backend-python/.env`**
```env
GEMINI_API_KEY="your-gemini-api-key-here"
NEXTJS_PUBLIC_DIR=../frontend/public
```

### 4. Set Up the Database

```bash
cd frontend
npx prisma migrate dev --name init
npx prisma generate
```

### 5. Run the Frontend

```bash
cd frontend
npm run dev
```

App is now live at **http://localhost:3000** 🚀

### 6. (Optional) Run Python Service Locally

```bash
cd backend-python
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

---

## Features

| Feature | Description |
|---|---|
| 📄 **Multi-input** | Paste text, upload PDF, or enter arXiv URL |
| 🧠 **AI Summary** | Problem + method summaries in plain language |
| 🏷️ **Key Concepts** | Interactive concept chips with definitions |
| 🧮 **Math Made Simple** | Every equation with a human-friendly explanation |
| 🗺️ **Mind Map** | Interactive React Flow knowledge graph |
| 🃏 **Learning Cards** | 5 structured cards: Problem, Idea, Method, Result, Application |
| 📊 **Progress Tracking** | Real-time 4-step processing indicator |
| 📁 **PDF Preview** | Embedded PDF viewer for source documents |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15 (App Router), Tailwind CSS, React Flow |
| **API** | Next.js API Routes (Node.js) |
| **Queue** | BullMQ + Redis |
| **Database** | PostgreSQL + Prisma ORM |
| **AI Service** | Python FastAPI + PyMuPDF + Google Gemini 1.5 Flash |
| **Deployment** | Docker Compose |

---

## Folder Structure

```
PaperLenseAi/
├── frontend/                  # Next.js application
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx          # Landing page
│   │   │   ├── processing/[id]/  # Processing stepper
│   │   │   ├── paper/[id]/       # Visual explanation
│   │   │   └── api/              # API routes
│   │   ├── components/
│   │   │   └── paper/MindMapView.tsx
│   │   └── lib/
│   │       ├── prisma.ts
│   │       ├── queue.ts
│   │       └── utils.ts
│   └── prisma/
│       └── schema.prisma
│
├── backend-python/            # FastAPI microservice
│   ├── main.py               # API + LLM orchestration
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
│
├── docker-compose.yml
└── README.md
```

---

## API Reference

### `POST /api/analyze`
Submit text or URL for analysis.
```json
{ "sourceType": "text", "text": "..." }
{ "sourceType": "url", "url": "https://arxiv.org/abs/..." }
```

### `POST /api/upload`
Upload a PDF file (multipart/form-data).

### `GET /api/status/[id]`
Poll for job status. Returns `{ status: "pending|processing|completed|failed" }`.

### `GET /api/paper/[id]`
Get complete paper data including `analysisJson`.

---

## License
MIT
