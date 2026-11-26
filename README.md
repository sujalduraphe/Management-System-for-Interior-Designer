
- **Backend:** Node.js + Express 5, MongoDB Atlas with Mongoose, JWT authentication
- **Frontend:** React (Vite) using only basic React: function components, `useState`, `useEffect`, React Router and `fetch()`. Plain CSS in `src/style.css`, no UI library.
- **Cloud storage:** Cloudinary for gallery photos and documents (falls back to `backend/uploads` when not configured)
- **Two servers in development:** Express API on `http://localhost:5050`, React on `http://localhost:5173`


---

## Sample logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@studio.com | admin123 |
| Designer | rohan@studio.com | designer123 |
| Client (client portal) | mehta@client.com | client123 |

`npm run seed` creates these accounts along with sample clients, projects, tasks, quotations and activity.

---

## Running the project

You need **Node.js 20.19 or newer** (check with `node -v`) and git.

1. **Clone the repo**

   ```
   git clone <repo-url>
   cd <repo-folder>
   ```

2. **Install the backend**

   ```
   cd backend
   npm install
   ```

3. **Create `backend/.env`.** It is not on GitHub because it holds the database password. Copy the example file and fill in the values:

   ```
   copy .env.example .env     (Windows)
   cp .env.example .env       (Mac / Linux)
   ```

   | Variable | Purpose |
   |---|---|
   | `PORT` | Port the server runs on (default `5050`) |
   | `MONGO_URI` | MongoDB Atlas connection string with the real username and password |
   | `JWT_SECRET` | Any long random text, used to sign login tokens |
   | `JWT_EXPIRES_IN` | How long a login lasts (default `7d`) |
   | `CLIENT_URL` | Frontend origin allowed by CORS |
   | `COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_PHONE`, `COMPANY_EMAIL`, `COMPANY_GST` | Studio details printed at the top of quotation PDFs |
   | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary account (free) for cloud file storage. Leave empty to save files in `backend/uploads` |

4. **Start the server**

   ```
   npm run dev      (auto-restarts on code changes, uses nodemon)
   npm start        (plain node)
   ```

   It should print `MongoDB connected` and `Server running on http://localhost:5050`.

5. **Start the React frontend** in a second terminal

   ```
   cd frontend
   npm install
   npm run dev
   ```

   Open **http://localhost:5173**. The frontend calls the API at `http://localhost:5050`. To change it, create `frontend/.env` with `VITE_API_URL=http://localhost:<port>`.

6. **Optional: load the sample data**

   ```
   npm run seed
   ```

   **Warning:** this **deletes everything** in the database and reloads the sample data. The data lives in MongoDB Atlas, so it is shared by every PC. Don't run the seed on a database you care about.

---

## User roles and permissions

There are three roles. The sidebar only shows pages the logged-in user is allowed to open, and the backend checks the role again on every API call.

| Feature | Admin | Designer | Client |
|---|:-:|:-:|:-:|
| Dashboard and activity log | ✓ | ✓ | |
| Clients: view, add, edit, delete | ✓ | ✓ | |
| Projects, milestones, gallery, documents | ✓ | ✓ | |
| Tasks | ✓ | ✓ | |
| Quotations: create, edit, duplicate, PDF | ✓ | ✓ | |
| Team & logins (manage user accounts) | ✓ | | |
| My profile and change password | ✓ | ✓ | ✓ |
| Client portal (own projects and quotations only) | | | ✓ |

- Anyone who signs up on the **register page** gets a **designer** account. The role is never taken from the sign-up form, so nobody can register themselves as an admin.
- **Client portal logins** can only be created by an admin on the Team & logins page, and each one must be linked to a client record.

---

## Features

### 1. Authentication and profile
- **Register** with name, email, phone and password. Passwords need at least 6 characters.
- **Log in** with email and password. The server returns a JWT, the browser stores it, and it is sent with every API request.
- After login, staff go to the dashboard and clients go to the portal.
- **Protected pages:** a page opened without a valid login redirects to the login page, and a page opened with the wrong role is blocked.
- **My profile:** update your name, phone and designation, and change your password. Changing the password requires the current one.
- **Logout** clears the stored token.

### 2. Dashboard (staff)
- Counters for total clients, total projects, active projects (design, approved or in progress), open tasks and **overdue tasks**.
- **Tasks due this week:** up to 6 unfinished tasks due in the next 7 days or already overdue, with their project and assignee.
- The backend also returns the latest 10 activity log entries; the dashboard card for them is currently hidden.

### 3. Clients
- **List** of all clients, searchable by name, phone or city.
- **Add / edit client:** name, email, phone, address (street, city, state, pincode) and notes.
- **Pincode auto-fill:** typing a 6-digit Indian pincode fills in the city and state automatically, using the India Post API.
- **Client details page:** contact details, address, notes and all of the client's projects.
- **Export** the client list as a **CSV** or **JSON** file, created in the browser with `Blob` (no server call).
- **Import** clients from a **CSV or JSON** file. The browser reads the file with `FileReader`, then creates each client through the API. Bad rows are reported and skipped.
- **Delete:** a client who still has projects cannot be deleted. Delete the projects first.

### 4. Projects
- **List** of all projects, searchable by title or location, filterable by status, with client, status and budget.
- **Export** the project list as a CSV file.
- **Add / edit project:**
  - Title, description and client. The client field is a searchable picker.
  - Assigned designer.
  - Property type: apartment, villa, bungalow, office, retail, restaurant, hotel or other.
  - Design style: modern, contemporary, minimalist, traditional, industrial, scandinavian, bohemian, luxury or other.
  - **Rooms:** type a room and press Enter to add it as a tag. Click a tag to remove it.
  - Location, area in sq ft, budget (₹), priority (low, medium or high), start date and end date. The end date cannot be before the start date.
  - Status: enquiry → design → approved → in progress → on hold → completed → cancelled.
  - **Milestones:** a list of steps, each with a title, a due date and a done tick.
- **Project page with 4 tabs:**
  - **Overview:** project details, budget, task counts (to do, in progress, done), milestones with tick boxes, and the client's feedback once given.
  - **Tasks:** this project's tasks sorted by due date. You can add, edit and tick off tasks here.
  - **Gallery & documents:**
    - Choose photos (JPG, PNG, WEBP or GIF, up to 10 at a time) with a caption and a tag: site photo, design, render, before, after or other. The browser checks type and size and shows **previews** (`FileReader`) before uploading.
    - Files are uploaded to **Cloudinary** when it is configured, otherwise saved in `backend/uploads`. The page shows which one is in use.
    - Upload documents such as contracts, floor plans and BOQs (PDF, Word, Excel or images).
    - Each file can be up to **5 MB**. Documents can be downloaded or deleted.
  - **Quotations:** every quotation made for this project.
- **Delete project:** also deletes all of its tasks and quotations.

### 5. Tasks
- **All tasks page** across every project, searchable and sorted by due date.
- **Add / edit task** in a popup: project, title, description, assigned team member, status (to do, in progress or done), priority and due date.
- **Quick complete:** tick the checkbox in the list to mark a task done, or untick it to reopen the task.
- **Hide finished tasks** checkbox, and **Export CSV**.

### 6. Quotations
- **List** of all quotations, searchable, with number, client, project, total and status.
- **Create / edit quotation:**
  - Pick a project. The client is filled in automatically from that project.
  - **Line items:** add or remove rows, each with a description, room, quantity, unit and rate.
  - Units: piece, set, sqft, sqm, rft, litre, kg, roll, box or lumpsum.
  - **Live totals** recalculate as you type: subtotal, discount %, GST % (default 18%) and grand total.
  - Notes, issue date and status (draft, sent, accepted or rejected).
- **Automatic numbering:** quotations are numbered QT-1, QT-2, QT-3 and so on.
- **Server-side calculation:** the backend recalculates every line amount and total before saving, so totals can't be faked from the browser.
- **Quotation page:**
  - Shows the full quotation, with a dropdown to change its status.
  - Shows the client's response and comment, if the client has responded.
  - **Download PDF:** a printable quotation with the studio's details, the client's address, the item table, the totals and the notes.
  - **Duplicate:** copies the quotation as a new draft with a new number.
  - **Currency converter:** converts the total (or any amount) from INR to USD, EUR, GBP and more, using the Frankfurter API. Useful for NRI / foreign clients.
  - **Delete.**

### 7. Team & logins (admin only)
- List all user accounts with their role, designation and the date they joined.
- **Add a team member** (admin or designer) or a **client portal login**. A client login must be linked to a client record.
- Edit or delete users.
- An admin cannot delete their own account or remove their own admin role, so the system can never be left without an admin.

### 8. Client portal (client role)
A logged-in client only ever sees **their own** data.
- **Portal home:** welcome message, the client's projects, and a count of quotations waiting for a decision.
- **Project page:** status, dates, milestones with their progress, task progress counts, the photo gallery, documents to download, and quotations for the project.
- **Feedback:** once a project is **completed**, the client can give it a 1-5 star rating and a comment. The feedback then appears on the staff project page.
- **Quotations:** the client sees every quotation sent to them (drafts stay hidden), can open each one and download its PDF.
- **Accept or reject:** for a quotation in "sent" status, the client chooses accept or reject and can add a comment for the designer. A quotation can only be answered once.

### 9. Activity log
Creating, updating and deleting clients, projects, tasks, quotations and users is recorded with the user and time.

### 10. General UI
- Responsive layout with a sidebar and header.
- Toast messages for success and errors.
- A confirmation box before anything is deleted.
- Popup forms (modal) for tasks and users.
- Loading states.
- A custom **404 page** for unknown URLs.

---

## Business rules

| Rule | Where it applies |
|---|---|
| A client with projects can't be deleted | Clients |
| Deleting a project deletes its tasks and quotations | Projects |
| The end date must be on or after the start date | Projects |
| A quotation needs at least one line item | Quotations |
| Discount is between 0 and 100% | Quotations |
| Line amount = qty × rate; total = (subtotal − discount) + GST | Quotations (calculated on the server) |
| Clients never see draft quotations | Portal |
| A client can only answer a quotation in "sent" status, once | Portal |
| Feedback is only allowed on completed projects | Portal |
| Self-registration always creates a designer account, never an admin | Auth |
| A client portal login must be linked to a client | Team & logins |
| An admin can't delete their own account or demote themselves | Team & logins |
| Uploads are limited to allowed file types and 5 MB each | Gallery & documents |

---

## Security

- **Passwords are hashed** with bcrypt and never returned by the API.
- **JWT authentication** protects every route except register and login.
- **Role-based access** is checked on the server for every route, not just hidden in the menu.
- **Clients are restricted to their own data:** every portal query is filtered by the client the login is linked to.
- **Rate limiting** on login and register: 20 attempts per 15 minutes per IP address, to slow down password guessing.
- **Helmet** sets secure HTTP headers, and **CORS** only allows the configured frontend origins.
- **Whitelisted fields:** only allowed fields are copied from request bodies, so a user can't set something like their own role.
- **Uploads** are checked by file type and size and saved under random file names.
- **Output escaping:** React escapes user text automatically when it renders it, which prevents XSS.

---

## Data models

| Model | Main fields |
|---|---|
| **User** | name, email (unique), password (hashed), phone, role (`admin` / `designer` / `client`), designation, client (portal logins only) |
| **Client** | name, email, phone, address {street, city, state, pincode}, notes, createdBy |
| **Project** | title, description, client, designer, propertyType, style, rooms[], location, areaSqft, budget, status, priority, startDate, endDate, milestones[], gallery[], documents[], feedback {rating, comment}, createdBy |
| **Task** | project, title, description, assignedTo, status (`todo` / `in_progress` / `done`), priority, dueDate, createdBy |
| **Quotation** | quoteNumber, title, project, client, items[], subtotal, discountPercent, discountAmount, taxRate, taxAmount, total, status, issueDate, notes, clientResponse {respondedAt, comment}, createdBy |
| **ActivityLog** | user, action, entity, entityId, message |
| **Counter** | running number per prefix, used for QT-1, QT-2, ... |

Shared sub-schemas:
- **lineItem:** description, room, quantity, unit, rate, amount
- **file:** filename, originalName, mimetype, size, caption, tag, uploadedAt

All models have `createdAt` / `updatedAt` timestamps.

---

## REST API reference

Base URL: `http://localhost:5050/api`. Every route except register, login and health needs an `Authorization: Bearer <token>` header.

List endpoints accept `?search=`, `?sort=` (default newest first) and filters such as `?project=<id>`.

### Auth: `/api/auth`
| Method | Route | Description |
|---|---|---|
| POST | `/register` | Create a designer account (rate limited) |
| POST | `/login` | Log in and get a token (rate limited) |
| GET | `/me` | Current user |
| PUT | `/profile` | Update own profile |
| PUT | `/change-password` | Change own password |

### Dashboard (admin, designer)
| Method | Route | Description |
|---|---|---|
| GET | `/api/dashboard` | Counters, tasks due this week, recent activity |
| GET | `/api/activity` | Latest 50 activity log entries |

### Clients: `/api/clients` (admin, designer)
| Method | Route | Description |
|---|---|---|
| GET | `/` | List or search clients |
| POST | `/` | Create a client |
| GET | `/:id` | Client with their projects |
| PUT | `/:id` | Update a client |
| DELETE | `/:id` | Delete a client (blocked if they have projects) |

### Projects: `/api/projects` (admin, designer)
| Method | Route | Description |
|---|---|---|
| GET | `/` | List or search projects |
| POST | `/` | Create a project |
| GET | `/:id` | Project with its task summary |
| PUT | `/:id` | Update a project, including milestones and status |
| DELETE | `/:id` | Delete a project with its tasks and quotations |
| POST | `/:id/gallery` | Upload images (multipart field `images`, max 10) |
| DELETE | `/:id/gallery/:imageId` | Delete an image |
| POST | `/:id/documents` | Upload a document (multipart field `document`) |
| GET | `/:id/documents/:docId/download` | Download a document |
| DELETE | `/:id/documents/:docId` | Delete a document |

### Tasks: `/api/tasks` (admin, designer)
| Method | Route | Description |
|---|---|---|
| GET | `/` | List or search tasks (`?project=` to filter) |
| POST | `/` | Create a task |
| GET | `/:id` | Get a task |
| PUT | `/:id` | Update a task |
| DELETE | `/:id` | Delete a task |

### Quotations: `/api/quotations` (admin, designer)
| Method | Route | Description |
|---|---|---|
| GET | `/` | List or search quotations (`?project=` to filter) |
| POST | `/` | Create a quotation |
| GET | `/:id` | Get a quotation |
| PUT | `/:id` | Update a quotation or its status |
| DELETE | `/:id` | Delete a quotation |
| GET | `/:id/pdf` | Download the PDF |
| POST | `/:id/duplicate` | Copy as a new draft |

### Users: `/api/users`
| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/team` | admin, designer | Staff list for "assign to" dropdowns |
| GET | `/` | admin | List users |
| POST | `/` | admin | Create a staff member or client login |
| GET | `/:id` | admin | Get a user |
| PUT | `/:id` | admin | Update a user |
| DELETE | `/:id` | admin | Delete a user |

### Client portal: `/api/portal` (client)
| Method | Route | Description |
|---|---|---|
| GET | `/overview` | Own projects and the number of pending quotations |
| GET | `/projects/:id` | Own project with task counts and quotations |
| GET | `/projects/:id/documents/:docId/download` | Download a project document |
| POST | `/projects/:id/feedback` | Rate a completed project `{ rating, comment }` |
| GET | `/quotations` | Own quotations (no drafts) |
| GET | `/quotations/:id` | Get one quotation |
| PUT | `/quotations/:id/respond` | `{ decision: "accepted" \| "rejected", comment }` |
| GET | `/quotations/:id/pdf` | Download the PDF |

### Other
| Method | Route | Description |
|---|---|---|
| GET | `/api/external/pincode/:pincode` | City and state for an Indian pincode |
| GET | `/api/external/currency?amount=&from=INR&to=USD` | Currency conversion |
| GET | `/api/health` | Health check, returns `{ status: "ok", storage: "cloudinary" \| "local" }` |
| GET | `/uploads/...` | Serves uploaded images |

Errors come back as JSON `{ "message": "..." }` with the right status code: 400 for bad input, 401 when not logged in, 403 for the wrong role, 404 when not found, 409 for a conflict, and 502 when the external API fails.

---

## External APIs

1. **India Post Pincode API** (`api.postalpincode.in`) fills in the city and state on the client form from a 6-digit pincode. The call goes through our backend (`/api/external/pincode/:pincode`) with an 8-second timeout.
2. **Frankfurter API** (`api.frankfurter.dev`, European Central Bank rates) converts quotation amounts from INR to other currencies (`/api/external/currency`).
3. **Cloudinary API** stores gallery photos and documents in the cloud: upload, view, download and delete. Images are stored as `image`, PDFs / Word / Excel as `raw` files.

If an external service is down or slow, the backend answers with status **502** and a clear message instead of crashing.

---

## Folder structure

```
backend/
  server.js                 starts the server, connects to MongoDB
  scripts/seed.js           wipes the database and loads sample data
  uploads/                  uploaded images and documents
  src/
    app.js                  Express setup, middleware, routes
    config/db.js            MongoDB connection
    controllers/            request handlers (auth, client, project, task, quotation,
                            user, dashboard, portal, external)
    middleware/             auth (JWT + roles), upload (multer), error handler
    models/                 Mongoose schemas (+ schemas/ for line items and files)
    routes/                 Express routers
    services/               PDF generation (pdfkit), activity logging
    utils/                  token, quotation numbers, query helpers, CRUD factory,
                            file and billing helpers
frontend/                   React app (Vite)
  index.html                the single HTML page React renders into
  vite.config.js
  src/
    main.jsx                starts React + React Router
    App.jsx                 all routes (URL -> page)
    api.js                  fetch + JWT, login storage, formatting, toast messages
    fileUtils.js            CSV / JSON export (Blob), import + image preview (FileReader)
    style.css               all styles
    components/             Layout (sidebar menu + login check), Modal, Badge, Stars,
                            ItemsTable, TaskForm
    pages/                  one component per page (Clients, ProjectDetail, ...)
```

---

## Troubleshooting

- **`MongoDB connection failed` / timeout:** in MongoDB Atlas, go to Network Access and add the PC's IP address, or `0.0.0.0/0` to allow any IP. Some college Wi-Fi networks block MongoDB; a mobile hotspot usually works.
- **`npm install` errors or `Unsupported engine`:** Node.js is too old. Install the current LTS from nodejs.org.
- **`EADDRINUSE` on port 5050:** another program is using the port. Change `PORT` in `backend/.env` and set `VITE_API_URL=http://localhost:<port>` in `frontend/.env`, then restart `npm run dev`.
- **Uploads say "stored in the server's uploads folder":** Cloudinary is not set up. Add the three `CLOUDINARY_*` values to `backend/.env` and restart the backend.
- **"Cloud upload failed: Invalid api_key / Must supply api_key":** a `CLOUDINARY_*` value is wrong or has spaces around it.
- **Login says "Network error":** the backend isn't running.
- **Upload rejected:** the file is over 5 MB or not an allowed type.
- **"Too many attempts":** the login rate limit was hit. Wait 15 minutes or restart the server.
