#!/bin/bash

echo "========================================="
echo "  Reset MySQL Root Password"
echo "========================================="
echo ""
echo "This will reset your MySQL root password to: ARUNA2005"
echo ""
read -p "Continue? (y/n): " confirm

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo "Cancelled."
    exit 0
fi

echo ""
echo "Step 1: Stopping MySQL..."
sudo /usr/local/mysql/support-files/mysql.server stop 2>/dev/null || sudo launchctl unload -w /Library/LaunchDaemons/com.oracle.oss.mysql.mysqld.plist 2>/dev/null

echo "Step 2: Starting MySQL in safe mode..."
sudo mysqld_safe --skip-grant-tables --skip-networking &

sleep 3

echo "Step 3: Resetting password..."
mysql -u root << 'SQL'
USE mysql;
UPDATE user SET authentication_string=PASSWORD('ARUNA2005') WHERE User='root';
FLUSH PRIVILEGES;
exit
SQL

echo "Step 4: Stopping safe mode MySQL..."
sudo killall mysqld 2>/dev/null
sleep 2

echo "Step 5: Starting MySQL normally..."
sudo /usr/local/mysql/support-files/mysql.server start 2>/dev/null || sudo launchctl load -w /Library/LaunchDaemons/com.oracle.oss.mysql.mysqld.plist 2>/dev/null

sleep 2

echo ""
echo "Testing new password..."
mysql -u root -p'ARUNA2005' -e "SELECT 1;" 2>&1 | grep -q "ERROR" && {
    echo "❌ Password reset may have failed. Trying alternative method..."
    exit 1
}

echo "✅ Password reset successful!"
echo ""
echo "Now setting up the database..."

cd "$(dirname "$0")/backend"

# Update .env
python3 << 'EOF'
import re
with open('.env', 'r') as f:
    content = f.read()
content = re.sub(r'^DB_PASSWORD=.*', 'DB_PASSWORD=ARUNA2005', content, flags=re.MULTILINE)
with open('.env', 'w') as f:
    f.write(content)
print("✅ Updated .env file")
EOF

# Create database
mysql -u root -p'ARUNA2005' < config/db.sql 2>&1 | grep -v "Warning"

if [ ${PIPESTATUS[0]} -eq 0 ]; then
    echo "✅ Database created!"
    echo ""
    echo "Restarting backend..."
    lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
    sleep 1
    node server.js > /tmp/backend.log 2>&1 &
    sleep 2
    echo "✅ Backend restarted!"
    echo ""
    echo "🎉 Setup complete! Try signing up at http://localhost:3000"
else
    echo "❌ Database creation failed"
fi

