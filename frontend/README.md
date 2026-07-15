# AxiomCheck Frontend

React + Vite user interface for assignment selection, submission, and grading results.

## Backend Connection

- In development, requests to `/api` and `/health` are proxied by Vite to `http://127.0.0.1:8000`.
- In production, set `VITE_API_BASE` if backend is hosted on a different origin.

Examples:

- Same-origin deployment: no `VITE_API_BASE` needed
- Separate backend host: `VITE_API_BASE=https://api.example.com`

## Local Run

From project root:

1. Run `start_servers.bat` to launch backend and frontend together.

Or manually:

1. Backend: `python -m uvicorn backend.main:app --reload --port 8000`
2. Frontend: `cd frontend && npm install && npm run dev`

## Folder Notes

- `src/api.js`: central API base handling and request wrappers
- `vite.config.js`: dev proxy for backend integration
- `src/components/`: feature components for student/instructor flows
