# 🧭 Taxi Ad Network Project — Development Roadmap


## 📁 Overview

The platform manages **taxis**, their **assigned devices**, and **advertisements** displayed on those devices.
It includes a web dashboard for administrators to manage assignments, view data, and maintain control over the ad network.

**Stack**
- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **Frontend:** HTML + TailwindCSS + Vanilla JS (modals, dashboard)
- **Auth:** Firewall

---

## ✅ Phase 1 — Core Backend (Completed)

| Task | Status | Notes |
|------|---------|-------|
| Initialize Express app & connect MongoDB | ✅ | Working server setup |
| Create Taxi, Device, and Ad models | ✅ | Mongoose schemas complete |
| Taxi CRUD (`get/add/update/delete`) | ✅ | Implemented in `taxiController.js` |
| Device CRUD | ✅ | Fully functional |
| Ad CRUD | ✅ | Includes image upload |
| Assign / Unassign Device to Taxi | ✅ | Working routes & controller |
| Assign Ads to Taxi | ✅ | Backend logic in place |
| Validation Middleware | ✅ | Plate number, model, etc. |
| Modular Routes | ✅ | `taxiRoutes.js`, `deviceRoutes.js`, etc. |

---

## ⚙️ Phase 2 — Authentication & Security

| Task | Status | Notes |
|------|---------|-------|
| JWT generation on login | ✅ | Implemented in auth controller |
| JWT verification middleware | ✅ | Protects admin routes |
| Login UI | ⚙️ Partial | Works, needs error handling |
| Token persistence (localStorage) | ⚙️ Partial | Verify on reload |
| Logout function | ⏳ Pending | Add clear token logic |
| Secure headers (`helmet`, `rate-limit`) | ✅ | Applied |
| CORS configuration | ⏳ Pending | Required for production separation |

---

## 💡 Phase 3 — Admin Dashboard UI

| Task | Status | Notes |
|------|---------|-------|
| Dashboard layout (Tailwind) | ✅ | Functional |
| Tabs for Taxis / Devices / Ads | ✅ | Dynamic switching |
| Manage Ads modal | ✅ | Opens and displays ads |
| Manage Devices modal | ✅ | Functional |
| Assign / Unassign logic | ⚙️ Partial | Verify DB updates properly |
| Search / Filter bars | ⏳ Pending | For scalability |
| Loading indicators | ⏳ Pending | Improve UX |
| Toasts / Alerts | ⏳ Pending | Success and error notifications |
| Mobile responsiveness | ⏳ Pending | Tailwind tweaks |

---

## 🧩 Phase 4 — Advanced Dashboard Features

| Task | Status | Notes |
|------|---------|-------|
| Taxi → Device → Ads relationship view | ⏳ Pending | Tabular or card layout |
| Unassign buttons | ⚙️ Partial | Some logic exists |
| Ad reordering (drag or arrows) | ⚙️ Partial | Current method unstable |
| Pagination | ⏳ Pending | For large datasets |
| Bulk assignment | ⏳ Pending | Optional for admins |
| Search / Filter / Sort | ⏳ Pending | Useful for ads & taxis |
| Statistics dashboard | ⏳ Pending | Basic charts or summary cards |

---

## 🧠 Phase 5 — Quality & Maintenance

| Task | Status | Notes |
|------|---------|-------|
| Error handling middleware | ✅ | Implemented |
| Flash or inline error display | ⏳ Pending | Integrate with frontend |
| 404 / fallback routes | ⏳ Pending | Add user-friendly message |
| Request logging (`morgan`) | ✅ | Configured |
| Code cleanup & comments | ⚙️ Ongoing | Standardize naming |
| Environment variables (`.env`) | ✅ | DB & JWT_SECRET defined |

---

## 🚀 Phase 6 — Deployment & Production

| Task | Status | Notes |
|------|---------|-------|
| Production build | ⏳ Pending | Optimize assets |
| Hosting setup (MongoDB Atlas / Render / Vercel) | ⏳ Pending | Choose provider |
| Process manager (PM2 / Docker) | ⏳ Pending | Stability |
| HTTPS setup | ⏳ Pending | SSL configuration |
| Backup strategy | ⏳ Pending | MongoDB dump / cloud backup |

---

### Raspberry Pi Node.js Client
- `index.js` — Main entry point
  - Reads configuration from `config.json`
  - Checks in with the central server
  - Updates playlist + media files using Axios
  - Falls back to offline cache when no network
  - Starts playback loop from local storage

### Supporting Modules
- `modules/network.js`
  - Handles `checkIn()` — verifies server availability and retrieves device info
  - Handles `syncContent()` — syncs local files with remote manifest
- `modules/playback.js`
  - Runs `playbackLoop()` — plays local videos using `omxplayer`

### Local Data
- `data/` — stores JSON playlists
- `cache/` — stores downloaded media files

### Dependencies
- Node.js, Axios, fs, omxplayer

### Setup Commands
```bash
sudo apt update && sudo apt install -y nodejs npm omxplayer
mkdir cache data
npm install
npm start
```

---

## ⚙️ Phase 1 — Stabilize Pi Client

| Task | Description |
|------|--------------|
| Retry logic | Implement exponential backoff for failed API calls |
| Check-in tracking | Store last successful check-in timestamp |
| Auto restart | Use `pm2` or `systemd` to restart client on crash |
| Local logs | Record all playback and network events |
| CLI options | Add `--debug` and `--force-sync` flags |

---

## 🌐 Phase 2 — Node.js Server Integration

| Feature | Description |
|----------|--------------|
| API endpoints | `/playlist`, `/manifest`, `/checkin/:deviceId` |
| Database | MongoDB models for Devices, Playlists, Ads |
| Dashboard | Manage devices, playlists, and view stats |
| Media storage | Serve videos via CDN or local static folder |
| Authentication | Secure admin routes with JWT or Passport |


## 📊 Optional Add-ons (Future)

| Feature | Description |
|----------|-------------|
| Analytics dashboard | Charts for ad impressions per taxi |
| Role-based users | Admin / Manager / Advertiser access |
| Real-time updates | Socket.io for live assignments |
| Email notifications | Notify advertisers on assignment |
| Multi-language support | For global scalability |
| Image optimization | For uploaded ads |

---

May God help us all

**Maintainer:** dacc
**Last updated:** 2025-10-31
