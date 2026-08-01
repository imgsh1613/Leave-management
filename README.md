# 🏥 LeaveFlow — Employee Leave Management System

A full-stack **Employee Leave Management System** built with **Spring Boot** (backend) and **React + Vite** (frontend).

---

## 🗂️ Project Structure

```
Hospital management/
├── backend/              # Spring Boot 3.2 (Java 17)
│   └── src/main/java/com/hospital/leave/
│       ├── config/       # SecurityConfig, DataSeeder
│       ├── controller/   # AuthController, EmployeeController, ManagerController, AdminController
│       ├── dto/          # Request/Response DTOs
│       ├── entity/       # JPA Entities
│       ├── exception/    # GlobalExceptionHandler
│       ├── repository/   # Spring Data JPA Repositories
│       ├── security/     # JWT Filter, UserDetails, JwtUtils
│       └── service/      # Business Logic
├── frontend/             # React 18 + Vite
│   └── src/
│       ├── api/          # Axios API client
│       ├── components/   # Sidebar
│       ├── context/      # AuthContext
│       ├── layouts/      # DashboardLayout
│       ├── pages/        # All UI pages
│       └── routes/       # PrivateRoute guard
└── README.md
```

---

## 🚀 Getting Started

### Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
```

The backend starts at **http://localhost:8080/api**

> Uses **H2 in-memory database** by default. Access H2 console at `http://localhost:8080/api/h2-console`
> 
> To use MySQL, set `spring.profiles.active=mysql` and configure credentials.

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

The frontend starts at **http://localhost:5173**

---

## 👤 Demo Accounts

| Role     | Username   | Password      |
|----------|------------|---------------|
| Admin    | admin      | admin@123     |
| Manager  | manager    | manager@123   |
| Employee | employee1  | employee@123  |
| Employee | employee2  | employee@123  |

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint           | Description       |
|--------|--------------------|-------------------|
| POST   | /auth/login        | Login, get JWT    |
| POST   | /auth/register     | Register new user |

### Employee
| Method | Endpoint                    | Description          |
|--------|-----------------------------|----------------------|
| GET    | /employee/profile           | Get own profile      |
| PUT    | /employee/profile           | Update own profile   |
| POST   | /employee/apply-leave       | Apply for leave      |
| GET    | /employee/leaves            | My leave history     |
| DELETE | /employee/leave/{id}        | Cancel leave         |
| GET    | /employee/balance           | Leave balance        |

### Manager
| Method | Endpoint                    | Description          |
|--------|-----------------------------|----------------------|
| GET    | /manager/leaves/pending     | Pending team leaves  |
| GET    | /manager/leaves             | All team leaves      |
| PUT    | /manager/approve/{id}       | Approve or Reject    |

### Admin
| Method | Endpoint                              | Description        |
|--------|---------------------------------------|--------------------|
| GET    | /admin/employees                      | All employees      |
| DELETE | /admin/employees/{id}                 | Deactivate         |
| GET    | /admin/departments                    | List departments   |
| POST   | /admin/departments                    | Create department  |
| GET    | /admin/leave-types                    | List leave types   |
| POST   | /admin/leave-types                    | Create leave type  |
| GET    | /admin/holidays                       | List holidays      |
| POST   | /admin/holidays                       | Add holiday        |
| DELETE | /admin/holidays/{id}                  | Delete holiday     |
| GET    | /admin/reports/leaves                 | All leave report   |

---

## ✅ Features

- **JWT Authentication** with BCrypt password hashing
- **Role-based Access Control**: ADMIN, MANAGER, EMPLOYEE
- **Leave Application** with validation:
  - Weekend exclusion
  - Holiday exclusion
  - Overlap detection
  - Balance check
- **Manager Approval/Rejection** with comments
- **Leave Balance** tracking per leave type per year
- **Admin CRUD** for employees, departments, leave types, holidays
- **Premium dark-mode UI** with charts (Recharts)

## 🔮 Future Enhancements

- Email notifications (SMTP)
- Docker + Docker Compose
- Kubernetes deployment
- CI/CD with GitHub Actions
- Mobile app (React Native)
- Attendance integration
