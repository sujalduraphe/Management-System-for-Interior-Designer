# Interior Desk - Management System for Interior Designer

Interior designer studio management system built with React, Express, MongoDB Atlas and Cloudinary.

## Minimum requirements and what is completed

| # | Requirement | Status | Where it is done |
|---|---|---|---|
| 1 | Real database | Done | MongoDB Atlas with Mongoose. 7 collections: users, clients, projects, tasks, expenses, quotations, activity logs |
| 2 | Full CRUD | Done | Create, read, update and delete for clients, projects, tasks, expenses, quotations and team members |
| 3 | Menu navigation | Done | Sidebar menu: Dashboard, Clients, Projects, Tasks, Quotations, Activity log, Team |
| 4 | Local JS file handling | Done | Image preview before upload with FileReader, PDF and document downloads with Blob |
| 5 | Cloud file handling | Done | Project photos and documents are uploaded to Cloudinary, viewed, downloaded and deleted |
| 6 | 20+ UI controls | Done | Text, email, phone, password, number, date, search, file, select, radio, checkbox and textarea inputs, room tag input, client search dropdown, item table, buttons, tabs, modals, toasts, status badges, charts |
| 7 | 3+ navigation levels | Done | Projects > Project page > Tasks / Expenses / Gallery tabs, and Clients > Client > Project |
| 8 | Functional project | Done | All pages and forms tested end to end through the UI |
| 9 | External APIs | Done | Cloudinary (file storage API) and MongoDB Atlas (cloud database) |
| 10 | Error handling | Done | Schema validation, central error middleware, duplicate and invalid id checks, upload size and type limits, 404 page, login expiry, error messages on every page |

## Features completed

- Login and register with passwords hashed using bcrypt and JWT tokens
- Login rate limit of 20 attempts per 15 minutes
- Dashboard with counts, projects by status chart and budget vs spent chart
- Clients with address, search, and project list on the client page
- Projects with rooms, milestones, budget, dates, priority and status
- Project page with Overview, Tasks, Expenses and Gallery tabs
- Budget usage showing amount spent, percentage and over-budget warning
- Tasks with status, priority, due date and overdue highlight
- Expenses by category with paid / unpaid status
- Gallery photos and documents stored on Cloudinary
- Quotations with line items, discount and GST, totals calculated on the server
- Quotation status (draft, sent, accepted, rejected) and PDF download
- Team management and profile with change password
- Activity log of every create, update and delete
- Sample data with 5 clients, 5 projects, quotations, tasks and expenses (`npm run seed`)

## How to run

Backend
```
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

Frontend
```
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173 and log in with admin@studio.com / admin123
