# LearnIQ rebuild plan

## Product direction
LearnIQ is a learning platform for a broad audience: school and university learners, self-learners, and working professionals. The platform should make it easy to discover a course, understand what it teaches, learn in structured lessons, practise, and see measurable progress.

## Existing baseline (audited before rebuild)
- Frontend: static HTML, CSS and browser JavaScript.
- Backend: Express 4, Mongoose and MongoDB Atlas.
- Existing records: users, courses and enrolments.
- Existing capabilities: email/password registration and login, public course listing, admin course CRUD, enrolment and lesson-completion endpoints.
- Current limitations: course cards are partly hard-coded, lesson views are only a modal preview, completion is not a real lesson experience, admin access is prompt-based, JWT is stored in sessionStorage, user roles are only student/admin, and there is no instructor workflow, media delivery, assessments, email verification or password recovery.
- The current Render service serves the static frontend and API from one Node service. Preserve this production path until a replacement is built and tested.

## Architecture decision
Keep the current Express + MongoDB API and Render deployment as the compatibility baseline for the first milestone. Do not introduce an Angular migration until the API contracts, domain model and deployment split are designed and the new frontend can be built independently. This avoids breaking the live app during the rebuild.

Target structure:
- Web client: component-based responsive frontend; Angular is the planned destination after the API contract is stable.
- API: Node.js + Express, feature-based routes/services/validators.
- Database: MongoDB Atlas with explicit schemas and indexes.
- Authentication: secure HttpOnly, Secure, SameSite cookies, CSRF protection, password reset and verified-email lifecycle.
- Media: external object/video storage; never store uploaded video binaries in MongoDB.
- Hosting: Render for API and web delivery; secrets remain in Render environment variables.

## Domain model target
- User: profile, email verification, role (student/instructor/admin), status and preferences.
- Course: title, summary, outcomes, prerequisites, category, level, language, thumbnail, instructor, price/free flag, publication state and metadata.
- Section: ordered course module.
- Lesson: ordered text/video lesson, duration, resources and preview flag.
- Enrollment: learner, course, state, timestamps and progress.
- LessonProgress: learner, lesson, completion and last position.
- Assessment, Question, Attempt: quiz/test definitions and scored attempts.
- Review, Bookmark, Note, Discussion, Notification and Certificate: add as their workflows are implemented.

Use references for independently managed, growing entities (lessons, attempts, progress, discussions). Keep embedded data only for bounded fields that are normally read and updated together. Add indexes for common catalogue filters, unique enrolments, user progress and assessment lookups.

## Delivery phases and acceptance gates
1. **Foundation and design system** — route map, responsive shell, typography/spacing/tokens, accessible components, API error conventions and smoke tests. Existing production stays untouched.
2. **Identity and profiles** — registration/login/logout, secure cookie lifecycle, profile editing, role checks, email verification and password recovery. Test expired sessions, invalid input, duplicate accounts and CSRF.
3. **Course catalogue** — categories, search, filters, course detail, instructor profile, reviews and bookmarks. Every visible control must have a working route or be clearly disabled as not yet available.
4. **Course authoring** — instructor draft creation, sections/lessons/resources, preview, publish workflow and admin moderation.
5. **Learning player** — real lesson content, video provider integration, notes, bookmarks, resume position and persisted completion.
6. **Assessments** — question banks, MCQ and coding-task foundations, attempts, scoring, explanations and retakes.
7. **Learner dashboard** — active courses, continue learning, completion, assessment history and recommendations based on actual activity.
8. **Certificates and achievements** — eligibility rules, verifiable certificate IDs and downloadable certificates.
9. **Administration** — users, instructors, courses, categories, reports, moderation and audit events.
10. **Community and notifications** — course Q&A, announcements and notification preferences.
11. **Release hardening** — automated tests, accessibility, security review, performance, backups, observability and production cutover.

## Content integrity rules
- Never present a course title or lesson title as if it were a complete lesson.
- A published course must contain meaningful learning outcomes and actual lesson material.
- Quizzes must have validated answers and explanations.
- Seed data is clearly marked as demo content until reviewed.
- No fake controls, fake ratings, fabricated learner counts or pretend certificates.

## Release safety
- Work on `rebuild/platform-foundation`; do not push incomplete work to `main`.
- Do not delete or migrate existing MongoDB records during early phases.
- Add backward-compatible schema changes first; use explicit migrations for any later data transformation.
- Test API health, catalogue, registration, login, enrolment and progress against a staging deployment before production cutover.
- External services (Google OAuth, email, video storage, payments) remain unconfigured until provider accounts and credentials are supplied. Never commit credentials.
