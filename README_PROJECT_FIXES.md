MediAssist2.0 - Fixed & Structured (MERN)
=======================================

What I changed
--------------
- Replaced fragile Mongo-dependent pieces with a stable local JSON-backed storage for demo (server/dbfile.js & server/data.json).
- Ensured register/login endpoints respond with consistent JSON { success, message, ... }.
- Added reminders/patients simple routes to persist reminders and patient links in server/data.json.
- Patched client Register.jsx to correctly handle backend responses and show error messages.
- Kept original project structure, only modified server route files and a small client fix for registration.
- Included data.json so the app persists data locally in the server folder (suitable for demo / review).

How to run locally (development)
--------------------------------
1. Server
   cd server
   npm install
   npm run dev
   - Server will start at http://localhost:5000
   - API endpoints are mounted under /api/... (e.g., /api/auth/register)

2. Client
   cd client
   npm install
   npm run dev
   - Frontend dev server will run (usually port 3000). It is configured to call backend at http://localhost:5000/api

Quick test
----------
- Register a patient via /register, register a caretaker via /register (choose role).
- Login as caretaker -> add patient (use patient email).
- Caretaker -> create reminder for that patient with time_iso (ISO string) near current time.
- Login as patient -> patient dashboard should poll for due reminders and (if browser supports) speak them.

Notes & Next steps
------------------
- This setup uses a lightweight JSON file for persistence (server/data.json). It is fine for demos. For production use, migrate back to MongoDB or PostgreSQL.
- If you want JWT-protection enforced on routes, I can add a middleware to require the token in Authorization header.
- If you want me to add automatic speech/UI buttons to mark taken, I can patch the client UI next.

If anything breaks while running, paste the terminal output here and I'll fix it immediately.
Good luck on your review — we're almost there! 💚
