# 🎓 EduGate — Engineering College Admission Management System

A full-stack web application for managing engineering college admissions with real-time seat allocation, multi-step application forms, and admin controls.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6, Axios, CSS Modules |
| Backend | Node.js, Express.js, MVC Pattern |
| Auth | JWT (localStorage), bcrypt |
| Database | MySQL 8+ |
| Validation | express-validator |

---

## 📁 Project Structure

```
admission-system/
├── backend/
│   ├── config/          → db.js (MySQL pool)
│   ├── controllers/     → authController, studentController, adminController
│   ├── middleware/      → authMiddleware, roleMiddleware
│   ├── routes/          → auth.js, student.js, admin.js
│   ├── services/        → admissionService.js (seat allocation)
│   ├── validators/      → applicationValidator.js
│   ├── scripts/         → seedAdmin.js
│   ├── schema.sql       → Database setup
│   └── server.js
│
└── frontend/
    └── src/
        ├── context/     → AuthContext.jsx
        ├── components/  → Navbar, ProtectedRoute, StatusBadge, StepIndicator
        ├── pages/       → Home, Login, Register, StudentDashboard, AdmissionForm,
        │                  AdminDashboard, ApplicationDetail
        ├── services/    → api.js, authService, studentService, adminService
        └── App.jsx
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL 8+
- npm or yarn

---

### 1. Database Setup

```bash
# Log into MySQL
mysql -u root -p

# Run the schema
source /path/to/admission-system/backend/schema.sql
```

This creates the database, all tables, seeds 5 branches, and adds a placeholder admin.

---

### 2. Backend Setup

```bash
cd admission-system/backend

# Install dependencies
npm install

# Copy and configure env
cp .env.example .env
# Edit .env with your MySQL credentials and JWT secret

# Seed the admin with the correct password
node scripts/seedAdmin.js
# This sets: admin@college.edu / Admin@123

# Start server
npm run dev    # development (nodemon)
npm start      # production
```

Server runs on: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd admission-system/frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs on: **http://localhost:5173**

---

## 👤 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | Admin@123 |
| Student | Register at /register | — |

---

## 🔌 API Reference

### Auth
```
POST /api/auth/register    Register a new student
POST /api/auth/login       Login (student or admin)
```

### Student (JWT required, student role)
```
GET  /api/student/profile      Get profile
POST /api/student/profile      Update profile
POST /api/student/apply        Submit application
GET  /api/student/application  View own application
GET  /api/student/branches     List branches with seats
```

### Admin (JWT required, admin role)
```
GET   /api/admin/applications              All applications (filter: ?status=pending&branch_id=1)
GET   /api/admin/applications/:id          Single application details
PATCH /api/admin/applications/:id/status   Update status
GET   /api/admin/stats                     Dashboard stats
```

---

## 🔐 Security Features

- **JWT authentication** — tokens stored in localStorage, attached via Axios interceptor
- **Role-based access** — `authMiddleware` + `roleMiddleware` on all protected routes
- **bcrypt password hashing** — salt rounds: 10
- **Input validation** — `express-validator` on all routes
- **SQL injection prevention** — parameterized queries via mysql2
- **Admin-only registration** — no public admin signup route

---

## 🏛️ Seat Allocation Logic

Handled in `backend/services/admissionService.js` using MySQL transactions:

```
Admin clicks "Approve"
    ↓
Check available_seats > 0 (transaction)
    ├─ YES → status = 'approved', available_seats -= 1
    └─ NO  → status = 'waitlisted' (auto-fallback)

Admin clicks "Reject" (was approved)
    → available_seats += 1 (seat freed)
```

---

## 🎨 UI Features

- **Navy (#1a3c6b) + Gold (#FFD700)** color scheme
- **Playfair Display** display font + **DM Sans** body font
- **4-step animated admission form** with per-step validation
- **Real-time branch availability** progress bars
- **Color-coded status badges** (pending=amber, approved=green, rejected=red, waitlisted=blue)
- **Admin dashboard** with 5 stat cards + filterable applications table
- **Responsive** — works on mobile, tablet, desktop

---

## 🗃️ Database Schema

```sql
users          → id, name, email, password, role, created_at
students       → user_id (FK), dob, phone, category, address
branches       → id, name, total_seats, available_seats
applications   → id, student_id (UNIQUE), branch_id, twelfth_marks, entrance_score, status, applied_at
```

---

## 📋 Business Rules

1. Each student can submit **only one application** (enforced by UNIQUE constraint)
2. Admin accounts are **seeded only** — no public registration
3. Seat allocation uses **transactions** to prevent race conditions
4. Rejecting an approved application **returns the seat**
5. Frontend auto-redirects based on user role after login
