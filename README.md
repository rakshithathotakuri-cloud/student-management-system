# 🎓 Student Management System

A **production-ready, full-stack** Student Management System built with **Java Spring Boot**, **MySQL**, and **React**. Designed to be a professional portfolio project suitable for internship applications and GitHub showcases.

![Tech Stack](https://img.shields.io/badge/Java-17-orange?style=flat-square&logo=java)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-green?style=flat-square&logo=springboot)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?style=flat-square&logo=mysql)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?style=flat-square&logo=docker)

---

## ✨ Features

### Backend
- ✅ JWT Authentication with role-based access (Admin / User)
- ✅ Full CRUD for students via REST API
- ✅ Pagination, search by name, filter by department
- ✅ Input validation with descriptive error messages
- ✅ Export students to **Excel (.xlsx)** and **PDF**
- ✅ Dashboard statistics endpoint
- ✅ Global exception handling
- ✅ Swagger/OpenAPI documentation
- ✅ Layered architecture (Controller → Service → Repository → Entity)
- ✅ Lombok for clean code
- ✅ JUnit 5 unit tests

### Frontend
- ✅ Login page with demo credential buttons
- ✅ Protected routes (auth + role guards)
- ✅ Dashboard with bar chart & donut chart (Recharts)
- ✅ Sortable, paginated student table
- ✅ Add / Edit student form with client-side validation
- ✅ Delete confirmation modal
- ✅ Search bar + department filter
- ✅ Excel & PDF export buttons
- ✅ **Dark mode** toggle (persisted in localStorage)
- ✅ Toast notifications (react-toastify)
- ✅ Loading spinners
- ✅ Responsive design

### DevOps
- ✅ Docker + Docker Compose (MySQL + Backend + Frontend + phpMyAdmin)
- ✅ Multi-stage Docker builds (optimized images)
- ✅ Nginx reverse proxy for frontend

---

## 🗂 Project Structure

```
student-management-system/
├── backend/                        # Spring Boot application
│   ├── src/main/java/com/sms/
│   │   ├── config/                 # Security, Swagger, DataInitializer
│   │   ├── controller/             # REST controllers
│   │   ├── dto/                    # Request/Response DTOs
│   │   ├── entity/                 # JPA entities
│   │   ├── exception/              # Custom exceptions + global handler
│   │   ├── repository/             # Spring Data JPA repositories
│   │   ├── security/               # JWT utils, filters, UserDetailsService
│   │   └── service/                # Service interfaces + implementations
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── src/test/                   # JUnit tests
│   ├── Dockerfile
│   └── pom.xml
├── frontend/                       # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/               # LoginPage
│   │   │   ├── common/             # Sidebar, Header, Modal, Layout
│   │   │   ├── dashboard/          # Dashboard with charts
│   │   │   └── students/           # StudentList, StudentForm
│   │   ├── context/                # AuthContext, ThemeContext
│   │   ├── services/               # Axios API service
│   │   └── styles/                 # Global CSS
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docs/
│   ├── schema.sql                  # MySQL schema + seed data
│   └── API_DOCUMENTATION.md        # Full API reference
└── docker/
    └── docker-compose.yml
```

---

## 🚀 Quick Start

### Option A — Docker (Recommended, one command)

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/student-management-system.git
cd student-management-system

# 2. Start all services
cd docker
docker-compose up --build -d

# 3. Open in browser
#   Frontend:    http://localhost:3000
#   Backend API: http://localhost:8080
#   Swagger UI:  http://localhost:8080/swagger-ui.html
#   phpMyAdmin:  http://localhost:8081
```

---

### Option B — Manual Setup

#### Prerequisites
| Tool         | Version |
|--------------|---------|
| Java JDK     | 17+     |
| Maven        | 3.8+    |
| MySQL        | 8.0+    |
| Node.js      | 18+     |
| npm          | 9+      |

#### 1. Database Setup

```sql
-- Connect to MySQL and run:
CREATE DATABASE student_management_system;
-- Then run the full schema:
SOURCE docs/schema.sql;
```

Or just run the app — Spring Boot will auto-create tables via `spring.jpa.hibernate.ddl-auto=update`.

#### 2. Backend Setup

```bash
cd backend

# Configure database credentials in:
# src/main/resources/application.properties
# Change: spring.datasource.username and spring.datasource.password

# Run the application
mvn spring-boot:run

# Or build and run the JAR
mvn clean package -DskipTests
java -jar target/student-management-system-1.0.0.jar
```

Backend starts at: **http://localhost:8080**

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend starts at: **http://localhost:3000**

---

## 🔑 Default Login Credentials

| Role  | Username | Password  | Permissions                            |
|-------|----------|-----------|----------------------------------------|
| Admin | `admin`  | `admin123`| Full CRUD, export, dashboard           |
| User  | `user`   | `user123` | View students & dashboard (read-only)  |

---

## 🧪 Running Tests

```bash
cd backend

# Run all unit tests
mvn test

# Run with coverage report
mvn test jacoco:report
# Report at: target/site/jacoco/index.html
```

---

## 📖 API Documentation

Full API reference: [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md)

**Interactive Swagger UI** (when backend is running):  
👉 http://localhost:8080/swagger-ui.html

Click **Authorize**, enter `Bearer <token>` to test protected endpoints.

---

## ⚙️ Configuration

### Backend — `application.properties`

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/student_management_system
spring.datasource.username=root
spring.datasource.password=root

# JWT (change secret in production!)
jwt.secret=your-256-bit-secret-here
jwt.expiration=86400000   # 24 hours in ms

# CORS (add your frontend URL)
app.cors.allowed-origins=http://localhost:3000
```

### Frontend — Environment Variables

Create `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:8080
```

---

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild after code changes
docker-compose up --build -d

# Remove volumes (resets database)
docker-compose down -v
```

---

## 🌐 Deployment Guide

### Deploy to a Cloud VM (e.g., AWS EC2 / DigitalOcean)

```bash
# 1. SSH into your server
ssh user@your-server-ip

# 2. Install Docker & Docker Compose
curl -fsSL https://get.docker.com | sh
sudo apt install docker-compose -y

# 3. Clone the repo
git clone https://github.com/yourusername/student-management-system.git
cd student-management-system/docker

# 4. Update CORS in docker-compose.yml to your domain
# APP_CORS_ALLOWED_ORIGINS: https://yourdomain.com

# 5. Start
docker-compose up -d

# 6. Configure Nginx/SSL with Certbot for HTTPS (recommended)
```

---

## 🛡 Security Notes

- JWT tokens expire after **24 hours**
- Passwords are hashed with **BCrypt** (strength 10)
- CORS is restricted to configured origins
- All sensitive endpoints require valid JWT
- `DELETE`, `POST`, `PUT` require `ADMIN` role
- Docker images run as non-root users

---

## 🔧 Tech Stack

| Layer      | Technology                            |
|------------|---------------------------------------|
| Backend    | Java 17, Spring Boot 3.2              |
| Auth       | Spring Security + JWT (jjwt 0.11)     |
| Database   | MySQL 8.0 + Spring Data JPA           |
| ORM        | Hibernate                             |
| Docs       | SpringDoc OpenAPI / Swagger UI 2.3    |
| Export     | Apache POI (Excel), iText 5 (PDF)     |
| Build      | Maven 3.8                             |
| Frontend   | React 18, React Router 6              |
| HTTP       | Axios                                 |
| Charts     | Recharts                              |
| Toasts     | react-toastify                        |
| Container  | Docker + Docker Compose               |
| Web Server | Nginx (Alpine)                        |
| Testing    | JUnit 5, Mockito, Spring Boot Test    |

---

## 📸 Screenshots

| Screen        | Description                              |
|---------------|------------------------------------------|
| Login         | Dark login page with demo credential fill|
| Dashboard     | Stats cards + bar chart + donut chart    |
| Student List  | Sortable table, search, filter, export   |
| Add Student   | Validated form with department/course    |
| Edit Student  | Pre-filled form for updates              |
| Delete Modal  | Confirmation dialog before deletion      |
| Dark Mode     | Full dark theme across all pages         |
| Swagger UI    | Interactive API documentation            |

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 🙌 Contributing

Pull requests are welcome. For major changes, open an issue first.

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

*Built with ❤️ as a portfolio-grade full-stack project.*
