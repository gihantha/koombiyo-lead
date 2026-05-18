# 🎯 Koombiyo Lead Finder

<p align="center">
  <img src="https://via.placeholder.com/800x400?text=Koombiyo+Dashboard" alt="Koombiyo Dashboard"/>
</p>

<p align="center">
  <a href="#"><img src="https://img.shields.io/badge/React-18-blue.svg"></a>
  <a href="#"><img src="https://img.shields.io/badge/Node.js-18-green.svg"></a>
  <a href="#"><img src="https://img.shields.io/badge/MySQL-8-orange.svg"></a>
  <a href="#"><img src="https://img.shields.io/badge/Tailwind-3-purple.svg"></a>
  <a href="#"><img src="https://img.shields.io/badge/License-MIT-yellow.svg"></a>
</p>

---

## 🚀 Overview
A **full-stack lead generation and tracking system** to identify Sri Lankan social media sellers who may need Koombiyo delivery services.

---

## 📚 Table of Contents
- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running](#-running)
- [Project Structure](#-project-structure)
- [API](#-api)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## ✨ Features

### 📊 Dashboard
- Real-time stats
- Charts (Recharts)
- Recent sellers
- Dark mode 🌙

### 🧾 Seller Management
- CRUD operations
- Filtering & search
- CSV export
- Hot lead highlighting 🔥

### 🔍 Lead Detection
- Score system (0–7)
- Keyword detection
- Engagement tracking

---

## 🛠 Tech Stack

| Layer | Tech |
|------|------|
| Frontend | React + Tailwind |
| Backend | Node.js + Express |
| DB | MySQL |
| Scraper | Python + Playwright |

---

## ⚙️ Installation

```bash
git clone https://github.com/yourusername/koombiyo-lead-finder.git
cd koombiyo-lead-finder
```

### Backend
```bash
cd koombiyo-backend
npm install
npm run dev
```

### Frontend
```bash
cd koombiyo-frontend
npm install
npm start
```

---

## 🔐 Configuration

Create `.env` files:

### Backend
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_secret
```

### Frontend
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## ▶️ Running

- Backend → http://localhost:5000  
- Frontend → http://localhost:3000  

Login:
```
admin / admin123
```

---

## 📁 Project Structure

```
koombiyo/
├── backend/
├── frontend/
└── scraper/
```

---

## 🔌 API

### Login
```
POST /api/auth/login
```

### Sellers
```
GET /api/sellers
POST /api/sellers
PUT /api/sellers/:id
DELETE /api/sellers/:id
```

---

## 🚢 Deployment

### Backend
```bash
pm2 start server.js
```

### Frontend
```bash
npm run build
```

---

## 🐛 Troubleshooting

| Issue | Fix |
|------|-----|
| DB error | Check .env |
| API fail | Check URL |
| Blank page | Check console |

---

## 🤝 Contributing

```bash
git checkout -b feature/new-feature
git commit -m "Add feature"
git push
```

---

## 📄 License
MIT License

---

## ❤️ Built for Sri Lanka
Koombiyo Lead Finder 🇱🇰
