# Kavin Portfolio — Full-Stack Web Application

A modern, editorial-grade personal portfolio and CMS built with:
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript (`.tsx`), Tailwind CSS v4, Lucide Icons
- **Backend**: PHP 8+ zero-dependency REST API with PDO prepared statements & CORS middleware
- **Database**: MySQL 8+ (`InnoDB`, `utf8mb4_unicode_ci`)

## Project Structure

```text
├── frontend/               # Next.js TypeScript (.tsx) web application
│   ├── src/app/page.tsx    # Public portfolio page
│   ├── src/app/admin/      # Admin CMS Studio (Projects CRUD, Inbox, Profile)
│   ├── src/components/     # Modular TSX UI components
│   ├── src/lib/api.ts      # Typed PHP REST API client
│   └── src/data/fallback.ts# Preview fallback when backend is offline
├── backend/                # PHP 8+ REST API
│   ├── public/index.php    # Front controller & router (/api/*)
│   ├── src/Controllers/    # Portfolio, Project, and Contact controllers
│   ├── src/Database.php    # PDO MySQL connection manager
│   └── .env.example        # Database & admin token config template
└── database/
    ├── schema.sql          # MySQL tables & indexes
    └── seed.sql            # Initial portfolio seed data
```

## Setup & Running Locally

### 1. Import MySQL Database
```sql
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 2. Configure & Start PHP Backend
Copy `backend/.env.example` to `backend/.env` and update your MySQL credentials (`DB_USER`, `DB_PASS`, `ADMIN_TOKEN`). Then run PHP's built-in server:
```powershell
php -S localhost:8000 -t backend/public
```

### 3. Configure & Start Next.js Frontend
Copy `frontend/.env.local.example` to `frontend/.env.local` (defaults to `NEXT_PUBLIC_API_URL=http://localhost:8000/api`), then start Next.js:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` for the portfolio and `http://localhost:3000/admin` for the Admin CMS Studio.

## PHP REST API Endpoints
- `GET /api/health` — Service & MySQL connection health check
- `GET /api/portfolio` — Combined profile, projects, skills, and experiences
- `GET /api/projects` & `GET /api/projects/{slug}` — Public project listing & case study
- `POST /api/projects`, `PUT /api/projects/{id}`, `DELETE /api/projects/{id}` — Admin CRUD (`X-Admin-Token`)
- `POST /api/messages` — Submit contact form inquiry into MySQL
- `GET /api/messages`, `PATCH /api/messages/{id}`, `DELETE /api/messages/{id}` — Admin inbox (`X-Admin-Token`)
- `GET /api/profile`, `PUT /api/profile` — Read or update portfolio owner profile (`X-Admin-Token`)
