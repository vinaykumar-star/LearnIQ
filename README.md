# LearnIQ — Learn smarter

LearnIQ is a responsive learning dashboard concept that helps learners discover structured learning paths, explore beginner-friendly topics and track lesson progress.

## Problem statement
Learning resources are scattered across platforms. Beginners can struggle to decide what to learn next and keep track of their progress. LearnIQ presents curated learning paths in one simple, approachable dashboard.

## Features
- Responsive dashboard for desktop, tablet and mobile.
- Six sample learning paths across Programming, Data and Career topics.
- Search courses and filter by category or difficulty.
- Save courses to **My learning**.
- Lesson preview and one-click completion tracking.
- Progress counts and Java learning progress indicator.
- Progress and saved courses persist in browser local storage.

## Technology stack
- HTML5
- CSS3 (responsive layouts)
- Vanilla JavaScript
- Browser LocalStorage
- GitHub Pages for static hosting

## Run locally
1. Clone this repository:
   `git clone https://github.com/vinaykumar-star/LearnIQ.git`
2. Open the folder.
3. Open `index.html` in your browser, or run a local server such as VS Code Live Server.

No package installation or build step is required.

## Deployment
The GitHub Actions workflow in `.github/workflows/deploy.yml` publishes the site to GitHub Pages when changes are pushed to the `main` branch. In repository **Settings → Pages**, select **GitHub Actions** as the build and deployment source if it is not already selected.

After the first successful workflow, the site will be available at:
https://vinaykumar-star.github.io/LearnIQ/

## Screenshots
Add screenshots of the deployed dashboard here after deployment.

## Future improvements
- User accounts and secure authentication.
- Real course content, video lessons and assessments.
- Backend API and database for cross-device progress sync.
- Instructor/admin dashboard and course management.
- Personalised recommendations and learning analytics.
- Accessibility improvements and automated tests.

## Current scope
This repository is a frontend MVP. Course information is sample content, and progress is stored only in the current browser. It does not yet include a production backend, real authentication or hosted course videos.

---
Built as a learning project by **Vinay Kumar**.
