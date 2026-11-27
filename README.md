# Interior Desk

Management system for an interior design studio. Staff manage clients, projects, tasks and quotations. Clients log in to a portal to follow their projects and accept or reject quotations.

Web Technology project, MCA.

## Tech stack

- Frontend: React (Vite), React Router
- Backend: Node.js, Express
- Database: MongoDB Atlas (Mongoose)
- File storage: Cloudinary
- Other: JWT authentication, pdfkit for quotation PDFs, Recharts for charts

## Features

- Login and registration with three roles: admin, designer, client
- Dashboard with counts, charts (quotation value by month, projects by status, budget vs spent) and tasks due this week
- Clients: add, edit, delete, search, export to CSV / JSON, import from CSV / JSON
- Projects: rooms, milestones, budget, status filter, export to CSV
- Project page with tabs: overview, tasks, gallery and documents, quotations
- Photo and document upload to Cloudinary, with download and delete
- Tasks: add, edit, mark done, search, export to CSV
- Project expenses: category, vendor, paid status, budget usage bar, export to CSV
- Activity log of every add, edit and delete
- Quotations: line items, discount, GST, PDF download, duplicate, currency conversion
- Team and logins (admin only)
- Client portal: projects, documents, quotation approval, feedback

## External APIs

| API | Use |
|---|---|
| India Post Pincode API | Fills city and state from a pincode |
| Frankfurter API | Converts quotation amounts from INR to other currencies |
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

| Role | Email | Password |
|---|---|---|
| Admin | admin@studio.com | admin123 |
| Designer | rohan@studio.com | designer123 |
| Client | mehta@client.com | client123 |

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
| `/api/users` | User accounts (admin) |
| `/api/portal` | Client portal |
| `/api/external` | Pincode lookup, currency conversion |
| `/api/dashboard` | Dashboard counts and chart data |
| `/api/activity` | Activity log |

## Troubleshooting

- MongoDB connection timeout: add your IP address in MongoDB Atlas under Network Access.
- Port 5050 already in use: change `PORT` in `backend/.env` and `VITE_API_URL` in `frontend/.env`.
- "Network error" on login: the backend is not running.
- Uploads go to `backend/uploads` instead of Cloudinary: the Cloudinary keys are missing in `backend/.env`.
