# 📘 Student Management System — API Documentation

Base URL: `http://localhost:8080`  
Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`

---

## 🔐 Authentication

All protected endpoints require a `Bearer` JWT token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

### POST `/api/auth/login`
Authenticate and receive a JWT token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```
**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "username": "admin",
    "email": "admin@sms.com",
    "role": "ADMIN",
    "userId": 1
  },
  "timestamp": "2024-01-15T10:30:00"
}
```

### POST `/api/auth/register`
Register a new user account.

**Request Body:**
```json
{
  "username": "newuser",
  "email": "newuser@example.com",
  "password": "password123",
  "role": "USER"
}
```

---

## 👥 Students API

> **Role Access:**  
> `GET` endpoints → ADMIN + USER  
> `POST / PUT / DELETE` → ADMIN only

---

### GET `/api/students`
Get all students with pagination, search, and filtering.

**Query Parameters:**

| Param        | Type    | Default    | Description                        |
|--------------|---------|------------|------------------------------------|
| `page`       | int     | 0          | Page number (0-indexed)            |
| `size`       | int     | 10         | Items per page                     |
| `sortBy`     | string  | `fullName` | Field to sort by                   |
| `sortDir`    | string  | `asc`      | Sort direction: `asc` / `desc`     |
| `search`     | string  | —          | Search by student name (partial)   |
| `department` | string  | —          | Filter by exact department name    |

**Example Request:**
```
GET /api/students?page=0&size=10&search=Arjun&department=Computer+Science&sortBy=fullName&sortDir=asc
```

**Response `200 OK`:**
```json
{
  "success": true,
  "message": "Students retrieved successfully",
  "data": {
    "students": [
      {
        "id": 1,
        "fullName": "Arjun Reddy",
        "email": "arjun.reddy@example.com",
        "department": "Computer Science",
        "course": "B.Tech",
        "phoneNumber": "9876543210",
        "dateOfBirth": "2001-03-15",
        "createdAt": "2024-01-10 09:00:00",
        "updatedAt": "2024-01-10 09:00:00"
      }
    ],
    "currentPage": 0,
    "totalItems": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrevious": false
  }
}
```

---

### GET `/api/students/{id}`
Fetch a single student by ID.

**Response `200 OK`:** Single student object  
**Response `404 Not Found`:** Student not found

---

### POST `/api/students`
Create a new student. *(Admin only)*

**Request Body:**
```json
{
  "fullName": "Priya Sharma",
  "email": "priya.sharma@example.com",
  "department": "Electronics",
  "course": "B.Tech",
  "phoneNumber": "9123456780",
  "dateOfBirth": "2000-07-22"
}
```

**Validation Rules:**
- `fullName`: Required, 2–100 characters
- `email`: Required, valid format, unique
- `department`: Required
- `course`: Required
- `phoneNumber`: Required, 10–15 digits, may start with `+`
- `dateOfBirth`: Required, must be in the past (`yyyy-MM-dd`)

**Response `201 Created`:** Student object  
**Response `400 Bad Request`:** Validation errors map  
**Response `409 Conflict`:** Email already exists

---

### PUT `/api/students/{id}`
Update an existing student. *(Admin only)*  
Same body format as `POST /api/students`.

**Response `200 OK`:** Updated student object  
**Response `404 Not Found`:** Student not found

---

### DELETE `/api/students/{id}`
Delete a student. *(Admin only)*

**Response `200 OK`:**
```json
{ "success": true, "message": "Student deleted successfully" }
```
**Response `404 Not Found`:** Student not found

---

### GET `/api/students/departments`
Get list of all distinct department names.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": ["Biotechnology", "Chemical", "Civil", "Computer Science", "Electronics"]
}
```

---

### GET `/api/students/export/excel`
Download all students as an Excel file (`.xlsx`).

**Response:** Binary stream with `Content-Disposition: attachment; filename="students.xlsx"`

---

### GET `/api/students/export/pdf`
Download all students as a PDF file.

**Response:** Binary stream with `Content-Disposition: attachment; filename="students.pdf"`

---

## 📊 Dashboard API

### GET `/api/dashboard/stats`
Fetch summary statistics for the dashboard.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "totalStudents": 15,
    "newStudentsThisMonth": 5,
    "totalDepartments": 8,
    "studentsByDepartment": {
      "Computer Science": 3,
      "Electronics": 2,
      "Mechanical": 2
    },
    "recentStudents": [ /* last 5 student objects */ ]
  }
}
```

---

## ❌ Error Response Format

All errors return a consistent shape:

```json
{
  "success": false,
  "message": "Student not found with id: '99'",
  "timestamp": "2024-01-15T10:30:00"
}
```

**Validation errors** include a `data` map:
```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "email": "Email must be valid",
    "phoneNumber": "Invalid phone number"
  }
}
```

---

## 🔁 HTTP Status Codes

| Code | Meaning                          |
|------|----------------------------------|
| 200  | OK                               |
| 201  | Created                          |
| 400  | Bad Request / Validation Error   |
| 401  | Unauthorized (missing/bad token) |
| 403  | Forbidden (insufficient role)    |
| 404  | Resource Not Found               |
| 409  | Conflict (duplicate email)       |
| 500  | Internal Server Error            |
