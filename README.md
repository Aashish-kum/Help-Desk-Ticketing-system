# Help Desk Ticketing System

A full-stack help desk / support ticketing application. Users can register, raise support tickets, and track their status, while admins can manage users, assign tickets, and resolve requests — all through a lightweight vanilla JS frontend backed by a Node.js/Express REST API and PostgreSQL.

## Features

- **Authentication** — register/login with hashed passwords (bcrypt) and JWT-based sessions
- **Password recovery** — security question/answer flow (`forgot password`) without email dependency
- **Ticket management** — create, view, update, close, and delete tickets
- **Ticket metadata** — category, priority (`low`/`medium`/`high`/`urgent`), and status (`open`/`in-progress`/`resolved`/`closed`)
- **Ticket tracking** — look up a ticket by ID (`track.html`) without needing the full dashboard
- **Role-based access control** — `user` and `admin` roles, with admin-only endpoints for user management and role assignment, and hard-delete of tickets
- **Ticket history/audit log** — actions on a ticket are recorded in a `ticket_history` table
- **Dashboard & stats** — ticket counts/stats endpoint for an at-a-glance overview
- **Admin panel** — dedicated `admin.html` view for managing users and all tickets
- **Auto-seeded admin account** — optionally bootstrap a default admin user from environment variables on first run

## Tech Stack

**Backend**
- Node.js + Express (MVC structure: `routes` → `controllers` → `models`)
- PostgreSQL (via `pg`), with schema auto-created on startup
- JWT (`jsonwebtoken`) for auth, `bcryptjs` for password hashing
- `express-validator` for request validation
- `cors`, `dotenv`, `uuid`

**Frontend**
- Plain HTML, CSS, and vanilla JavaScript (no framework/build step)
- Communicates with the API via `fetch`, storing the JWT in `localStorage`
- Served as static files directly by the Express server

## Project Structure

```
Help-Desk-Ticketing-system/
├── backend/
│   ├── config/          # PostgreSQL connection pool + schema bootstrap
│   ├── controllers/     # Route handler logic
│   ├── middleware/      # auth (JWT + role guard), validation, error handling
│   ├── models/          # Data access layer (User, Ticket, etc.)
│   ├── routes/          # Express route definitions (auth, users, tickets)
│   ├── utils/           # Helpers (e.g. seedAdmin)
│   ├── server.js        # App entry point
│   └── package.json
└── frontend/
    ├── index.html        # Login
    ├── register.html     # Sign up
    ├── forgot.html        # Password recovery
    ├── dashboard.html     # User dashboard
    ├── new-ticket.html    # Create a ticket
    ├── tickets.html       # List/manage tickets
    ├── track.html         # Track a ticket by ID
    ├── profile.html       # Account settings
    ├── admin.html          # Admin panel
    ├── css/styles.css
    └── js/api.js           # Shared fetch/session helpers
```

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL (running locally or accessible via connection string)

### 1. Clone the repository
```bash
git clone https://github.com/Aashish-kum/Help-Desk-Ticketing-system.git
cd Help-Desk-Ticketing-system/backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
# --- Server ---
PORT=5000
JWT_SECRET=change-this-to-a-long-random-string
JWT_EXPIRES_IN=7d

# --- PostgreSQL ---
DATABASE_URL=postgres://postgres:postgres@localhost:5432/helpdesk
# PGSSL=true   # uncomment for hosted providers that require SSL

# --- Optional: seed a default admin on first boot ---
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
ADMIN_EMAIL=admin@example.com
```

Make sure the target PostgreSQL database (`helpdesk` by default) exists — the app will create the necessary tables automatically on startup.

### 4. Run the server
```bash
npm start
# or, for auto-reload during development
npm run dev
```

The API and frontend are served together at:
```
http://localhost:5000
```

If `ADMIN_USERNAME`/`ADMIN_PASSWORD` are set, a default admin account is created on first boot.

## API Overview

All routes are prefixed with `/api`.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/health` | Health check | Public |
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Log in and receive a JWT | Public |
| POST | `/auth/forgot/question` | Retrieve security question | Public |
| POST | `/auth/forgot/reset` | Reset password via security answer | Public |
| GET | `/users/me` | Get current user profile | Authenticated |
| PUT | `/users/me` | Update current user profile | Authenticated |
| GET | `/users` | List all users | Admin |
| PUT | `/users/:id/role` | Change a user's role | Admin |
| GET | `/tickets` | List tickets | Authenticated |
| GET | `/tickets/stats` | Ticket statistics | Authenticated |
| GET | `/tickets/:id` | Get a ticket | Authenticated |
| GET | `/tickets/track/:id` | Track a ticket by ID | Authenticated |
| POST | `/tickets` | Create a ticket | Authenticated |
| PUT | `/tickets/:id` | Update a ticket | Authenticated |
| POST | `/tickets/:id/close` | Close a ticket | Authenticated |
| DELETE | `/tickets/:id` | Delete a ticket | Admin |

Authenticated routes expect a bearer token:
```
Authorization: Bearer <jwt>
```

## Database Schema (auto-created)

- **users** — id, username, email, full_name, password_hash, role (`user`/`admin`), security_question, security_answer_hash
- **tickets** — id, user_id, assignee_id, title, description, category, priority, status, timestamps
- **ticket_history** — audit log of actions performed on a ticket

## License

No license has been specified for this project yet. Add a `LICENSE` file to define usage terms.
