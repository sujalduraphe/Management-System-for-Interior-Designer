# Management System for Interior Designer

Web Technology project. Backend in Node.js / Express with MongoDB Atlas, frontend in plain HTML, CSS and JavaScript (no framework, no build step). The frontend talks to the backend REST API with `fetch()` and a JWT token.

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

3. Open http://localhost:5050 in the browser

   The Express server also serves the frontend (the `frontend` folder), so there is only one server to start. There is nothing to install for the frontend.

   You can also open the HTML files with VS Code Live Server while the backend is running; they will call the API at `http://localhost:5050` (set in `frontend/js/api.js`, `BACKEND_URL`).

The data is in MongoDB Atlas, so it is the same on every PC. Don't run `npm run seed` unless you want to delete everything and reload the sample data.

## If something doesn't work

- **`MongoDB connection failed` / timeout** - in MongoDB Atlas go to Network Access and add the college PC's IP (or `0.0.0.0/0` to allow any IP). Some college Wi-Fi networks block MongoDB; a mobile hotspot usually works.
- **`npm install` errors or `Unsupported engine`** - Node.js is too old, install the current LTS from nodejs.org.
- **`EADDRINUSE` on port 5050** - something else is using the port, change `PORT` in `backend/.env` and open `http://localhost:<port>`. (If you use Live Server, also change `BACKEND_URL` in `frontend/js/api.js`.)
- **Login says "Network error"** - the backend isn't running.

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
frontend/           plain HTML pages, served by Express
  index.html  login.html  register.html  404.html
  dashboard.html
  clients.html  client.html  client-form.html
  projects.html  project.html  project-form.html     (project.html has the tabs)
  tasks.html
  quotations.html  quotation.html  quotation-form.html
  users.html  profile.html
  portal.html  portal-project.html  portal-quotations.html  portal-quotation.html
  css/style.css     all styles
  js/api.js         fetch + JWT, formatting, toast, modal, shared widgets
  js/layout.js      login check, role check, sidebar and header
  js/task-form.js   add / edit task popup
  js/pages/*.js     one script per page
```
