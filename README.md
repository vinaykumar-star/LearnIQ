# LearnIQ — Learn. Practise. Grow.

LearnIQ is a full-stack learning platform that brings course-based learning, coding practice, structured DSA preparation, and interactive learning experiences into one workspace. Learners can explore courses, track progress, practise programming, and build consistent study habits.

**Live application:** https://learniq-okfk.onrender.com  
**Repository:** https://github.com/vinaykumar-star/LearnIQ

---

## Overview

Online learning tools often separate courses, coding exercises, and progress tracking. LearnIQ brings these experiences together in one platform:

- Discover courses and follow structured lessons.
- Track enrolments, lesson completion, and learning progress.
- Practise programming with automated code evaluation.
- Follow a dedicated DSA preparation workspace.
- Learn through interactive coding challenges and a 3D runner experience.
- Compete in real-time quiz battles in Code Arena.
- Ask learning questions through the AskIQ assistant.

LearnIQ is built as a portfolio project using a vanilla JavaScript frontend, a Node.js/Express backend, and MongoDB.

## Key features

### Learning platform
- Account registration and login.
- Course discovery with search, category, difficulty, rating, and sorting filters.
- Course details, instructor information, reviews, and wishlists.
- Course enrolment and lesson-based learning.
- Saved learning progress, including completed lessons and course progress.
- Student dashboard with learning activity and assessment summaries.

### Instructor and administration
- Instructor workspace for managing courses.
- Create, edit, publish, and manage course content according to account permissions.
- Instructor profile and course management.
- Administrative user and role management.
- Platform overview and learning statistics.

### Coding practice
- Programming challenges in Java, Python, and JavaScript.
- Code execution and test evaluation through Judge0.
- Sample runs and hidden-test submissions.
- Submission history and results.

### DSA Workspace
- Dedicated data structures and algorithms learning area.
- Learning roadmap and problem bank.
- Coding workspace for practising problems.
- Progress indicators and solved-problem tracking.

### Code Arena and interactive learning
- Real-time multiplayer quiz battles using Socket.IO.
- Topic-based matching, timed questions, scoring, and result summaries.
- Three-dimensional Code Runner learning game with programming-topic checkpoints.
- XP rewards and learner ranks to encourage continued practice.

### AskIQ learning assistant
- In-app assistant for learning questions, course discovery, and coding help.
- Built-in guidance that reminds learners to verify important information.

### User experience
- Responsive layouts for desktop and mobile screens.
- Dark theme by default with a light-theme option.
- Profile drawer with account, settings, and support navigation.
- Consistent interface typography and reusable design tokens.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT in Secure, HttpOnly cookies; bcryptjs |
| Real-time features | Socket.IO |
| Code execution | Judge0 |
| 3D learning experience | Three.js |
| Security middleware | Helmet, CORS, express-rate-limit, CSRF double-submit token |
| Deployment | Render |
| Version control | Git, GitHub |

## Architecture

```text
Learner / Instructor / Admin
            |
            v
HTML + CSS + Vanilla JavaScript
            |
            v
       Express API
       /    |     \
      /     |      \
 Auth    Courses   Learning Progress
      \     |      /
       \    |     /
        MongoDB + Mongoose
            |
    -----------------------
    |          |          |
  Judge0   Socket.IO   AskIQ API
 code run  live arena  assistant
```

The browser communicates with the Express application through API routes. MongoDB stores application data such as users, courses, enrolments, progress, quizzes, reviews, wishlists, and coding attempts. Socket.IO supports real-time Code Arena sessions, while Judge0 handles code execution outside the Express process.

## Authentication and security

- Passwords are hashed with bcryptjs; the server issues signed JWTs in Secure, HttpOnly, SameSite=Lax session cookies.
- The browser does not store session JWTs in local or session storage. Protected API requests authenticate through the session cookie.
- State-changing requests include an `X-CSRF-Token` header matched against a separate CSRF cookie.
- Code Arena authenticates Socket.IO connections using the session cookie.
- Existing Bearer-token requests remain temporarily supported by the API for a backwards-compatible transition; new frontend sessions use cookies.

## Run locally

### Prerequisites
- Node.js 20 or later
- npm
- A MongoDB database (a MongoDB Atlas cluster can be used)

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/vinaykumar-star/LearnIQ.git
   cd LearnIQ
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root. Use `.env.example` as a template if available.

4. Configure the required environment variables:

   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_long_random_secret
   ADMIN_NAME=LearnIQ Admin
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=use_a_strong_unique_password
   ```

5. Seed the initial administrator and sample course data:

   ```bash
   npm run seed
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open http://localhost:5000 in your browser.

Do not open `index.html` directly: the application relies on the Express backend for authentication, database access, and API functionality.

## Environment variables

| Variable | Description |
| --- | --- |
| `PORT` | HTTP server port (defaults to 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (defaults to 7d) |
| `ADMIN_NAME` | Name for the initial administrator |
| `ADMIN_EMAIL` | Email for the initial administrator |
| `ADMIN_PASSWORD` | Strong password for the initial administrator |
| `CLIENT_URL` | Optional allowed frontend origin |
| `JUDGE0_API_URL` | Judge0 API base URL |
| `JUDGE0_RAPIDAPI_KEY` | Optional key for a hosted Judge0 provider |
| `JUDGE0_RAPIDAPI_HOST` | Optional RapidAPI host header |

Keep credentials and production secrets in environment configuration. Never commit a real `.env` file, database password, JWT secret, or API key.

## Useful scripts

| Command | Purpose |
| --- | --- |
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server with Nodemon |
| `npm start` | Start the production server |
| `npm run seed` | Seed the initial admin and sample data |
| `npm run check` | Run configured Node.js syntax checks |

## Deployment

LearnIQ is deployed on Render and uses MongoDB Atlas for cloud database storage.

For your own deployment:

1. Create a MongoDB Atlas cluster and database user.
2. Add the required environment variables to your hosting service.
3. Connect the GitHub repository to Render.
4. Configure the build command as `npm install`.
5. Configure the start command as `npm run seed && npm start`.
6. Set the health-check path to `/api/health`.
7. Deploy and verify the application and API health endpoint.

The live instance is provided as a portfolio demo. Availability may depend on the hosting provider's free-tier limits and external code-execution service availability.

## Security and project notes

- Passwords are hashed using bcryptjs.
- API routes use JWT authentication and role-based authorization where required.
- Security middleware includes Helmet, CORS configuration, and rate limiting.
- Coding submissions are sent to Judge0 for execution rather than run directly inside the Express server.
- The public Judge0 endpoint may be rate limited or temporarily unavailable; a configured hosted provider may be preferable for a more reliable production experience.
- This is a portfolio project, not a security-audited production learning management system. Review authentication storage, account recovery, monitoring, and operational security before handling real users at scale.

## Future improvements

- Secure HttpOnly cookie-based authentication and CSRF protection.
- Email verification and password recovery.
- Automated integration and end-to-end testing.
- More detailed learner analytics and downloadable completion certificates.
- Richer instructor authoring tools and media management.
- Improved monitoring, logging, and production-grade code-execution capacity.

## Project author

**Vinay Kumar**  
B.Tech Computer Science student | Full-Stack Development

LearnIQ was developed as a hands-on portfolio project to practise full-stack application development, API integration, database modelling, authentication, real-time communication, and cloud deployment.

---

If you find a bug or have an idea to improve the platform, feel free to open an issue in the repository.
