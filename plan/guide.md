# Koombiyo Lead Finder — Complete Developer Guide

> A full-stack lead generation and tracking system for identifying social media sellers in Sri Lanka who may need Koombiyo delivery services.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Tech Stack](#3-tech-stack)
4. [Folder Structure](#4-folder-structure)
5. [Database Design](#5-database-design)
6. [Backend Setup](#6-backend-setup)
7. [Frontend Setup](#7-frontend-setup)
8. [Authentication Flow](#8-authentication-flow)
9. [API Reference](#9-api-reference)
10. [Lead Scoring Logic](#10-lead-scoring-logic)
11. [Keyword Detection](#11-keyword-detection)
12. [Environment Variables](#12-environment-variables)
13. [Running the Project](#13-running-the-project)
14. [Feature Walkthrough](#14-feature-walkthrough)
15. [Deployment Guide](#15-deployment-guide)
16. [Troubleshooting](#16-troubleshooting)

---

## 1. Project Overview

Koombiyo Lead Finder is an internal admin tool that helps the Koombiyo team:

- **Discover** potential social media sellers (Facebook, TikTok, Instagram) who are already doing informal e-commerce
- **Score** those sellers automatically based on their audience size, engagement, and delivery-related keywords
- **Track** outreach progress from initial discovery through to conversion as a Koombiyo delivery customer
- **Manage** all leads in one place with filtering, search, and CSV export

The system does **not** connect directly to social media APIs. It is an internal data management and intelligence tool.

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │              React Frontend (Port 3000)             │   │
│   │                                                     │   │
│   │  Login ──► Dashboard ──► Sellers ──► Detail/Add     │   │
│   │               │                                     │   │
│   │          Recharts + Lucide Icons                    │   │
│   └─────────────────────────┬───────────────────────────┘   │
└─────────────────────────────┼───────────────────────────────┘
                              │ HTTP/JSON  (JWT in header)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              Node.js / Express API (Port 5000)              │
│                                                             │
│   ┌──────────────┐  ┌───────────────┐  ┌────────────────┐  │
│   │  Auth Route  │  │ Sellers Route │  │  Auth Middleware│  │
│   │ POST /login  │  │  Full CRUD    │  │  JWT Verify    │  │
│   └──────────────┘  └───────┬───────┘  └────────────────┘  │
│                             │                               │
│   ┌─────────────────────────▼────────────────────────────┐  │
│   │               Scoring & Keyword Utils                 │  │
│   │         calculateScore()  detectKeywords()           │  │
│   └─────────────────────────┬────────────────────────────┘  │
└─────────────────────────────┼───────────────────────────────┘
                              │ mysql2/promise
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    MySQL Database                           │
│                                                             │
│   ┌───────────────────┐     ┌──────────────────────────┐   │
│   │     sellers       │────►│         posts            │   │
│   │  id, name,        │ 1:N │  id, seller_id,          │   │
│   │  platform,        │     │  content,                │   │
│   │  followers,       │     │  keywords_detected (JSON)│   │
│   │  score, status    │     └──────────────────────────┘   │
│   └───────────────────┘                                     │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
Admin enters seller  ──►  POST /sellers
                               │
                    ┌──────────▼──────────┐
                    │  detectKeywords()    │  ← scans post content
                    │  calculateScore()   │  ← followers + engagement + keywords
                    └──────────┬──────────┘
                               │
                    INSERT into sellers + posts tables
                               │
                    Score returned to frontend
                               │
                    Hot lead? (score ≥ 4) ──► highlighted in orange
```

---

## 3. Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Frontend | React | 18+ | UI framework |
| Charts | Recharts | 2.x | Platform & score charts |
| Icons | Lucide React | 0.383+ | UI icons |
| Styling | Tailwind CSS | Core utilities | Utility-first styles |
| Backend | Node.js | 18+ | Runtime |
| API | Express | 4.x | REST API framework |
| Auth | jsonwebtoken | 9.x | JWT signing & verification |
| Database | MySQL | 8+ | Relational data storage |
| DB Driver | mysql2 | 3.x | Async MySQL client (Promise API) |
| Env Vars | dotenv | 16.x | Environment config |
| Dev Server | nodemon | 3.x | Auto-restart on file changes |

---

## 4. Folder Structure

### Complete Project Layout

```
koombiyo/
│
├── koombiyo-backend/               ← Express REST API
│   ├── server.js                   ← App entry point, middleware, route mount
│   ├── package.json
│   ├── .env                        ← Your local env (never commit this)
│   ├── .env.example                ← Template for .env
│   │
│   ├── database/
│   │   ├── db.js                   ← MySQL connection pool (mysql2/promise)
│   │   └── schema.sql              ← Table definitions + seed data
│   │
│   ├── middleware/
│   │   └── auth.js                 ← JWT Bearer token verification
│   │
│   ├── routes/
│   │   ├── auth.js                 ← POST /auth/login
│   │   └── sellers.js              ← GET/POST/PUT/DELETE /sellers
│   │
│   └── utils/
│       └── scoring.js              ← detectKeywords() + calculateScore()
│
└── koombiyo-frontend/              ← React SPA
    ├── package.json
    ├── .env                        ← REACT_APP_API_URL
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js                ← ReactDOM.render entry
        ├── App.jsx                 ← Root component, routing state
        │
        ├── components/
        │   ├── Sidebar.jsx         ← Navigation sidebar
        │   ├── StatCard.jsx        ← Overview metric card
        │   ├── ScoreBadge.jsx      ← Score pill (orange if hot)
        │   ├── PlatformBadge.jsx   ← Platform colored pill
        │   └── StatusBadge.jsx     ← New / Contacted / Converted pill
        │
        ├── pages/
        │   ├── LoginPage.jsx       ← Auth form
        │   ├── OverviewPage.jsx    ← Dashboard with charts
        │   ├── SellersPage.jsx     ← Table with search/filter/sort
        │   ├── SellerDetailPage.jsx← Full seller view + status buttons
        │   └── AddSellerPage.jsx   ← Manual entry form
        │
        └── utils/
            ├── api.js              ← Axios/fetch wrapper (auth header)
            └── scoring.js          ← Client-side preview scoring
```

> **Note:** The `KoombiyoLeadFinder.jsx` artifact in this project is a self-contained single-file version of the entire frontend, suitable for rapid prototyping or demo purposes. For production, split it into the folder structure above.

---

## 5. Database Design

### Entity Relationship Diagram

```
sellers                              posts
─────────────────────────           ──────────────────────────────
id           INT  PK AUTO           id                INT  PK AUTO
name         VARCHAR(150) NOT NULL  seller_id         INT  FK → sellers.id
platform     ENUM(Facebook,         content           TEXT
             TikTok,Instagram)      keywords_detected JSON
followers    INT                    created_at        TIMESTAMP
engagement_rate  DECIMAL(8,2)
contact_info VARCHAR(200)           Indexes:
score        TINYINT (0–7)          ─ idx_seller_id (seller_id)
status       ENUM(New,Contacted,
             Converted)
created_at   TIMESTAMP
updated_at   TIMESTAMP ON UPDATE

Indexes:
─ idx_platform (platform)
─ idx_score    (score)
─ idx_status   (status)
```

### Schema SQL

```sql
CREATE DATABASE IF NOT EXISTS koombiyo_leads
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE koombiyo_leads;

CREATE TABLE sellers (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(150) NOT NULL,
  platform        ENUM('Facebook','TikTok','Instagram') NOT NULL,
  followers       INT NOT NULL DEFAULT 0,
  engagement_rate DECIMAL(8,2) NOT NULL DEFAULT 0,
  contact_info    VARCHAR(200),
  score           TINYINT NOT NULL DEFAULT 0,
  status          ENUM('New','Contacted','Converted') NOT NULL DEFAULT 'New',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_platform (platform),
  INDEX idx_score    (score),
  INDEX idx_status   (status)
) ENGINE=InnoDB;

CREATE TABLE posts (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  seller_id         INT NOT NULL,
  content           TEXT,
  keywords_detected JSON,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (seller_id) REFERENCES sellers(id) ON DELETE CASCADE,
  INDEX idx_seller_id (seller_id)
) ENGINE=InnoDB;
```

### Why These Design Choices?

- **`keywords_detected` is JSON** — the list of matched keywords varies in length and doesn't need relational queries. JSON is ideal here.
- **`score` as TINYINT** — max value is 7, so TINYINT (max 127) is sufficient and efficient.
- **`ON DELETE CASCADE` on posts** — deleting a seller should clean up all related posts automatically.
- **`ON UPDATE CURRENT_TIMESTAMP`** — `updated_at` updates automatically whenever any field changes.
- **Separate `posts` table** — keeps the `sellers` table lean and allows multiple posts per seller in future.

---

## 6. Backend Setup

### Step 1 — Install Node.js (18+)

```bash
# Check existing version
node --version

# Install via nvm if needed
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
nvm install 18
nvm use 18
```

### Step 2 — Install MySQL

```bash
# macOS
brew install mysql
brew services start mysql

# Ubuntu/Debian
sudo apt install mysql-server
sudo systemctl start mysql

# Windows
# Download MySQL Installer from https://dev.mysql.com/downloads/
```

### Step 3 — Create the Database

```bash
# Log into MySQL
mysql -u root -p

# Run the schema file
mysql -u root -p < koombiyo-backend/database/schema.sql
```

Or from within MySQL shell:

```sql
SOURCE /path/to/koombiyo-backend/database/schema.sql;
```

### Step 4 — Install Dependencies

```bash
cd koombiyo-backend
npm install
```

This installs: `express`, `cors`, `dotenv`, `jsonwebtoken`, `mysql2`, `nodemon`.

### Step 5 — Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your MySQL credentials (see [Section 12](#12-environment-variables)).

### Step 6 — Start the Server

```bash
# Development (auto-restarts on file save)
npm run dev

# Production
npm start
```

You should see:

```
✅ MySQL connected
🚀 Koombiyo API running on http://localhost:5000
```

### Verify the API is Working

```bash
curl http://localhost:5000/health
# → {"status":"ok","service":"Koombiyo Lead Finder"}
```

---

## 7. Frontend Setup

### Option A — Use the Single-File Demo (Quick Start)

The `KoombiyoLeadFinder.jsx` file is a fully self-contained React app with in-memory state. It requires no backend to run and is perfect for demos.

Just open it in Claude or any React sandbox (CodeSandbox, StackBlitz).

### Option B — Full React App with Backend

#### Step 1 — Create React App

```bash
npx create-react-app koombiyo-frontend
cd koombiyo-frontend
```

#### Step 2 — Install Dependencies

```bash
npm install recharts lucide-react axios
```

#### Step 3 — Configure API URL

Create `koombiyo-frontend/.env`:

```
REACT_APP_API_URL=http://localhost:5000
```

#### Step 4 — Create API Utility

Create `src/utils/api.js`:

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('koombiyo_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      sessionStorage.removeItem('koombiyo_token');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export default api;
```

#### Step 5 — Start the Frontend

```bash
npm start
```

Opens at `http://localhost:3000`.

---

## 8. Authentication Flow

```
User enters credentials
        │
        ▼
POST /auth/login
{ username: "admin", password: "admin123" }
        │
        ▼
Server validates against .env ADMIN_USER / ADMIN_PASS
        │
     ┌──┴──┐
   valid   invalid
     │         │
     ▼         ▼
Sign JWT    401 Unauthorized
token       { error: "Invalid credentials" }
     │
     ▼
Return { token, user }
     │
     ▼
Frontend stores token in sessionStorage
     │
     ▼
All subsequent requests include:
Authorization: Bearer <token>
     │
     ▼
auth.js middleware verifies token on every
protected route. Expired/invalid → 401.
```

### JWT Token Structure

```json
Header:  { "alg": "HS256", "typ": "JWT" }
Payload: { "id": 1, "username": "admin", "role": "admin", "iat": ..., "exp": ... }
Secret:  JWT_SECRET from .env
Expiry:  8 hours (configurable via JWT_EXPIRES)
```

### Security Notes

- In production, store admin credentials as a bcrypt hash in the database, not in `.env`.
- Always use HTTPS in production so tokens are not intercepted.
- Set `JWT_SECRET` to a long, random string (minimum 32 characters).
- Consider shortening `JWT_EXPIRES` to `1h` for sensitive environments.

---

## 9. API Reference

**Base URL:** `http://localhost:5000`

All `/sellers` endpoints require the header:
```
Authorization: Bearer <your_jwt_token>
```

---

### POST `/auth/login`

Authenticate and receive a JWT.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response 200:**
```json
{
  "token": "eyJhbGci...",
  "user": { "id": 1, "username": "admin", "role": "admin" }
}
```

**Response 401:**
```json
{ "error": "Invalid credentials" }
```

---

### GET `/sellers`

Retrieve a paginated, filtered, sorted list of sellers.

**Query Parameters:**

| Param | Type | Default | Description |
|---|---|---|---|
| `platform` | string | — | Filter: `Facebook`, `TikTok`, `Instagram` |
| `minScore` | number | — | Minimum score (e.g. `4` for hot leads) |
| `status` | string | — | `New`, `Contacted`, `Converted` |
| `search` | string | — | Search in name or contact_info |
| `sortBy` | string | `created_at` | `created_at`, `followers`, `score`, `engagement_rate` |
| `sortDir` | string | `desc` | `asc` or `desc` |
| `page` | number | `1` | Page number |
| `limit` | number | `20` | Results per page |

**Response 200:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Nimali Perera",
      "platform": "Facebook",
      "followers": 12000,
      "engagement_rate": 150.00,
      "contact_info": "nimali.perera@gmail.com",
      "score": 7,
      "status": "New",
      "created_at": "2024-03-01T00:00:00.000Z",
      "updated_at": "2024-03-01T00:00:00.000Z"
    }
  ],
  "total": 7,
  "page": 1,
  "limit": 20
}
```

**Example Requests:**
```bash
# Hot leads only
GET /sellers?minScore=4&sortBy=score

# Facebook sellers, sorted by followers
GET /sellers?platform=Facebook&sortBy=followers&sortDir=desc

# Search for "nimali"
GET /sellers?search=nimali

# Page 2, 10 results
GET /sellers?page=2&limit=10
```

---

### GET `/sellers/hot`

Returns all sellers with score ≥ 4, ordered by score descending.

**Response 200:**
```json
{
  "data": [ ...sellers... ],
  "count": 4
}
```

---

### GET `/sellers/:id`

Returns full seller details including all associated posts.

**Response 200:**
```json
{
  "id": 1,
  "name": "Nimali Perera",
  "platform": "Facebook",
  "followers": 12000,
  "engagement_rate": 150.00,
  "contact_info": "nimali.perera@gmail.com",
  "score": 7,
  "status": "New",
  "created_at": "...",
  "posts": [
    {
      "id": 1,
      "content": "Cash on delivery available! DM to buy now.",
      "keywords_detected": ["cash on delivery", "dm to buy"],
      "created_at": "..."
    }
  ]
}
```

---

### POST `/sellers`

Create a new seller. Score is calculated automatically.

**Request Body:**
```json
{
  "name": "Nimali Perera",
  "platform": "Facebook",
  "followers": 12000,
  "engagementRate": 150,
  "contactInfo": "nimali.perera@gmail.com",
  "postContent": "Cash on delivery! DM to buy now."
}
```

Fields `name`, `platform`, `followers`, and `engagementRate` are required.

**Response 201:**
```json
{
  "id": 8,
  "name": "Nimali Perera",
  "platform": "Facebook",
  "followers": 12000,
  "engagement_rate": 150.00,
  "score": 7,
  "status": "New",
  "created_at": "..."
}
```

---

### PUT `/sellers/:id/status`

Update only the status of a seller. Useful for the "Mark as Contacted" and "Mark as Converted" buttons.

**Request Body:**
```json
{ "status": "Contacted" }
```

Valid values: `New`, `Contacted`, `Converted`.

**Response 200:** Returns the full updated seller object.

---

### PUT `/sellers/:id`

Update seller details. Score is recalculated automatically.

**Request Body (all fields optional):**
```json
{
  "name": "Nimali Perera Updated",
  "platform": "Instagram",
  "followers": 15000,
  "engagementRate": 200,
  "contactInfo": "new@gmail.com"
}
```

---

### DELETE `/sellers/:id`

Permanently delete a seller and all their posts (via CASCADE).

**Response 200:**
```json
{ "message": "Seller deleted" }
```

---

## 10. Lead Scoring Logic

Every seller receives a score between **0 and 7** calculated from three signals:

```
Score = follower_points + engagement_points + keyword_points
```

| Signal | Condition | Points |
|---|---|---|
| Followers | `followers > 5000` | +2 |
| Engagement Rate | `engagementRate > 100` (percent) | +2 |
| Keywords Detected | One or more delivery keywords found | +3 |
| **Maximum** | All three conditions met | **7** |

### Score Tiers

| Score | Classification | UI Treatment |
|---|---|---|
| 0–1 | Cold lead | Gray badge |
| 2–3 | Warm lead | Gray badge |
| 4–7 | **Hot lead** | Orange badge with 🔥 icon |

### Hot Lead Threshold

Any seller with **score ≥ 4** is considered a hot lead. This means they either:
- Have a large, engaged audience (followers > 5000 AND engagement > 100%), OR
- Are already using delivery language in their posts (keywords detected) plus one other signal

### Scoring Code

```javascript
// utils/scoring.js

function calculateScore({ followers, engagementRate, keywordsDetected }) {
  let score = 0;
  if (Number(followers) > 5000) score += 2;
  if (Number(engagementRate) > 100) score += 2;
  if (Array.isArray(keywordsDetected) && keywordsDetected.length > 0) score += 3;
  return score;
}
```

Score is calculated on `POST /sellers` and recalculated on `PUT /sellers/:id`. It is stored in the `sellers.score` column for fast querying without recomputation.

---

## 11. Keyword Detection

When a seller's post content is submitted, it is scanned for delivery-intent keywords. These signals indicate the seller is already doing informal e-commerce and likely needs a delivery partner.

### Detected Keywords

| Keyword | Intent Signal |
|---|---|
| `"cash on delivery"` | Already doing COD sales |
| `"cod"` | Abbreviation for COD |
| `"inbox to order"` | Taking orders via DM |
| `"dm to buy"` | Taking orders via DM |
| `"delivery available"` | Actively offering delivery |
| `"free delivery"` | Running delivery promotions |
| `"delivers"` | Self-describing as delivering |

### Detection Logic

Detection is **case-insensitive substring matching**. The entire post content is lowercased and checked for each keyword string:

```javascript
function detectKeywords(text) {
  if (!text || typeof text !== "string") return [];
  const lower = text.toLowerCase();
  return KEYWORDS.filter((kw) => lower.includes(kw));
}
```

Matched keywords are returned as an array and stored as JSON in the `posts.keywords_detected` column.

### Example

```
Input:  "Get your items with Cash on Delivery! DM to buy. Fast shipping available."
Output: ["cash on delivery", "dm to buy"]
Score bonus: +3 points
```

### Extending Keywords

To add more keywords, edit the `KEYWORDS` array in `utils/scoring.js`:

```javascript
const KEYWORDS = [
  "cash on delivery",
  "inbox to order",
  "dm to buy",
  "delivery available",
  "cod",
  "free delivery",
  "delivers",
  // Add your keywords here:
  "whatsapp to order",
  "island wide delivery",
  "same day delivery",
];
```

---

## 12. Environment Variables

### Backend `.env`

```bash
# ── Server ──────────────────────────────────────
PORT=5000
FRONTEND_URL=http://localhost:3000

# ── MySQL ───────────────────────────────────────
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=koombiyo_leads

# ── Auth ────────────────────────────────────────
# Change JWT_SECRET to a long random string in production!
JWT_SECRET=koombiyo_change_this_to_something_long_and_random
JWT_EXPIRES=8h
ADMIN_USER=admin
ADMIN_PASS=admin123
```

### Frontend `.env`

```bash
REACT_APP_API_URL=http://localhost:5000
```

### Generating a Secure JWT Secret

```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# OpenSSL
openssl rand -hex 64
```

---

## 13. Running the Project

### Development (Both Services)

Open two terminal windows:

**Terminal 1 — Backend:**
```bash
cd koombiyo-backend
npm run dev
# Watching for file changes...
# ✅ MySQL connected
# 🚀 Koombiyo API running on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd koombiyo-frontend
npm start
# Compiled successfully!
# Local: http://localhost:3000
```

Then open `http://localhost:3000` in your browser and log in with `admin` / `admin123`.

### Using the Single-File Demo

If you just want to run the demo without a backend:

1. Open `KoombiyoLeadFinder.jsx` in the Claude chat window — it renders interactively
2. Or paste it into [StackBlitz](https://stackblitz.com) / [CodeSandbox](https://codesandbox.io)
3. Log in with `admin` / `admin123`

All data is stored in React state (in-memory) — no database required.

---

## 14. Feature Walkthrough

### Login Page

- Enter credentials: `admin` / `admin123`
- On success, JWT is returned from the server and stored in `sessionStorage`
- All protected routes redirect to login if the token is missing or expired

### Overview Dashboard

Displays four stat cards at the top:

| Card | Value |
|---|---|
| Total Sellers | Count of all rows in `sellers` table |
| Hot Leads | Count where `score >= 4` |
| Converted | Count where `status = 'Converted'` |
| Avg Score | Mean of all scores, rounded to 1 decimal |

Below the cards:
- **Platform Distribution** — Pie chart showing Facebook / TikTok / Instagram split
- **Score Distribution** — Bar chart grouping sellers into 0–1, 2–3, 4–5, 6–7 buckets
- **Recently Added** — Last 5 sellers by `created_at`, clickable to open detail view

### Sellers Table

Full list of all sellers with:

- **Search** — filters by name or contact info (client-side in demo, query param in API)
- **Platform filter** — dropdown for All / Facebook / TikTok / Instagram
- **Score filter** — All / Hot Leads (≥4) / Cold Leads (<4)
- **Sort** — click column headers for Followers, Engagement Rate, Score (with asc/desc toggle)
- **Simulate button** — generates a random Sri Lankan seller with randomised data
- **Export button** — downloads current filtered view as `koombiyo_sellers.csv`
- **Add Seller button** — navigates to the Add Seller form

Hot lead rows are visually highlighted with an orange tint background and an orange avatar.

### Seller Detail Page

Displays full information for one seller:

- Name, platform badge, status badge, score badge
- Metrics: followers, engagement rate, date added
- Contact info
- Detected keywords (highlighted orange pills)
- Sample post content
- Score breakdown — shows which of the 3 conditions were met with ✓/✗ indicators
- **Mark as Contacted** button (disabled if already Contacted or Converted)
- **Mark as Converted** button (disabled if already Converted)

### Add Seller Form

Manual entry form with:

- Name, Platform (dropdown), Followers, Engagement Rate, Contact Info — all required
- Post Content — optional textarea; triggers live keyword detection
- **Live Score Preview** — updates in real time as you type, shows detected keywords and current score

On submit, the seller is saved and a confirmation screen shows the final score with a hot lead alert if score ≥ 4.

---

## 15. Deployment Guide

### Backend Deployment (Ubuntu VPS / DigitalOcean Droplet)

#### 1. Install dependencies on server

```bash
sudo apt update
sudo apt install nodejs npm mysql-server nginx
```

#### 2. Upload project files

```bash
scp -r koombiyo-backend/ user@your-server-ip:/var/www/koombiyo/
```

#### 3. Install and run with PM2

```bash
npm install -g pm2
cd /var/www/koombiyo/koombiyo-backend
npm install --production
pm2 start server.js --name koombiyo-api
pm2 save
pm2 startup   # enables auto-start on reboot
```

#### 4. Configure MySQL on server

```bash
sudo mysql_secure_installation
mysql -u root -p < database/schema.sql
```

#### 5. Nginx reverse proxy

Create `/etc/nginx/sites-available/koombiyo`:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/koombiyo /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 6. Enable HTTPS with Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

### Frontend Deployment (Netlify / Vercel)

#### Netlify

```bash
# Build
cd koombiyo-frontend
REACT_APP_API_URL=https://api.yourdomain.com npm run build

# Deploy
npx netlify-cli deploy --prod --dir=build
```

#### Vercel

```bash
npm install -g vercel
cd koombiyo-frontend
vercel --env REACT_APP_API_URL=https://api.yourdomain.com
```

### Production Checklist

Before going live, verify:

- [ ] `JWT_SECRET` is a random 64-character string (not the default)
- [ ] `ADMIN_PASS` is changed from `admin123`
- [ ] `DB_PASSWORD` is a strong password
- [ ] HTTPS is enabled on both frontend and API
- [ ] `FRONTEND_URL` in backend `.env` points to the live frontend domain
- [ ] MySQL user has only the necessary permissions (`SELECT`, `INSERT`, `UPDATE`, `DELETE` on `koombiyo_leads.*`)
- [ ] `NODE_ENV=production` is set
- [ ] PM2 is configured for auto-restart

---

## 16. Troubleshooting

### ❌ `ER_ACCESS_DENIED_ERROR` on startup

**Cause:** Wrong MySQL credentials in `.env`.

**Fix:** Verify `DB_USER` and `DB_PASSWORD` match a MySQL user that has access to `koombiyo_leads`:

```sql
-- Run in MySQL shell
CREATE USER 'koombiyo'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON koombiyo_leads.* TO 'koombiyo'@'localhost';
FLUSH PRIVILEGES;
```

---

### ❌ `ECONNREFUSED` connecting to MySQL

**Cause:** MySQL is not running.

**Fix:**
```bash
# macOS
brew services start mysql

# Linux
sudo systemctl start mysql
sudo systemctl status mysql
```

---

### ❌ API returns `401 Unauthorized` for all seller requests

**Cause:** Token is missing, expired, or the `JWT_SECRET` changed after the token was issued.

**Fix:** Log out and log in again to get a fresh token. Ensure `JWT_SECRET` is consistent and not changing between restarts.

---

### ❌ CORS error in browser (`Cross-Origin Request Blocked`)

**Cause:** `FRONTEND_URL` in `.env` doesn't match where the React app is running.

**Fix:** Set `FRONTEND_URL=http://localhost:3000` in backend `.env` for development. Restart the server after changing `.env`.

---

### ❌ `Table 'koombiyo_leads.sellers' doesn't exist`

**Cause:** The schema hasn't been applied to MySQL yet.

**Fix:**
```bash
mysql -u root -p < koombiyo-backend/database/schema.sql
```

---

### ❌ Score is always 0

**Cause:** `followers` or `engagementRate` is being passed as a string instead of a number.

**Fix:** The backend calls `Number()` on both values. Ensure you're sending numeric types in the request body, or that the form values are parsed before sending (`parseInt`, `parseFloat`).

---

### ❌ Keywords not being detected

**Cause:** Keyword matching is case-insensitive but requires an exact substring match.

**Fix:** Ensure the post content actually contains the full keyword phrase (e.g., `"cash on delivery"` not just `"delivery"`). Check the `KEYWORDS` array in `utils/scoring.js` and add shorter variants if needed.

---

*Last updated: 2024 — Koombiyo Lead Finder v1.0*