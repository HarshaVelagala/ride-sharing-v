# 🔐 Fix MySQL Password - Quick Guide

## The Error:
"Database connection failed. Please check your MySQL credentials in backend/.env file. The database password may be incorrect or missing."

## ✅ Solution - Choose One Method:

### Method 1: Use the Setup Script (Easiest)
```bash
./set-mysql-password.sh
```
This script will:
- Ask for your MySQL password
- Test the connection
- Update the .env file
- Create the database
- Restart the backend

### Method 2: Manual Setup

#### Step 1: Find Your MySQL Password
Try connecting to MySQL:
```bash
mysql -u root -p
```
- If it asks for a password, that's your password
- If it connects without asking, your password is empty

#### Step 2: Edit the .env File
```bash
cd backend
nano .env
```

Find this line:
```env
DB_PASSWORD=
```

**If MySQL has a password**, change to:
```env
DB_PASSWORD=your_actual_password
```

**If MySQL has NO password**, keep it as:
```env
DB_PASSWORD=
```

Save: Press `Ctrl+X`, then `Y`, then `Enter`

#### Step 3: Create the Database
```bash
# If MySQL has a password:
mysql -u root -p < config/db.sql

# If MySQL has NO password:
mysql -u root < config/db.sql
```

#### Step 4: Restart Backend
```bash
lsof -ti:5001 | xargs kill -9
npm start
```

## ✅ Done!

Try signing up again at http://localhost:3000

---

## Common MySQL Passwords to Try:
- (empty - no password)
- `root`
- `password`
- `admin`
- Your macOS user password

## Still Having Issues?

1. **Check if MySQL is running:**
   ```bash
   mysql -u root -p -e "SELECT 1;"
   ```

2. **Verify .env file:**
   ```bash
   cat backend/.env | grep DB_PASSWORD
   ```

3. **Check backend logs:**
   ```bash
   tail -20 /tmp/backend.log
   ```

