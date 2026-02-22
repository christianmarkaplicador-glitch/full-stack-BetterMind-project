# Mind Matters: An Educational Hub for Mental Health Awareness

## Overview
Mind Matters is a full-stack educational web application focused on mental health awareness, emotional well-being, and self-care education. The platform is informational and educational only and does not provide medical diagnosis or therapy.

**Prepared by**
- APLICADOR, CHRISTIAN MARK

## Documentation
**Group Name**
- Group 7 Mind Matters

**Topic**
- MIND MATTERS: AN EDUCATIONAL HUB FOR MENTAL HEALTH AWARENESS.

**Leader**
- GALAPON, REIN PAULEEN P.

**Members**
- ESCARIO, CRISTAL JOY
- DUMAGAY, GINEVA
- FRONDA, BARBARA CHRISTINE
- ABESAMIS, JAYSON
- FAVIS, JOHN DANIEL
- BAUTISTA, KC
- APLICADOR, CHRISTIAN MARK
- MALLARI, JOASH MICHAEL L

## Run Steps
1. Install Node.js (LTS).
2. Open terminal in the project root (`Copilot` folder).
3. Install dependencies: `npm install`
4. Start the server: `npm start`
5. Open `http://localhost:3000`
6. Register an account, then log in to access protected pages.

## Security Notes
- Do not commit real secrets (JWT secret, API keys, passwords) into source code.
- Use environment variables for secrets (for example: `JWT_SECRET`).
- Keep local database files out of git (`*.db` is ignored).

## Week 2 Deliverables (System Design + UI/UX Planning)

### 1. System Architecture (High-Level)
Three-tier architecture with clear separation of concerns.

**Frontend (Client)**
- Responsive web UI (mobile-first)
- Consumes REST APIs
- Presents educational content, trackers, and journals

**Backend (Server/API)**
- RESTful API layer
- Authentication and authorization
- Business logic for CRUD resources
- Validation and access control

**Database (Persistence)**
- Relational database
- Stores users, articles, mood logs, journal entries, and self-care tips

**Data Flow (Text Diagram)**
User ? Frontend UI ? API Gateway (REST) ? Controllers ? Models ? Database ? API Response ? Frontend UI

**Non-Functional Notes**
- Accessibility as a first-class design requirement
- No diagnostic or therapeutic features
- Educational disclaimer enforced at entry points

### 2. REST API Endpoint List (Conceptual)
**Auth**
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout

**Users**
- GET /api/users/:id
- PUT /api/users/:id
- DELETE /api/users/:id

**Articles**
- GET /api/articles
- GET /api/articles/:id
- POST /api/articles (admin)
- PUT /api/articles/:id (admin)
- DELETE /api/articles/:id (admin)

**Mood Logs**
- GET /api/moods
- POST /api/moods
- PUT /api/moods/:id
- DELETE /api/moods/:id

**Journal Entries**
- GET /api/journals
- GET /api/journals/:id
- POST /api/journals
- PUT /api/journals/:id
- DELETE /api/journals/:id

**Self-Care Tips**
- GET /api/selfcare
- GET /api/selfcare/:id
- POST /api/selfcare (admin)
- PUT /api/selfcare/:id (admin)
- DELETE /api/selfcare/:id (admin)

### 3. Database Schema (Conceptual)
**Users**
- id (PK)
- full_name
- email (unique)
- password_hash
- role (user/admin)
- created_at
- updated_at

**Articles**
- id (PK)
- title
- summary
- content
- category
- author_id (FK ? Users.id, admin)
- created_at
- updated_at

**MoodLogs**
- id (PK)
- user_id (FK ? Users.id)
- mood_level (1–5)
- mood_label
- notes (optional)
- created_at

**JournalEntries**
- id (PK)
- user_id (FK ? Users.id)
- title
- body
- tags (optional)
- created_at
- updated_at

**SelfCareTips**
- id (PK)
- title
- description
- category
- created_by (FK ? Users.id, admin)
- created_at
- updated_at

**Relationships Summary**
- Users 1–N MoodLogs
- Users 1–N JournalEntries
- Users (admin) 1–N Articles
- Users (admin) 1–N SelfCareTips

### 4. Features Requiring CRUD Operations
**CRUD Required**
- User Profile
- Articles (admin-managed)
- Mood Logs (user-managed)
- Journal Entries (user-managed)
- Self-Care Tips (admin-managed)

**Read-Only for Standard Users**
- Articles
- Self-Care Tips

### 5. UI/UX Wireframe Descriptions (Text-Based)
**Landing Page**
- Hero with mission statement
- Primary CTA: Explore Resources
- Secondary CTA: Track Your Mood
- Disclaimer banner: Educational only; not medical advice
- Feature blocks: Articles, Journal, Tracker, Tips
- Footer with accessibility links

**Login / Register Page**
- Split layout (stacked on mobile)
- Left: calm illustration or gradient
- Right: login/register form
- Inline disclaimer under submit

**User Dashboard**
- Greeting + daily prompt
- Quick actions: Log Mood, New Journal Entry
- Summary cards: recent moods, latest entries
- Suggested articles/tips

**User Profile Page**
- Profile info card
- Update form (name, email)
- Privacy section (data usage note)
- Logout / delete account options

**Mood / Wellness Tracker Page**
- Mood input widget (scale + label)
- Optional notes field
- Recent mood log list
- Small trend chart placeholder

**Journal / Reflection Page (CRUD)**
- Left: entry list with search
- Right: editor view
- Buttons: Create, Save, Delete
- Reminder: reflection only, not diagnosis

**Educational Articles Page**
- Category filter
- Article cards with title + summary
- Article detail view (read-only)
- Disclaimer in header/sidebar

**Self-Care Tips Page**
- Tip cards in grid
- Category filters
- Optional save/favorite placeholder

**Admin Dashboard**
- Tabs: Articles, Tips, Users
- Table layout with Create/Edit/Delete
- Moderation notes and publishing status

### 6. Suggested Color Palette and Typography
**Palette**
- Primary Blue: #6BAED6
- Secondary Green: #8FD3B6
- Pastel Accent: #F2E9E4
- Neutral Background: #F7FAFC
- Text Dark: #2F3E46
- Button Accent: #4C9F70

**Typography**
- Headings: Merriweather or Playfair Display
- Body: Source Sans 3 or Nunito
- Line height: 1.6+

### 7. Folder Structure
```
/frontend
  /css
  /js
  /assets
/backend
  /routes
  /models
  /controllers
```

## Disclaimer
This platform is for educational purposes only and does not provide medical advice, diagnosis, or treatment.


