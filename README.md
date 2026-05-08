# SmartPark Stock Inventory Management System (SIMS)

**SmartPark** is a company located in Rubavu District, Western Province of Rwanda, providing multiple car-related services. This web-based application replaces their manual, paper-based system for managing stock and spare parts.

---

## 📋 Project Overview

The Stock Inventory Management System (SIMS) enables SmartPark to:
- Manage spare parts inventory (name, category, quantity, unit price, total price)
- Record stock in transactions (purchases)
- Record stock out transactions (sales/usage)
- Track real-time stock status
- Generate comprehensive reports

---

## 🏗️ System Architecture

### Database Design (ERD)

**Entities and Relationships:**

1. **Spare_Part** (Primary entity)
   - SparePartID (PK, Auto-increment)
   - Name
   - Category
   - Quantity
   - UnitPrice
   - TotalPrice (Computed: Quantity × UnitPrice)

2. **Stock_In** (Records incoming stock)
   - StockInID (PK, Auto-increment)
   - SparePartID (FK → Spare_Part)
   - StockInQuantity
   - StockInDate

3. **Stock_Out** (Records outgoing stock)
   - StockOutID (PK, Auto-increment)
   - SparePartID (FK → Spare_Part)
   - StockOutQuantity
   - StockOutUnitPrice
   - StockOutTotalPrice (Computed: StockOutQuantity × StockOutUnitPrice)
   - StockOutDate

4. **Users** (Authentication)
   - UserID (PK, Auto-increment)
   - Username (Unique)
   - PasswordHash (bcrypt encrypted)
   - CreatedAt

**Relationships:**
- Spare_Part ↔ Stock_In: One-to-Many (One spare part can have multiple stock-in records)
- Spare_Part ↔ Stock_Out: One-to-Many (One spare part can have multiple stock-out records)

**Cardinalities:**
```
Spare_Part (1) ----< (N) Stock_In
Spare_Part (1) ----< (N) Stock_Out
```

---

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Authentication:** express-session (session-based)
- **Password Encryption:** bcryptjs (strong encryption)
- **Environment Variables:** dotenv

### Frontend
- **Framework:** React.js (with Vite)
- **Routing:** React Router DOM
- **Styling:** Tailwind CSS (responsive design)
- **HTTP Client:** Axios
- **Notifications:** react-hot-toast

---

## 📁 Project Structure

```
SmartPark_SIMS/
├── backend-project/
│   ├── routes/
│   │   ├── auth.js          # Login/logout endpoints
│   │   ├── spareParts.js    # Spare parts CRUD
│   │   ├── stockIn.js       # Stock in operations
│   │   ├── stockOut.js      # Stock out CRUD (full)
│   │   └── reports.js       # Reports endpoints
│   ├── db.js                # MySQL connection pool
│   ├── initDB.js            # Database initialization script
│   ├── server.js            # Express server entry point
│   ├── .env                 # Environment configuration
│   └── package.json
│
└── frontend-project/
    ├── src/
    │   ├── api/
    │   │   └── axios.js     # Axios instance
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── SpareParts.jsx
    │   │   ├── StockIn.jsx
    │   │   ├── StockOut.jsx
    │   │   └── Reports.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server (v5.7 or higher)
- npm or yarn

### Step 1: Clone/Extract Project
```bash
cd SmartPark_SIMS
```

### Step 2: Backend Setup

1. Navigate to backend folder:
```bash
cd backend-project
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables (`.env`):
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=SIMS
SESSION_SECRET=smartpark_sims_secret_key_2025
```

4. Initialize database:
```bash
node initDB.js
```
This creates the SIMS database, all tables, and a default admin user.

5. Start backend server:
```bash
npm start
```
Backend runs on `http://localhost:5000`

### Step 3: Frontend Setup

1. Navigate to frontend folder:
```bash
cd ../frontend-project
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```
Frontend runs on `http://localhost:3000`

---

## 🔐 Default Login Credentials

- **Username:** `admin`
- **Password:** `Admin@1234`

The password meets strong encryption requirements (uppercase, lowercase, number, special character).

---

## 📱 Features & Usage

### 1. **Spare Parts Management**
- Add new spare parts with name, category, quantity, and unit price
- View all spare parts in a searchable table
- Total price automatically calculated
- Real-time stock status indicators (In Stock, Low Stock, Out of Stock)

### 2. **Stock In (Purchases)**
- Record incoming stock with quantity and date
- Automatically updates spare part quantity
- View complete stock-in history
- Calculates total value of purchases

### 3. **Stock Out (Sales/Usage)**
- Record outgoing stock with quantity, unit price, and date
- **Full CRUD operations:**
  - **Create:** Add new stock-out records
  - **Read:** View all stock-out transactions
  - **Update:** Edit existing records
  - **Delete:** Remove records (restores quantity)
- Validates sufficient stock before allowing transactions
- Automatically decreases spare part quantity
- Calculates total price per transaction

### 4. **Reports**
Three comprehensive report views:

**a) Stock Status Report**
- Current quantity per spare part
- Total stock in vs. stock out
- Current stock value
- Status indicators

**b) Stock In Summary**
- All stock-in transactions
- Total value of purchases
- Date-wise tracking

**c) Stock Out Summary**
- All stock-out transactions
- Total sales/usage value
- Date-wise tracking

### 5. **Session-Based Authentication**
- Secure login with encrypted passwords
- Session management with 8-hour expiry
- Protected routes (redirects to login if not authenticated)
- Logout functionality

---

## 🎨 UI/UX Features

- **Responsive Design:** Works on desktop, tablet, and mobile
- **Tailwind CSS:** Modern, clean interface
- **Color-Coded Status:**
  - Blue: Spare Parts
  - Green: Stock In
  - Red: Stock Out
  - Orange: Low Stock warnings
- **Real-time Feedback:** Toast notifications for all actions
- **Form Validation:** Client and server-side validation
- **Loading States:** Spinners during data fetching
- **Confirmation Modals:** For destructive actions (delete)

---

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Check session status

### Spare Parts
- `GET /api/spare-parts` - List all spare parts
- `GET /api/spare-parts/:id` - Get single spare part
- `POST /api/spare-parts` - Create spare part

### Stock In
- `GET /api/stock-in` - List all stock-in records
- `POST /api/stock-in` - Record stock in

### Stock Out
- `GET /api/stock-out` - List all stock-out records
- `GET /api/stock-out/:id` - Get single record
- `POST /api/stock-out` - Record stock out
- `PUT /api/stock-out/:id` - Update record
- `DELETE /api/stock-out/:id` - Delete record

### Reports
- `GET /api/reports/stock-status` - Current stock status
- `GET /api/reports/stock-in-summary` - Stock in summary
- `GET /api/reports/stock-out-summary` - Stock out summary

---

## 🔒 Security Features

1. **Password Encryption:** bcryptjs with 12 salt rounds
2. **Session Management:** HTTP-only cookies
3. **SQL Injection Prevention:** Parameterized queries
4. **CORS Configuration:** Restricted to frontend origin
5. **Input Validation:** Both client and server-side
6. **Transaction Safety:** Database transactions for critical operations

---

## 🧪 Testing the Application

1. **Login:** Use admin/Admin@1234
2. **Add Spare Parts:** Navigate to Spare Parts, add 3-5 items
3. **Record Stock In:** Add incoming stock for parts
4. **Record Stock Out:** Remove stock (test validation)
5. **Update Stock Out:** Edit a stock-out record
6. **Delete Stock Out:** Delete a record (quantity restored)
7. **View Reports:** Check all three report tabs
8. **Logout:** Test session termination

---

## 📊 Database Schema (SQL)

```sql
CREATE DATABASE SIMS;
USE SIMS;

CREATE TABLE Users (
  UserID INT AUTO_INCREMENT PRIMARY KEY,
  Username VARCHAR(100) NOT NULL UNIQUE,
  PasswordHash VARCHAR(255) NOT NULL,
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Spare_Part (
  SparePartID INT AUTO_INCREMENT PRIMARY KEY,
  Name VARCHAR(150) NOT NULL,
  Category VARCHAR(100) NOT NULL,
  Quantity INT NOT NULL DEFAULT 0,
  UnitPrice DECIMAL(10,2) NOT NULL,
  TotalPrice DECIMAL(12,2) GENERATED ALWAYS AS (Quantity * UnitPrice) STORED
);

CREATE TABLE Stock_In (
  StockInID INT AUTO_INCREMENT PRIMARY KEY,
  SparePartID INT NOT NULL,
  StockInQuantity INT NOT NULL,
  StockInDate DATE NOT NULL,
  FOREIGN KEY (SparePartID) REFERENCES Spare_Part(SparePartID) ON DELETE CASCADE
);

CREATE TABLE Stock_Out (
  StockOutID INT AUTO_INCREMENT PRIMARY KEY,
  SparePartID INT NOT NULL,
  StockOutQuantity INT NOT NULL,
  StockOutUnitPrice DECIMAL(10,2) NOT NULL,
  StockOutTotalPrice DECIMAL(12,2) GENERATED ALWAYS AS (StockOutQuantity * StockOutUnitPrice) STORED,
  StockOutDate DATE NOT NULL,
  FOREIGN KEY (SparePartID) REFERENCES Spare_Part(SparePartID) ON DELETE CASCADE
);
```

---

## 🎯 Task Completion Checklist

✅ **1. ERD Design** - Entities, relationships, cardinalities, primary/foreign keys  
✅ **2. Database Creation** - SIMS database with all tables  
✅ **3. Project Structure** - backend-project and frontend-project folders  
✅ **4. React.js Setup** - Vite, dependencies, modules installed  
✅ **5. Node.js Environment** - Express.js backend configured  
✅ **6. UI Components** - Responsive pages with menu (SparePart, StockIn, StockOut, Reports, Logout)  
✅ **7. Tailwind CSS** - Modern, responsive UI design  
✅ **8. Backend Development** - Node.js + Express.js + MySQL with CRUD operations  
✅ **9. CRUD Operations:**
   - Insert: All forms (SparePart, StockIn, StockOut)
   - Delete, Update, Retrieve: StockOut form  
✅ **10. Session-Based Login** - Strong encrypted password (Admin@1234)

---

## 🐛 Troubleshooting

### Backend won't start
- Check MySQL is running
- Verify `.env` credentials
- Run `node initDB.js` again

### Frontend can't connect
- Ensure backend is running on port 5000
- Check proxy configuration in `vite.config.js`

### Database errors
- Verify MySQL user has proper permissions
- Check database name matches `.env`

---

## 📞 Support

For issues or questions about SmartPark SIMS:
- Check the console logs (browser and terminal)
- Verify all dependencies are installed
- Ensure MySQL server is running

---

## 📄 License

This project was developed for SmartPark, Rubavu District, Western Province, Rwanda.

---

**Developed by:** Full Stack Developer  
**Date:** 2025  
**Location:** Rubavu District, Western Province, Rwanda
