# API integration notes

The typed services in this folder follow the EduCore Backend `main` branch contracts (`/api/v1`). They cover authentication, tenant switching and memberships, students, groups, class sessions, attendance, exams, invoices, payments, expenses, reports, file upload/download tickets, notifications, communication preferences, subscriptions, platform operations, and AI exam draft jobs.

## Configuration

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the backend base ending in `/api/v1`. For local Docker, the backend README exposes `http://localhost:8082`. Configure `Cors:AllowedOrigins` on the backend to include the frontend origin (usually `http://localhost:5173`) and allow credentials. The session cookie is HttpOnly; the frontend sends it with `credentials: include`. Write requests add `X-CSRF-Token` from the readable CSRF cookie. Keep frontend and API on the same site so the browser can send and read that CSRF cookie.

`VITE_AUTH_MODE=api` switches the login page and session context to backend cookie authentication. It does not, by itself, switch dashboard and role pages away from preview data; those pages should be connected to the relevant services as their workflows are finalized. `preview` keeps the current local role chooser.

## Backend coverage gaps to resolve before calling every screen live

- The checked backend branch supports tenant membership roles `Owner` and `Secretary`; the UI also presents teacher, student, and solo-teacher portals. Those roles need backend identities, permissions, and/or an explicit frontend role mapping.
- Backend APIs provide AI exam drafts and review jobs. There is no chat, study-plan, practice-quiz, hint, or student-insights endpoint in this branch.
- There is no teacher directory, assignment submission/grading, group announcement, parent conversation, student file listing, or student portal authentication endpoint. File upload tickets exist, but the UI cannot list uploaded files from this API.
- The student/secretary username invitation flow currently works in preview storage in the same browser. Cross-device account activation needs backend endpoints to create the managed account and persist/verify its credentials; do not use browser storage for production credentials.
- Finance APIs provide invoices, payments, expenses, and reports. A separate daily journal workflow is not exposed.

These are product/API contract gaps, not URL configuration issues. Do not substitute mock responses in API mode for these flows.
