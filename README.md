# Adaptive Online Examination System

A web-based platform that automates exam management while ensuring fairness under varying network conditions.

## Features

- **User Authentication** — Secure login for admins and students
- **Admin Dashboard** — Create/manage students, exams, questions
- **Student Portal** — View and attempt assigned exams
- **Auto-Save & Resume** — Answers saved in real-time, continue after network drops
- **Adaptive Question Delivery** — Adjusts based on bandwidth
- **Instant Results** — Automatic grading with immediate feedback
- **Performance Analytics** — Chart.js visualization
- **Voice Alerts** — Speech Synthesis API for time warnings
- **Tab Switch Detection** — Proctoring feature

## Technology Stack

| Layer | Technology |
|-------|------------|
| Backend | Java, Spring Boot 3.2 |
| Frontend | HTML, CSS, JavaScript |
| Database | MySQL |
| Build Tool | Maven |

## Prerequisites

- Java 17 or higher
- MySQL 8.0 or higher
- Maven 3.6+

## Database Configuration

Update `src/main/resources/application.properties` with your MySQL credentials:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/exam_db
spring.datasource.username=root
spring.datasource.password=YourPassword
```

Default password in config: `Tulasi@3806`

## Quick Start

### 1. Clone/Extract Project

### 2. Update Database Credentials

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.password=YourMySQLPassword
```

### 3. Build and Run

```bash
cd backend
mvn spring-boot:run
```

### 4. Access the Application

- **Frontend**: Open `frontend/index.html` in a browser
- **Backend API**: `http://localhost:8080`

## Default Login

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |

## Project Structure

```
project/
├── backend/
│   ├── src/main/java/com/exam/
│   │   ├── config/         # Security & app config
│   │   ├── controller/     # REST API controllers
│   │   ├── entity/         # JPA entities
│   │   ├── repository/     # Data repositories
│   │   └── service/       # Business logic
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
└── frontend/
    ├── index.html          # Login page
    ├── admin.html          # Admin dashboard
    ├── student.html        # Student dashboard
    ├── styles.css          # Global styles
    ├── auth.js             # Authentication JS
    ├── admin.js            # Admin dashboard JS
    └── student.js          # Student dashboard JS
```

## API Endpoints

### Authentication
- `POST /api/auth/login` — User login
- `POST /api/auth/register` — Register user

### Admin
- `POST /api/admin/students` — Create student
- `GET /api/admin/students` — List students
- `POST /api/admin/exams` — Create exam
- `GET /api/admin/exams` — List exams
- `POST /api/admin/exams/{id}/questions` — Add questions
- `POST /api/admin/exams/{id}/assign` — Assign exam to students
- `GET /api/admin/exams/{id}/results` — Get exam results

### Student
- `GET /api/student/exams?studentId={id}` — Get assigned exams
- `GET /api/student/exams/{id}/questions?studentId={id}` — Get exam questions
- `POST /api/student/exams/{id}/answers?studentId={id}` — Save answer (auto-save)
- `POST /api/student/exams/{id}/submit?studentId={id}` — Submit exam
- `GET /api/student/results?studentId={id}` — Get student results

## Key Features Explained

### Network-Aware Delivery
The system adapts to weak/unstable internet by:
- Auto-saving answers in real-time
- Allowing resume after disconnection
- Storing progress in database

### Proctoring
- Tab-switch detection with voice alert
- Optional camera monitoring (WebRTC ready)

### Voice Alerts
- 5 minutes remaining warning
- 1 minute remaining warning
- Tab switch warning

## License

This project is for educational purposes.

---

## 🚀 Deployment Guide

### Option 1: Railway (Recommended - Easiest)

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub account

2. **Deploy to Railway**
   - Click "New Project" → "Deploy from GitHub repo"
   - Connect your GitHub repository
   - Railway will automatically detect and deploy your Spring Boot app

3. **Database Setup**
   - In Railway dashboard, add a MySQL database
   - Copy the database URL from Railway
   - Set environment variables in Railway:
     ```
     DATABASE_URL=your_railway_mysql_url
     DB_USERNAME=your_db_username
     DB_PASSWORD=your_db_password
     ```

4. **Access Your App**
   - Railway will provide a URL like: `https://your-app-name.up.railway.app`

### Option 2: Heroku

1. **Install Heroku CLI**
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login and Create App**
   ```bash
   heroku login
   heroku create your-app-name
   ```

3. **Add PostgreSQL Database**
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

5. **Set Environment Variables**
   ```bash
   heroku config:set DATABASE_URL=your_db_url
   ```

### Option 3: Render

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Connect your GitHub repository

2. **Create Web Service**
   - Choose "Web Service" from dashboard
   - Select your repository
   - Configure:
     - Runtime: Java
     - Build Command: `./mvnw clean package -DskipTests`
     - Start Command: `java -Dspring.profiles.active=prod -jar target/*.jar`

3. **Add Database**
   - Create a PostgreSQL database on Render
   - Copy the connection string
   - Set environment variables

### Local Production Build

```bash
cd backend
mvn clean package -DskipTests
java -Dspring.profiles.active=prod -jar target/adaptive-exam-system-1.0.0.jar
```

**Note**: Update database credentials and security settings for production deployment.