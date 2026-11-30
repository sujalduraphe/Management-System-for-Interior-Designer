# Interior Desk

Management system for an interior design studio. The studio team manages clients, projects, tasks, expenses and quotations.

Web Technology project, MCA.

## Tech stack

- Frontend: React (Vite), React Router
- Backend: Node.js, Express
- Database: MongoDB Atlas (Mongoose)
- File storage: Cloudinary
- Other: JWT authentication, pdfkit for quotation PDFs, Recharts for charts

## Features

- Login and registration
- Dashboard with counts, charts (quotation value by month, projects by status, budget vs spent) and tasks due this week
- Clients: add, edit, delete, search
- Projects: rooms, milestones, budget, status filter
- Project page with tabs: overview, tasks, gallery and documents, quotations
- Photo and document upload to Cloudinary, with download and delete
- Tasks: add, edit, mark done, search
- Project expenses: category, vendor, paid status, budget usage bar
- Activity log of every add, edit and delete
- Quotations: line items, discount, GST, PDF download, duplicate
- Project overview: site weather forecast and a saved colour palette
- Team: add, edit and delete user logins

## External APIs

| API | Use |
|---|---|
| Open-Meteo API | 7-day weather forecast for the project site |
| The Color API | Generates a colour palette for a project from a base colour |
| Cloudinary API | Stores project photos and documents |

## Setup

Requires Node.js 20.19 or newer.

### Backend

```
cd backend
npm install
cp .env.example .env
npm run dev
```

Fill in `backend/.env`:

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5050) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret used to sign login tokens |
| `JWT_EXPIRES_IN` | Login expiry (default 7d) |
| `CLIENT_URL` | Frontend URL allowed by CORS |
| `COMPANY_*` | Studio details shown on quotation PDFs |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary account. If empty, files are saved in `backend/uploads` |

### Frontend

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The API address can be changed with `VITE_API_URL` in `frontend/.env`.

### Sample data

```
cd backend
npm run seed
```

This deletes all existing data and loads sample records.

| Email | Password |
|---|---|
| admin@studio.com | admin123 |
| rohan@studio.com | designer123 |

## Folder structure

```
backend/
  server.js
  scripts/seed.js
  src/
    app.js
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    utils/
  uploads/

frontend/
  index.html
  src/
    main.jsx
    App.jsx
    api.js
    fileUtils.js
    style.css
    components/
    pages/
```

## API routes

| Route | Description |
|---|---|
| `/api/auth` | Register, login, profile, change password |
| `/api/clients` | Clients CRUD |
| `/api/projects` | Projects CRUD, gallery, documents |
| `/api/tasks` | Tasks CRUD |
| `/api/expenses` | Expenses CRUD |
| `/api/quotations` | Quotations CRUD, PDF, duplicate |
| `/api/users` | User accounts |
| `/api/external` | Site weather, colour palette |
| `/api/dashboard` | Dashboard counts and chart data |
| `/api/activity` | Activity log |

## Troubleshooting

- MongoDB connection timeout: add your IP address in MongoDB Atlas under Network Access.
- Port 5050 already in use: change `PORT` in `backend/.env` and `VITE_API_URL` in `frontend/.env`.
- "Network error" on login: the backend is not running.
- Uploads go to `backend/uploads` instead of Cloudinary: the Cloudinary keys are missing in `backend/.env`.
