# HRMS Lite — Human Resource Management System

A lightweight web app to manage employee records and track daily attendance.

---

## 🚀 Live Demo

| Service     | URL |
|-------------|-----|
| Frontend    | *(add your Vercel URL here)* |
| Backend API | *(add your Render URL here)* |

---

## 🛠 Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, React Router v6, Axios        |
| Backend    | Python, Django 4.2, Django REST Framework |
| Database   | PostgreSQL                              |
| Deployment | Vercel (Frontend), Render (Backend)     |

---

## 📁 Project Structure

```
hrms/
├── backend/
│   ├── hrms_project/
│   │   ├── settings.py      # Django settings + DB config
│   │   ├── urls.py          # Root URL routing
│   │   └── wsgi.py
│   ├── employees/
│   │   ├── models.py        # Employee & Attendance tables
│   │   ├── serializers.py   # Input validation
│   │   ├── views.py         # API logic
│   │   ├── urls.py          # API routes
│   │   └── exceptions.py    # Error formatting
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── public/index.html
    └── src/
        ├── api/             # Axios API calls
        ├── components/      # Reusable UI (Modal, Sidebar, etc.)
        ├── hooks/           # useEmployees, useAttendance
        ├── pages/           # Dashboard, Employees, Attendance
        ├── App.jsx
        └── index.css
```

---

## ⚡ Running Locally

### 1. Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL installed and running

### 2. Create PostgreSQL Database

```sql
-- Run in psql or pgAdmin
CREATE DATABASE hrms_db;
```

### 3. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Open .env and fill in your DB_USER, DB_PASSWORD, etc.

# Run database migrations
python manage.py migrate

# Start the server
python manage.py runserver
```

Backend runs at: `http://localhost:8000`
API base URL:    `http://localhost:8000/api/`

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Make sure REACT_APP_API_URL=http://localhost:8000/api

# Start the app
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 📡 API Endpoints

### Employees
| Method | Endpoint               | Description          |
|--------|------------------------|----------------------|
| GET    | `/api/employees/`      | List all employees   |
| POST   | `/api/employees/`      | Add new employee     |
| GET    | `/api/employees/:id/`  | Get employee detail  |
| DELETE | `/api/employees/:id/`  | Delete employee      |

**POST body:**
```json
{
  "employee_id": "EMP001",
  "full_name": "Jane Doe",
  "email": "jane@company.com",
  "department": "Engineering"
}
```

### Attendance
| Method | Endpoint                 | Description           |
|--------|--------------------------|-----------------------|
| GET    | `/api/attendance/`       | List all records      |
| POST   | `/api/attendance/`       | Mark attendance       |
| PUT    | `/api/attendance/:id/`   | Update record         |
| DELETE | `/api/attendance/:id/`   | Delete record         |

**GET filters:** `?employee_id=1&date=2024-03-15&status=Present`

**POST body:**
```json
{
  "employee": 1,
  "date": "2024-03-15",
  "status": "Present"
}
```

### Dashboard
| Method | Endpoint          | Description        |
|--------|-------------------|--------------------|
| GET    | `/api/dashboard/` | Summary statistics |

---

## 🌐 Deployment

### Backend → Render

1. Create a **Web Service** on [render.com](https://render.com)
2. Connect GitHub repo, set root dir to `backend/`
3. **Build command:** `pip install -r requirements.txt && python manage.py migrate`
4. **Start command:** `gunicorn hrms_project.wsgi:application`
5. Add a **PostgreSQL** database on Render (free tier available)
6. Set environment variables:
```
SECRET_KEY=<generate a strong key>
DEBUG=False
ALLOWED_HOSTS=your-app.onrender.com
DB_NAME=<from Render postgres>
DB_USER=<from Render postgres>
DB_PASSWORD=<from Render postgres>
DB_HOST=<from Render postgres>
DB_PORT=5432
CORS_ALLOW_ALL_ORIGINS=False
CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

### Frontend → Vercel

1. Import repo on [vercel.com](https://vercel.com)
2. Set root directory to `frontend/`
3. Add environment variable:
```
REACT_APP_API_URL=https://your-backend.onrender.com/api
```

---

## ✅ Features

- Add, view, delete employees with full validation
- Mark attendance (Present / Absent) per employee per day
- Prevents duplicate attendance entries
- Filter attendance by employee, date, and status
- Total present days shown per employee
- Dashboard with today's summary and department breakdown
- Clean error messages with proper HTTP status codes
- Loading, empty, and error UI states throughout

---
