# Student Management System (Full Stack)

A beginner-friendly full-stack student management application.

## Features
- Dashboard with student totals and department summary
- Students list with search, edit and delete
- Student registration form
- Analytics pie chart (department distribution)
- REST API with Express
- MySQL database

## Requirements
- Node.js LTS
- MySQL Server
- VS Code

## 1. Database setup
Open MySQL Workbench and run the SQL in `backend/database.sql`.

## 2. Backend setup
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and update the MySQL username/password.

```bash
npm run dev
```

API runs at `http://localhost:5000`.

## 3. Frontend setup
Open another terminal in `frontend`:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## API endpoints
- `GET /api/students` - list/search students (`?search=...`)
- `GET /api/students/stats` - dashboard statistics
- `POST /api/students` - add student
- `PUT /api/students/:id` - update student
- `DELETE /api/students/:id` - delete student

## GitHub and live deployment
Push this folder to a new GitHub repository. For a live deployment:
1. Deploy the backend as a Node web service on a hosting provider that supports Node.js.
2. Use a hosted MySQL database and set the backend environment variables (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, `CLIENT_URL`).
3. Deploy the frontend as a static site. Set `VITE_API_URL` to the deployed backend URL (without a trailing slash).
4. Add the deployed frontend URL to the backend `CLIENT_URL` setting.

Do not upload `.env` or database passwords to GitHub. Free hosting/database plans and their availability can change; check the provider's current terms before choosing one.
