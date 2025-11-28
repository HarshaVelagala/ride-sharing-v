# Finding Your MySQL Password

The password "harsha" is not working. Let's find the correct password.

## Method 1: Test the Password

Open Terminal and run:
```bash
mysql -u root -p
```

When prompted, enter: **harsha**

- If it works → You'll see `mysql>` prompt
- If it fails → The password is different

## Method 2: Check MySQL Workbench

If you use MySQL Workbench:
1. Open MySQL Workbench
2. Look at your saved connections
3. The password might be stored there

## Method 3: Check Keychain (macOS)

1. Open **Keychain Access** app
2. Search for "mysql" or "root"
3. You might find stored credentials

## Method 4: Reset MySQL Password

If you can't find it, we can reset it:

```bash
# Stop MySQL
sudo /usr/local/mysql/support-files/mysql.server stop

# Start MySQL in safe mode (no password required)
sudo mysqld_safe --skip-grant-tables &

# Connect without password
mysql -u root

# Reset password
ALTER USER 'root'@'localhost' IDENTIFIED BY 'harsha';
FLUSH PRIVILEGES;
exit;

# Restart MySQL normally
sudo /usr/local/mysql/support-files/mysql.server restart
```

## Once You Have the Correct Password

Run:
```bash
cd "Ride Sharing V"
./setup-with-password.sh YOUR_CORRECT_PASSWORD
```

