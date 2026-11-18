# Management System for Interior Designer

Web Technology project. Backend in Node.js / Express with MongoDB Atlas, frontend in React (Vite) with Tailwind CSS.

## Logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@studio.com | admin123 |
| Designer | rohan@studio.com | designer123 |
| Client (client portal) | mehta@client.com | client123 |

These are sample accounts created by `npm run seed`.

## Running on a new PC

You need **Node.js 20.19 or newer** (check with `node -v`) and git.

1. Clone the repo

   ```
   git clone <repo-url>
   cd <repo-folder>
   ```

2. Backend

   ```
   cd backend
   npm install
   ```

   Create `backend/.env` (it is not on GitHub because it has the database password). Copy `.env.example` and fill in the values:

   ```
   copy .env.example .env     (Windows)
   cp .env.example .env       (Mac / Linux)
   ```

   - `MONGO_URI` - the Atlas connection string with the real username and password
   - `JWT_SECRET` - any long random text

   Then start it:

   ```
   npm run dev
   ```

   It should print `MongoDB connected` and `Server running on http://localhost:5050`.

3. Frontend (in a second terminal)

   ```
   cd frontend
   npm install
   npm run dev
   ```

   Open http://localhost:5173

The data is in MongoDB Atlas, so it is the same on every PC. Don't run `npm run seed` unless you want to delete everything and reload the sample data.

## If something doesn't work

- **`MongoDB connection failed` / timeout** - in MongoDB Atlas go to Network Access and add the college PC's IP (or `0.0.0.0/0` to allow any IP). Some college Wi-Fi networks block MongoDB; a mobile hotspot usually works.
- **`npm install` errors or `Unsupported engine`** - Node.js is too old, install the current LTS from nodejs.org.
- **`EADDRINUSE` on port 5050** - something else is using the port, change `PORT` in `backend/.env` and `VITE_API_URL` in `frontend/.env` (`VITE_API_URL=http://localhost:<port>/api`).
- **Login says "Network Error"** - the backend isn't running.

## Modules

- Login / register with JWT, roles (admin, designer, client)
- Dashboard
- Clients, projects, tasks
- Project page with tabs: overview, tasks, gallery & documents, quotations
- Quotations with PDF download
- Client portal where the client can see their project and accept quotations
- Team & logins (admin only)

## APIs used

- India Post pincode API - fills city and state from the pincode
- Frankfurter - currency conversion

## Folder structure

```
backend/
  server.js
  scripts/seed.js
  src/
    config/  controllers/  middleware/  models/  routes/  services/  utils/
  uploads/          uploaded files
frontend/
  src/
    api/  components/  context/  hooks/  pages/  utils/
```
