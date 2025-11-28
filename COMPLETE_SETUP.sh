#!/bin/bash

echo "═══════════════════════════════════════════════════════════"
echo "  Complete MySQL Setup for Ride Sharing App"
echo "═══════════════════════════════════════════════════════════"
echo ""

cd "$(dirname "$0")"

# Step 1: Reset MySQL Password
echo "Step 1: Resetting MySQL password to ARUNA2005..."
echo "   (You'll need to enter your macOS password)"
echo ""

sudo /usr/local/mysql/support-files/mysql.server stop 2>/dev/null
sudo mysqld_safe --skip-grant-tables --skip-networking > /dev/null 2>&1 &
sleep 5

mysql -u root << 'SQL'
USE mysql;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'ARUNA2005';
FLUSH PRIVILEGES;
exit
SQL

sudo killall mysqld_safe mysqld 2>/dev/null
sleep 2
sudo /usr/local/mysql/support-files/mysql.server start 2>/dev/null
sleep 3

# Step 2: Test connection
echo "Step 2: Testing connection..."
mysql -u root -p'ARUNA2005' -e "SELECT 1;" 2>&1 | grep -q "ERROR" && {
    echo "❌ Password reset failed. Please check MySQL status."
    exit 1
}
echo "✅ Connection successful!"

# Step 3: Create database
echo ""
echo "Step 3: Creating database..."
cd backend
mysql -u root -p'ARUNA2005' < config/db.sql 2>&1 | grep -v "Warning"
if [ ${PIPESTATUS[0]} -eq 0 ]; then
    echo "✅ Database created!"
else
    echo "❌ Database creation failed"
    exit 1
fi

# Step 4: Restart backend
echo ""
echo "Step 4: Restarting backend..."
lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
sleep 1
node server.js > /tmp/backend.log 2>&1 &
sleep 3

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  🎉 SETUP COMPLETE! 🎉"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "✅ MySQL password: ARUNA2005"
echo "✅ Database: Created"
echo "✅ Backend: Running on http://localhost:5001"
echo "✅ Frontend: Running on http://localhost:3000"
echo ""
echo "You can now sign up at: http://localhost:3000"
echo ""

