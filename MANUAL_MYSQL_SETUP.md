# Manual MySQL Password Setup

Since automated password reset requires sudo access, here's how to do it manually:

## Option 1: Reset MySQL Password (Recommended)

### Step 1: Stop MySQL
```bash
sudo /usr/local/mysql/support-files/mysql.server stop
```

### Step 2: Start MySQL in Safe Mode
```bash
sudo mysqld_safe --skip-grant-tables --skip-networking &
```
Wait 5 seconds for it to start.

### Step 3: Connect and Reset Password
```bash
mysql -u root
```

Then in MySQL prompt, run:
```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'ARUNA2005';
FLUSH PRIVILEGES;
exit;
```

### Step 4: Stop Safe Mode and Restart
```bash
sudo killall mysqld_safe mysqld
sudo /usr/local/mysql/support-files/mysql.server start
```

### Step 5: Test and Setup
```bash
mysql -u root -p'ARUNA2005' -e "SELECT 1;"
cd "Ride Sharing V/backend"
mysql -u root -p'ARUNA2005' < config/db.sql
```

## Option 2: Find Your Current Password

1. **Check MySQL Workbench**: Open saved connections
2. **Check Keychain**: Search for "mysql" in Keychain Access
3. **Test manually**: `mysql -u root -p` and try different passwords

## Option 3: Use a Different MySQL User

If you have another MySQL user with privileges, update `backend/.env`:
```env
DB_USER=your_username
DB_PASSWORD=your_password
```

## After Password is Set

Once MySQL password is ARUNA2005, run:
```bash
cd "Ride Sharing V"
./setup-with-password.sh ARUNA2005
```

