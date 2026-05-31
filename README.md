# SupermarketPOS
A minimal, fully working Supermarket Point-of-Sale system built as a student portfolio project.

**Stack:** HTML/CSS/JS · ASP.NET Core 8 Web API · SQL Server

---

## Folder Structure

```
supermarket-pos/
├── database.sql              ← Run this first
├── README.md
│
├── API/                      ← ASP.NET Core backend
│   ├── API.csproj
│   ├── Program.cs
│   ├── appsettings.json
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   ├── ProductsController.cs
│   │   └── SalesController.cs
│   ├── Data/
│   │   └── AppDbContext.cs
│   ├── Models/
│   │   └── Models.cs
│   └── Services/
│       └── AuthService.cs
│
└── frontend/                 ← Static HTML frontend
    ├── index.html            (Login)
    ├── dashboard.html
    ├── products.html
    ├── pos.html              (POS Billing)
    ├── sales.html
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js
        ├── auth.js
        ├── products.js
        └── pos.js
```

---

## Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| .NET SDK | 8.0+ | https://dotnet.microsoft.com/download |
| SQL Server | 2019+ or Express | https://www.microsoft.com/sql-server |
| VS Code | Latest | https://code.visualstudio.com |

VS Code Extensions recommended:
- C# Dev Kit (ms-dotnettools.csdevkit)
- SQL Server (ms-mssql.mssql)
- Live Server (ritwickdey.liveserver)

---

## Setup Instructions

### Step 1 — Database

1. Open SQL Server Management Studio (SSMS) or Azure Data Studio
2. Connect to your local SQL Server instance
3. Open `database.sql`
4. Run the entire script (`F5` or Execute)
5. Verify: database `SupermarketPOS` is created with tables and seed data

> **Default login:** `admin` / `admin123`

---

### Step 2 — Backend API

1. Open a terminal in the `API/` folder:
   ```bash
   cd API
   ```

2. Restore NuGet packages:
   ```bash
   dotnet restore
   ```

3. Edit `appsettings.json` if your SQL Server connection differs:
   ```json
   "DefaultConnection": "Server=localhost;Database=SupermarketPOS;Trusted_Connection=True;TrustServerCertificate=True;"
   ```
   For SQL Server with username/password:
   ```json
   "DefaultConnection": "Server=localhost;Database=SupermarketPOS;User Id=sa;Password=YourPassword;TrustServerCertificate=True;"
   ```

4. Run the API:
   ```bash
   dotnet run
   ```
   The API will start on **http://localhost:5000**

---

### Step 3 — Frontend

**Option A — VS Code Live Server (Recommended)**
1. Install the Live Server extension
2. Open `frontend/` folder in VS Code
3. Right-click `index.html` → **"Open with Live Server"**
4. Browser opens at `http://127.0.0.1:5500/index.html`

**Option B — Simple Python HTTP server**
```bash
cd frontend
python -m http.server 5500
# Open http://localhost:5500
```

**Option C — Open directly in browser**
- Just double-click `frontend/index.html`
- Note: Some browsers block fetch from `file://` — use a server instead

---

## Running in VS Code (Full Setup)

1. Open the `supermarket-pos/` root folder in VS Code
2. Open two terminals:

   **Terminal 1 — API:**
   ```bash
   cd API
   dotnet run
   ```

   **Terminal 2 — Frontend:**
   Right-click `index.html` → Open with Live Server

3. Navigate to the frontend URL and log in.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/products` | List all products |
| GET | `/api/products?search=milk` | Search products |
| GET | `/api/products/{id}` | Get product by ID |
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |
| GET | `/api/products/dashboard` | Dashboard stats |
| GET | `/api/sales` | List all sales |
| GET | `/api/sales/{id}` | Sale detail |
| POST | `/api/sales` | Create sale (checkout) |

All endpoints except `/api/auth/login` require `Authorization: Bearer <token>` header.

---

## Features

- ✅ JWT login (8-hour session, stored in localStorage)
- ✅ Dashboard with total products / sales / revenue
- ✅ Product CRUD (Add / Edit / Delete / Search)
- ✅ Low stock badges (green >10, yellow 1–10, red 0)
- ✅ POS grid — click products to add to cart
- ✅ Cart with quantity controls and remove buttons
- ✅ Stock validation on checkout (prevents overselling)
- ✅ Receipt modal after successful sale
- ✅ Sales history with per-sale detail modal
- ✅ Responsive layout

---

## Default Credentials

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

The password is BCrypt-hashed in the database. To change it, generate a new BCrypt hash and update the `Users` table.

---

## Common Issues

**CORS error in browser:**
The API allows all origins by default. If you see CORS errors, make sure the API is running on port 5000.

**"Trusted_Connection" fails:**
Use SQL auth instead:
```
Server=.;Database=SupermarketPOS;User Id=sa;Password=YourPass;TrustServerCertificate=True;
```

**dotnet not found:**
Download .NET 8 SDK from https://dotnet.microsoft.com/download/dotnet/8.0

**Port 5000 in use:**
Edit `API/Properties/launchSettings.json` or add to `appsettings.json`:
```json
"Kestrel": { "Endpoints": { "Http": { "Url": "http://localhost:5001" } } }
```
Then update `API_BASE` in `frontend/js/api.js`.

---

## Project Notes

- No migrations needed — database is created by the SQL script
- JWT key is in `appsettings.json` — change it in production
- BCrypt work factor is 11 (secure but fast enough for dev)
- All API responses are JSON
- Frontend uses vanilla JS only — no build step required
