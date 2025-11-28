# Quick Fix for Signup Error

## The Problem
The signup is failing because:
1. **Database connection error**: MySQL requires a password but the `.env` file has an empty password
2. **Port conflict**: Port 5000 is used by macOS AirPlay, so the backend is now on port 5001

## Solution

### Option 1: Quick Setup Script (Recommended)
Run the setup script:
```bash
./setup-database.sh
```
This will:
- Ask for your MySQL password
- Update the `.env` file
- Create the database and tables

### Option 2: Manual Setup

1. **Update backend/.env file**:
   ```bash
   cd backend
   ```
   
   Edit `.env` and set:
   ```env
   PORT=5001
   DB_PASSWORD=your_mysql_password_here
   ```
   (Replace `your_mysql_password_here` with your actual MySQL root password)

2. **Create the database**:
   ```bash
   mysql -u root -p < config/db.sql
   ```
   (Enter your MySQL password when prompted)

3. **Restart the backend**:
   ```bash
   npm start
   ```

### Option 3: If MySQL has no password

If your MySQL doesn't require a password, just create the database:
```bash
cd backend
mysql -u root < config/db.sql
```

Then restart the backend server.

## Verify It's Working

After setting up the database, try signing up again. The error message should now be more specific if there are any other issues.

## Current Status
- ✅ Backend server: Running on port 5001
- ✅ Frontend: Running on port 3000  
- ❌ Database: Needs to be configured (see above)

