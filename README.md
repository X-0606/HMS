# Integrated Hostel Management & Room Allocation System

A full-stack web application for university hostel administration.  
**Stack:** React + Vite (frontend) · Node.js + Express (backend) · PostgreSQL (database)

---

## Quick Start

### 1. Database Setup

Ensure PostgreSQL is running and create the database:

```bash
createdb hstlmgmt
psql -U hstldbuser -d hstlmgmt -f backend/seed.sql
```

The seed file creates all tables, enums, and sample data.

**Default credentials after seeding:**
| Role    | Login               | Password   |
|---------|---------------------|------------|
| Admin   | admin@nitc.ac.in    | password   |
| Student | B240158CS           | password   |

> **Important:** The seed uses a placeholder bcrypt hash. Generate real hashes for production:
> ```bash
> node -e "const b=require('bcrypt'); b.hash('yourpassword',10).then(console.log)"
> ```
> Then `UPDATE admin SET password_hash='<hash>' WHERE email='admin@nitc.ac.in';`
> And `UPDATE student SET password_hash='<hash>';`

### 2. Backend Setup

```bash
# From project root
cp .env.example .env   # Edit DATABASE_URL and JWT_SECRET
npm install
node backend/server.js
```

Backend runs at: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## Environment Variables (`.env`)

```
DATABASE_URL=postgresql://hstldbuser:yourpassword@localhost:5432/hstlmgmt
JWT_SECRET=your_long_random_secret_here
PORT=5000
```

---

## API Endpoints

### Auth
| Method | Endpoint                  | Description          |
|--------|---------------------------|----------------------|
| POST   | /api/auth/admin/login     | Admin login          |
| POST   | /api/auth/student/login   | Student login        |

### Admin (JWT required, role: admin)
| Method | Endpoint                              | Description            |
|--------|---------------------------------------|------------------------|
| GET    | /api/admin/hostels                    | List hostels           |
| POST   | /api/admin/hostels                    | Add hostel             |
| PUT    | /api/admin/hostels/:id               | Update hostel          |
| DELETE | /api/admin/hostels/:id               | Delete hostel          |
| GET    | /api/admin/rooms                      | List rooms             |
| POST   | /api/admin/rooms                      | Add room               |
| PUT    | /api/admin/rooms/:id                 | Update room            |
| DELETE | /api/admin/rooms/:id                 | Delete room            |
| GET    | /api/admin/students                   | List all students      |
| POST   | /api/admin/register-student           | Register student       |
| PUT    | /api/admin/students/:id              | Update student         |
| PATCH  | /api/admin/students/:id/deactivate   | Deactivate student     |
| PATCH  | /api/admin/students/:id/reactivate   | Reactivate student     |
| PATCH  | /api/admin/students/:id/reset-password | Reset password       |
| GET    | /api/admin/allocations                | List allocations       |
| POST   | /api/admin/allocate-room              | Allocate room          |
| PATCH  | /api/admin/allocations/:id/vacate    | Vacate room            |
| GET    | /api/admin/fees                       | List all fees          |
| POST   | /api/admin/fees                       | Record fee payment     |
| PUT    | /api/admin/fees/:id                  | Update fee record      |
| DELETE | /api/admin/fees/:id                  | Delete fee record      |
| GET    | /api/admin/complaints                 | List all complaints    |
| PATCH  | /api/admin/complaints/:id            | Update complaint       |
| GET    | /api/admin/reports                    | Dashboard stats        |

### Student (JWT required, role: student)
| Method | Endpoint                    | Description             |
|--------|-----------------------------|-------------------------|
| GET    | /api/student/profile        | View profile + room     |
| GET    | /api/student/fees           | View fee history        |
| GET    | /api/student/complaints     | View my complaints      |
| POST   | /api/student/complaints     | Raise new complaint     |

---

## Features Implemented (per SRS)

- ✅ F1/F2: JWT-based login with RBAC for Admin and Student
- ✅ F3/F4 (U5): Register, edit, deactivate/reactivate students
- ✅ F5: Student views room allocation + hostel details
- ✅ F6: Admin creates hostel and room records
- ✅ F7: Real-time occupancy display
- ✅ F8/F9/F10 (U2): Allocate room with capacity and duplicate checks
- ✅ Vacate room (marks allocation as Vacated)
- ✅ F11/F12 (U3): Record semester fee payments
- ✅ F13: Student views fee payment history
- ✅ F14 (U4): Student raises complaint (min 20 chars, requires active allocation)
- ✅ F15: Admin updates complaint status with remarks
- ✅ Reports: Occupancy, fee collection, complaint stats dashboard

---

## Project Structure

```
HMS/
├── backend/
│   ├── config/db.js               PostgreSQL pool
│   ├── controllers/
│   │   ├── auth_controller.js     Login for admin + student
│   │   ├── admin_controller.js    All admin CRUD operations
│   │   └── stud_controller.js     Student self-service operations
│   ├── middleware/jwttoken.js     JWT verification
│   ├── routes/
│   │   ├── authroutes.js
│   │   ├── admin_routes.js
│   │   └── student_routes.js
│   ├── seed.sql                   DB schema + sample data
│   └── server.js
├── frontend/
│   └── src/
│       ├── services/api.js        Centralized API client
│       ├── pages/
│       │   ├── Login.jsx/.css
│       │   ├── AdminDashboard.jsx/.css
│       │   └── StudentDashboard.jsx/.css
│       ├── App.jsx                Routes + auth state
│       └── main.jsx
├── .env
├── package.json
└── schema.txt
```
