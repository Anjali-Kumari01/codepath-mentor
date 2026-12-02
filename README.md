# CodePath Mentor

A LeetCode-style DSA practice platform with Judge0 code execution and progressive Gemini AI mentoring across 50 problems in C++, Java, and Python.

## Requirements
- Node.js 18+
- Gemini API key (for live AI hints; built-in offline fallback hints work even without a key)
- Judge0 CE public endpoint (`https://ce.judge0.com`) is configured by default; optional `JUDGE0_API_KEY` if your endpoint requires one

## Setup
1. Extract the project and open the folder in VS Code.
2. Copy `server/.env.example` to `server/.env`:
   ```bash
   cp server/.env.example server/.env
   ```
3. Add your Gemini API key to `GEMINI_API_KEY` inside `server/.env` (keep secrets out of `client/`).
4. Install dependencies from the project root:
   ```bash
   npm run install:all
   ```
   (Or individually: `npm install`, `npm --prefix server install`, `npm --prefix client install`.)
5. Start both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
6. Open `http://localhost:5173` in your browser.

## Features
- **50 DSA Problems**: Problem-specific starter code in C++, Java, and Python with input/output parsing, constraints, and examples.
- **Monaco Editor + Judge0 Execution**: Evaluates all test cases (Accepted, Wrong Answer, Compilation Error, Runtime Error, Time Limit) plus optional custom `stdin`.
- **Progressive 4-Level AI Mentor**: Conceptual Nudge → Approach → Algorithm Steps → Debug Guidance, considering your language, current code, and previous hints (with offline fallback).
- **Problem Library & Progress Tracking**: Search by title or `#id`, filter by topic/difficulty/status, auto-save drafts per problem & language, and track solved/unsolved counts, completion percentage, difficulty breakdown, and topic breakdown via `localStorage`.
