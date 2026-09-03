# ✅ TaskFlow — React + Laravel Full Stack

**Frontend:** React.js (port 3000)  
**Backend:** Laravel 10 + JWT Auth (port 8000)  
**Database:** MySQL (XAMPP)

---

## 📁 Project Structure

```
taskflow-laravel/
├── backend-laravel/          ← Laravel REST API
│   ├── app/
│   │   ├── Http/Controllers/ ← AuthController, TaskController, ProjectController, NotificationController
│   │   ├── Models/           ← User, Project, Task, Notification
│   │   └── Http/Middleware/  ← CorsMiddleware
│   ├── database/migrations/  ← 4 tables: users, projects, tasks, notifications
│   ├── routes/api.php        ← All API routes
│   └── .env.example          ← Copy to .env
│
└── frontend-react/           ← React.js SPA (same as Node version!)
    └── src/
        ├── api/axios.js      ← Points to localhost:8000 (Laravel)
        ├── context/          ← AuthContext
        ├── pages/            ← Dashboard, Projects, Login, Register
        └── components/       ← TaskModal, NotificationBell
```

---

## 🚀 Setup — Backend (Laravel)

### Requirements
- PHP 8.1+
- Composer
- MySQL (XAMPP)

### Step 1 — Install Laravel + packages
```bash
cd backend-laravel
composer install
```

### Step 2 — Setup environment
```bash
# Copy .env.example to .env
copy .env.example .env     # Windows
cp .env.example .env       # Mac/Linux

# Edit .env — set your MySQL details:
# DB_DATABASE=taskflow_laravel
# DB_USERNAME=root
# DB_PASSWORD=         (empty for XAMPP)
```

### Step 3 — Generate keys
```bash
php artisan key:generate
php artisan jwt:secret
```

### Step 4 — Create database in phpMyAdmin
```sql
CREATE DATABASE taskflow_laravel;
```

### Step 5 — Run migrations (creates all 4 tables)
```bash
php artisan migrate
```

### Step 6 — Start Laravel server
```bash
php artisan serve
# ✅ API running at http://localhost:8000
# ✅ Health: http://localhost:8000/api/health
```

---

## 🚀 Setup — Frontend (React)

```bash
cd frontend-react
npm install
npm start
# ✅ React app at http://localhost:3000
```

---

## 🔄 Key Difference from Node.js Version

| Feature | Node.js Version | Laravel Version |
|---------|----------------|-----------------|
| Backend port | 5000 | **8000** |
| Start command | npm start | **php artisan serve** |
| DB migrations | schema.sql | **php artisan migrate** |
| Auth | JWT (manual) | **JWT via tymon/jwt-auth** |
| Validation | Manual checks | **Laravel Validator** |
| ORM | mysql2 raw queries | **Eloquent ORM** |
| Routes | Express routes | **Laravel api.php routes** |

**The React frontend is almost identical** — only the API base URL changes from port 5000 to port 8000!

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login → JWT token |
| GET | /api/auth/me | Current user |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| PUT | /api/projects/{id} | Update project |
| DELETE | /api/projects/{id} | Delete project |
| GET | /api/tasks | List tasks (filter by status/priority) |
| GET | /api/tasks/stats | Dashboard counts |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/{id} | Update task |
| PATCH | /api/tasks/{id}/status | Quick status update |
| DELETE | /api/tasks/{id} | Delete task |
| GET | /api/notifications | List notifications |
| GET | /api/notifications/unread-count | Badge count |
| PATCH | /api/notifications/read-all | Mark all read |
| PATCH | /api/notifications/{id}/read | Mark one read |
| DELETE | /api/notifications/{id} | Delete notification |

---

## 🎯 Laravel Key Concepts Used

- **Eloquent ORM** — `Task::where('user_id', auth()->id())->get()`
- **Route model binding** — `firstOrFail()` for 404 handling
- **JWT Auth** — `tymon/jwt-auth` package, Bearer token
- **Validation** — `Validator::make()` with rules
- **Relationships** — `hasMany`, `belongsTo`, `withCount`
- **Migrations** — version-controlled schema (`php artisan migrate`)
- **Middleware** — CORS middleware for React frontend
- **API Resources** — `apiResource()` for clean CRUD routes

---

## 💬 What to Say in Interview

> "I built TaskFlow in two versions — first with Node.js/Express backend,
> then rebuilt the backend with Laravel while keeping the same React frontend.
> This helped me deeply understand both approaches. The Laravel version uses
> Eloquent ORM, JWT authentication via tymon/jwt-auth, database migrations,
> and Laravel's built-in validation. The React frontend is nearly identical
> between both versions — only the API base URL changes."
