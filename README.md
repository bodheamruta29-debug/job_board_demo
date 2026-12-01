# Healthcare Recruitment Job Board & Admin Dashboard

A custom-coded, full-stack healthcare recruitment job board built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express + MySQL** on the backend. Designed for staffing agencies and healthcare employers without WordPress plugins, third-party embeds, or iframes.

## Project Structure

```text
healthcare-job-board/
├── frontend/                  # React + Vite + Tailwind CSS client
│   ├── src/
│   │   ├── config/brand.js    # Central company name, logo, and color config
│   │   ├── components/        # Reusable UI components (JobCard, FilterSidebar, etc.)
│   │   ├── context/           # AuthContext and ToastContext
│   │   ├── pages/             # JobBoardPage, JobDetailsPage, AdminDashboardPage
│   │   ├── services/api.js    # Cookie + CSRF-aware API client
│   │   └── utils/             # Formatters and localStorage saved jobs
├── backend/                   # Node.js + Express REST API
│   ├── scripts/create-admin.js# CLI script to create/update admin accounts
│   └── src/
│       ├── config/            # MySQL pool and domain constants
│       ├── middleware/        # JWT cookie auth, CSRF, rate limiters, Multer upload
│       ├── routes/            # Public jobs, applications, auth, and admin routes
│       └── utils/             # Input validators
├── database/
│   ├── schema.sql             # MySQL tables, foreign keys, and indexes
│   └── seed.sql               # 14 realistic sample healthcare jobs
├── .env.example               # Environment variable template
├── .gitignore
└── README.md
```

---

## 1. Prerequisites

- **Node.js** 18.x or newer and **npm** 9.x or newer
- **MySQL** 8.0+ (or MariaDB 10.5+)

---

## 2. Installing Dependencies

Install backend and frontend packages from the project root:

```bash
cd backend
npm install

cd ../frontend
npm install
```

---

## 3. Creating the MySQL Database & Importing Schema + Sample Data

Log into MySQL and import `database/schema.sql` and `database/seed.sql`:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p healthcare_job_board < database/seed.sql
```

This creates the `healthcare_job_board` database with `admins`, `jobs`, `applications`, and `talent_pool` tables, plus 14 sample healthcare positions.

---

## 4. Configuring Environment Variables

Copy `.env.example` to `.env` in the project root (or `backend/.env`) and update the values:

```bash
cp .env.example .env
```

Generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Update `.env` with your MySQL credentials (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) and paste the generated `JWT_SECRET`.

---

## 5. Creating the First Admin Account Securely

Run the interactive admin creation script from the `backend/` folder:

```bash
cd backend
npm run create-admin
```

You can also pass arguments directly:

```bash
node scripts/create-admin.js --name "Recruiter Admin" --email "admin@example.com" --password "YourStrongPassword123!"
```

Passwords are hashed with **bcrypt** (12 salt rounds) before being stored in MySQL.

---

## 6. Running Frontend and Backend Locally

Open two terminal windows:

**Terminal 1 — Backend API (http://localhost:5000):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend App (http://localhost:5173):**
```bash
cd frontend
npm run dev
```

- Public Job Board: `http://localhost:5173/`
- Admin Dashboard: `http://localhost:5173/admin`

---

## 7. Building the Frontend for Production

```bash
cd frontend
npm run build
```

This outputs static assets to `frontend/dist/`. When `NODE_ENV=production` is set, the Express backend (`backend/src/server.js`) automatically serves `frontend/dist/` alongside `/api/*` routes.

---

## 8. Deploying on Node.js-Compatible Hosting

You can deploy on any Node.js VPS (DigitalOcean, AWS EC2, Linode) or PaaS (Render, Railway, Fly.io) with a managed MySQL database:

1. Provision a MySQL 8 database and import `database/schema.sql` (and optionally `database/seed.sql`).
2. Set production environment variables (`NODE_ENV=production`, `COOKIE_SECURE=true`, `FRONTEND_URL=https://jobs.yourdomain.com`, `JWT_SECRET`, `DB_*`, `UPLOAD_DIR`).
3. Build the frontend (`cd frontend && npm install && npm run build`).
4. Install backend production dependencies (`cd backend && npm install --omit=dev`).
5. Run `node backend/scripts/create-admin.js` once to create your production admin.
6. Start the server with a process manager such as PM2:
   ```bash
   pm2 start backend/src/server.js --name healthcare-job-board
   ```

---

## 9. Connecting a Custom Domain or Subdomain

To host the job board at `https://jobs.yourdomain.com` without an iframe:

1. Create an `A` (or `CNAME`) DNS record pointing `jobs.yourdomain.com` to your server's IP address or hosting hostname.
2. Link directly to `https://jobs.yourdomain.com` from your main website's **Careers** or **Find Jobs** navigation link.
3. Set `FRONTEND_URL=https://jobs.yourdomain.com` in your `.env` so CORS allows requests from your domain.

---

## 10. Configuring HTTPS & Persistent Resume Storage

### HTTPS (Nginx + Let's Encrypt)
Use Nginx as a reverse proxy in front of Node.js (port 5000) and enable free TLS certificates via Certbot:

```nginx
server {
    listen 80;
    server_name jobs.yourdomain.com;

    client_max_body_size 6M;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Then run:
```bash
sudo certbot --nginx -d jobs.yourdomain.com
```

### Persistent Resume Storage
- Uploaded resumes are stored privately outside the public web root (`UPLOAD_DIR`).
- On container/PaaS platforms (Render, Railway, Docker), mount a **persistent volume** (e.g., `/var/data/resumes`) and set `UPLOAD_DIR=/var/data/resumes` in `.env` so resumes survive deployments.
- Resumes are never served statically; only authenticated admins can download them via `/api/admin/resumes/:type/:id/download`.

---

## 11. Customizing Brand Name, Logo, and Colors

Edit `frontend/src/config/brand.js` to customize:
- `companyName` and `shortName`
- `logoUrl` (path to your logo image)
- `supportEmail` and `tagline`
- Brand palette tokens in `frontend/tailwind.config.js`
