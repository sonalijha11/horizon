# PrithviNet – Full Stack Implementation Plan

## Overview

Build the **PrithviNet Smart Environmental Monitoring Platform** from scratch into `c:\Users\sonal\Documents\Prithvinet2`. The stack is:

- **Frontend**: React + Vite, React Router DOM, Recharts, Leaflet, Axios, Vanilla CSS
- **Backend**: Node.js + Express, JWT authentication, Mongoose
- **Database**: MongoDB (local or Atlas)

---

## Project Structure

```
Prithvinet2/
├── client/          ← React + Vite frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── hooks/
│       └── utils/
└── server/          ← Node.js + Express backend
    ├── routes/
    ├── controllers/
    ├── models/
    └── middleware/
```

---

## Backend Changes

### [NEW] `server/` — Node.js + Express API
- **`server.js`** – Entry point, connects MongoDB, registers CORS, mounts routes
- **`config/db.js`** – Mongoose connection helper
- **`.env`** – `MONGO_URI`, `JWT_SECRET`, `PORT`

#### Models
- **`models/User.js`** – name, email, password (bcrypt), role (operator|citizen)
- **`models/MonitoringStation.js`** – name, location {lat,lng}, district, type (air|water|noise)
- **`models/PollutionData.js`** – stationId (ref), parameter, value, timestamp
- **`models/Alert.js`** – type, level (low|medium|high|critical), message, timestamp
- **`models/Contact.js`** – name, email, message, createdAt

#### Middleware
- **`middleware/auth.js`** – JWT verify middleware
- **`middleware/role.js`** – Role-based access guard (operator only)

#### Routes & Controllers
| Route | Method | Auth | Description |
|-------|--------|------|-------------|
| `/api/auth/register` | POST | No | Register user |
| `/api/auth/login` | POST | No | Login, return JWT |
| `/api/air` | GET | No | Air pollution readings |
| `/api/water` | GET | No | Water pollution readings |
| `/api/noise` | GET | No | Noise readings |
| `/api/monitoring` | POST | Operator | Upload pollution reading |
| `/api/stations` | GET | No | All stations |
| `/api/stations` | POST | Operator | Add station |
| `/api/alerts` | GET | JWT | Get alerts |
| `/api/contact` | POST | No | Submit contact message |

#### Seed Script
- **`seed.js`** – Seeds demo users (1 operator, 1 citizen), stations (12 across India), pollution data, alerts

---

## Frontend Changes

### [NEW] `client/` — React + Vite

#### Pages
- **`pages/Home.jsx`** – Public dashboard: hero, stat cards, charts, Leaflet map
- **`pages/AboutUs.jsx`** – Mission, features, team section
- **`pages/ContactUs.jsx`** – Contact form → POST /api/contact
- **`pages/Login.jsx`** – Role selector (Operator/Citizen) + login form
- **`pages/OperatorDashboard.jsx`** – Protected, operator-only dashboard
- **`pages/CitizenDashboard.jsx`** – Protected, citizen dashboard

#### Components
- **`components/Navbar.jsx`** – Responsive navbar with route links
- **`components/StatCard.jsx`** – Reusable statistic card
- **`components/PollutionChart.jsx`** – Recharts line/bar chart wrapper
- **`components/PollutionMap.jsx`** – Leaflet map with color-coded markers
- **`components/AlertPanel.jsx`** – Alert list with severity coloring
- **`components/ProtectedRoute.jsx`** – Guards routes by auth + role

#### Services
- **`services/api.js`** – Axios instance with JWT interceptor
- **`services/auth.js`** – login(), getUser(), logout()
- **`services/monitoring.js`** – fetchAir(), fetchWater(), fetchNoise(), fetchStations()

#### Hooks
- **`hooks/useAuth.js`** – Auth context consumer hook
- **`hooks/usePollution.js`** – Polling hook for real-time data

#### Context
- **`context/AuthContext.jsx`** – JWT storage, user state, login/logout

#### Styling
- **`index.css`** – Global design system: green/blue/white environmental theme, CSS variables, animations, glassmorphism cards

---

## Verification Plan

### Automated / CLI Tests

1. **Start backend**:
   ```powershell
   cd c:\Users\sonal\Documents\Prithvinet2\server
   node seed.js       # seed demo data
   node server.js     # start on port 5000
   ```
2. **Test APIs with curl/browser**:
   - `GET http://localhost:5000/api/stations` → returns station list
   - `POST http://localhost:5000/api/auth/login` with `{"email":"operator@prithvinet.com","password":"Operator@123"}` → returns JWT
3. **Start frontend**:
   ```powershell
   cd c:\Users\sonal\Documents\Prithvinet2\client
   npm run dev        # starts on http://localhost:5173
   ```

### Browser Verification (via browser subagent)
- Navigate to `http://localhost:5173` → Home page loads with hero, stats, charts, map
- Click **About Us** and **Contact Us** pages
- Click **Login** → select Operator → login → redirected to Operator Dashboard
- Operator Dashboard: view stations, charts, map, alerts panel
- Logout → Login as Citizen → Citizen Dashboard with pollution view and complaint form

---

> [!IMPORTANT]
> MongoDB must be available (local `mongodb://localhost:27017` or Atlas URI in `.env`). The plan defaults to **local MongoDB**. If you have Atlas credentials, please share them so I can update the `.env`.
