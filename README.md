# LearnIQ — Full-stack learning platform

LearnIQ is a responsive learning platform for discovering courses, enrolling in learning paths and tracking lesson progress. This repository contains the frontend and a Node.js/Express REST API backed by MongoDB.

## Features

### Student
- Register and sign in with email and password.
- Browse, search and filter published courses.
- Enrol in a course and view lesson outlines.
- Mark lessons complete.
- Track course enrolments and lesson progress across devices after signing in.
- Save favourite courses in the browser.
- Practise Java, Python and JavaScript with coding challenges, sample runs and hidden test evaluation through Judge0.
- Review saved coding submissions and test results.

### Administrator
- Role-protected admin dashboard.
- View student, course and enrolment totals.
- Create, edit and delete courses.
- Add lesson outlines and choose category/difficulty.

### Engineering
- Passwords hashed with bcrypt.
- Signed JWT authentication and role-based authorization.
- Request validation, authentication rate limiting, Helmet security headers and bounded JSON request bodies.
- MongoDB models for users, courses and enrolments.
- Responsive frontend served by the same Express application.

## Technology stack
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: bcryptjs + JSON Web Tokens
- Hosting configuration: Render blueprint

## Live application
[Open LearnIQ](https://learniq-okfk.onrender.com)

## Application screenshots

### 1. Welcome and sign-in
![LearnIQ sign-in screen](docs/screenshots/01-sign-in.webp)

### 2. Student dashboard and homepage
![LearnIQ student dashboard](docs/screenshots/02-student-dashboard.webp)

### 3. Course marketplace
![LearnIQ course marketplace](docs/screenshots/03-course-marketplace.webp)

## Run locally

Requirements: Node.js 20+ and a MongoDB database (MongoDB Atlas free cluster is suitable).

1. Clone the repository:
   `git clone https://github.com/vinaykumar-star/LearnIQ.git`
2. Install packages:
   `npm install`
3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI` to your MongoDB connection string.
5. Set `JWT_SECRET` to a long random secret (at least 32 characters).
6. Set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` for the first admin account.
7. Seed the admin account and sample courses:
   `npm run seed`
8. Start the server:
   `npm run dev`
9. Open `http://localhost:5000`.

The app needs the backend running. Opening `index.html` directly or hosting it on GitHub Pages will not enable registration, authentication, database-backed courses or cloud progress.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default 7d) |
| `ADMIN_NAME` | Name for the initial administrator |
| `ADMIN_EMAIL` | Email for the initial administrator |
| `ADMIN_PASSWORD` | Strong password for the initial administrator |
| `CLIENT_URL` | Optional allowed browser origin when frontend is hosted separately |
| `JUDGE0_API_URL` | Judge0 API base URL (defaults to `https://ce.judge0.com`) |
| `JUDGE0_RAPIDAPI_KEY` | Optional API key for a hosted Judge0 provider |
| `JUDGE0_RAPIDAPI_HOST` | Optional RapidAPI host header for a hosted Judge0 provider |

Never commit your real `.env` file or production secrets.

## REST API

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create student account |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/auth/me` | Signed in | Current account |
| GET | `/api/courses` | Public | List published courses; supports search/category/level |
| GET | `/api/courses/:id` | Public | Course details |
| POST | `/api/courses` | Admin | Create course |
| PATCH | `/api/courses/:id` | Admin | Update course |
| DELETE | `/api/courses/:id` | Admin | Delete course |
| POST | `/api/progress/enroll/:courseId` | Signed in | Enrol in course |
| GET | `/api/progress/me` | Signed in | Read own learning progress |
| POST | `/api/progress/complete` | Signed in | Complete a lesson |
| GET | `/api/admin/stats` | Admin | Platform statistics |
| GET | `/api/admin/users` | Admin | List users |
| GET | `/api/health` | Public | Health check |
| GET | `/api/practice/problems` | Signed in | List coding challenges (hidden tests excluded) |
| POST | `/api/practice/:slug/run` | Signed in | Run sample tests or submit against hidden tests |
| GET | `/api/practice/attempts` | Signed in | Read recent coding submissions |

For protected endpoints send:
`Authorization: Bearer <token>`

## Coding practice runner

Student source code is sent from the LearnIQ API to Judge0 for isolated execution; it is never executed inside the Express process. The API uses the public Judge0 CE endpoint by default, which can be rate limited or unavailable. For a production deployment, configure a trusted hosted Judge0 endpoint and keep any API credentials in Render environment variables (never in frontend code). Each authenticated account is rate limited to 8 run/submit requests per minute.

## Deploy to Render + MongoDB Atlas

1. Create a free MongoDB Atlas cluster and a database user. Add the Render network access required by your Atlas deployment (for a quick prototype, Atlas documents the broad-access option; tighten it for production).
2. Copy your Atlas connection string. Replace the username, password and database name correctly.
3. Sign in to Render and choose **New → Blueprint**. Connect this GitHub repository; Render reads `render.yaml`.
4. Enter the required `MONGODB_URI`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` values when prompted. Keep these private.
5. Deploy the service. The configured start command seeds the administrator and sample courses before starting the server. The seed operation is safe to repeat and will not duplicate the sample courses.
6. Visit the Render service URL. Check `/api/health`, then register a student account and sign in with the admin credentials to open the admin dashboard.

The Render blueprint configures the service but cannot create your external MongoDB account or supply your private credentials. Those steps must be completed in your own accounts.

## Validation

Run:
`npm run check`

This performs Node.js syntax checks on the main server and route files.

## Current MVP limitations / next improvements
- Lesson content is currently a course outline; a video/content authoring system is not included yet.
- JWT is held in session storage in this MVP. For a production launch, move authentication to secure, HttpOnly, SameSite cookies with CSRF protection.
- Add email verification, password reset, audit logs and stronger account recovery.
- Add pagination, automated integration tests, structured logging and monitoring.
- Add file/video storage and a richer lesson player.
- Add course completion certificates and analytics dashboards.

---
Built by **Vinay Kumar** as a full-stack portfolio project.


## Latest platform redesign
The latest UI refresh applies a consistent responsive design system across the homepage, navigation, course marketplace, student and instructor dashboards, profile/settings, course player, coding practice and Code Arena. It uses a dark-first theme with the existing light-mode preference, Inter interface typography and JetBrains Mono for code.
