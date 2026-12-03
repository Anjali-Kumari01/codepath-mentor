# CodePath Mentor

> **Live Demo:** [https://codepath-mentor-frontend.onrender.com/](https://codepath-mentor-frontend.onrender.com/)

CodePath Mentor is a full-stack Data Structures & Algorithms (DSA) practice platform featuring an interactive code editor, automated test-case evaluation, and AI-powered coding guidance that helps learners reason through problems step by step.

## Key Features

- **Interactive Code Editor (C++, Java, Python):** Powered by Monaco Editor with language-specific starter templates, input/output parsing scaffolding, and per-problem draft persistence.
- **Judge0 API Code Execution:** Compiles and executes submissions in C++, Java, and Python with test-case evaluation (`Accepted`, `Wrong Answer`, `Compilation Error`, `Runtime Error`) and optional custom `stdin` runs.
- **Gemini API AI Mentor:** Provides four progressive levels of guidance—*Conceptual Nudge*, *Approach*, *Algorithm Steps*, and *Debug Guidance*—tailored to the active problem, selected language, current code, and prior hints (with built-in fallback guidance).
- **Curated DSA Problem Library:** Organized by topic and difficulty with search, multi-filter support, problem constraints, examples, and input/output specifications.
- **Local Progress Tracking:** Persists solved/attempted status, completion percentage, difficulty and topic breakdowns, and active session state in `localStorage`.

## Tech Stack

- **Frontend:** React, Vite, Monaco Editor (`@monaco-editor/react`)
- **Backend:** Node.js, Express
- **External APIs:** Judge0 API (code execution), Google Gemini API (AI mentor hints)

## Requirements

- Node.js 18+
- Gemini API key (for live AI hints; built-in fallback guidance works without a key)
- Judge0 CE public endpoint (`https://ce.judge0.com`) is configured by default; optional `JUDGE0_API_KEY` if your endpoint requires one

## Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure the following variables on the backend (keep all API keys server-side only):

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Backend server port | `5000` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS | `https://codepath-mentor-frontend.onrender.com,http://localhost:5173` |
| `GEMINI_API_KEY` | Google Gemini API key for AI Mentor hints | — |
| `GEMINI_MODEL` | Gemini model name | `gemini-2.5-flash` |
| `JUDGE0_URL` | Judge0 API base URL | `https://ce.judge0.com` |
| `JUDGE0_API_KEY` | Optional Judge0 auth / RapidAPI key | — |

## Local Setup

1. Clone or extract the repository and open the project folder in VS Code.
2. Copy `server/.env.example` to `server/.env`:
   ```bash
   cp server/.env.example server/.env
   ```
3. Add your `GEMINI_API_KEY` inside `server/.env`.
4. Install dependencies from the project root:
   ```bash
   npm run install:all
   ```
   *(Or individually: `npm install`, `npm --prefix server install`, `npm --prefix client install`.)*
5. Start both the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
6. Open `http://localhost:5173` in your browser.
