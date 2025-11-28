# Database Setup - Quick Fix

## The Problem
The signup is failing with "Server error" because MySQL requires a password, but the backend `.env` file has an empty password.

## Solution - Choose One:

### Option 1: If you know your MySQL password

1. **Edit the `.env` file:**
   ```bash
   cd backend
   nano .env
   # or use any text editor
   ```

2. **Update this line:**
   ```env
   DB_PASSWORD=your_actual_mysql_password
   ```
   (Replace `your_actual_mysql_password` with your real MySQL root password)

3. **Create the database:**
   ```bash
   mysql -u root -p < config/db.sql
   ```
   (Enter your password when prompted)

4. **Restart the backend:**
   ```bash
   # Stop the current backend (find the process and kill it, or Ctrl+C if in terminal)
   npm start
   ```

### Option 2: If MySQL has NO password

1. **Create the database:**
   ```bash
   cd backend
   mysql -u root < config/db.sql
   ```

2. **Make sure `.env` has empty password:**
   ```env
   DB_PASSWORD=
   ```

3. **Restart the backend**

### Option 3: Use the setup script

Run the interactive script:
```bash
./fix-database.sh
```

## Verify It Works

After setting up, try signing up again. You should now see a more specific error message if something is still wrong.

## Common MySQL Passwords to Try

If you're not sure of your password, common defaults are:
- (empty/no password)
- `root`
- `password`
- `admin`
- Your macOS user password

## Check Current MySQL Password

You can test your MySQL connection:
```bash
mysql -u root -p
```
If it works, use that password in the `.env` file.

