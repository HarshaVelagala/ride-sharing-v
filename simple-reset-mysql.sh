#!/bin/bash

echo "Resetting MySQL root password to: ARUNA2005"
echo ""
echo "This requires administrator access."
echo ""

# Stop MySQL
echo "Stopping MySQL..."
sudo /usr/local/mysql/support-files/mysql.server stop 2>/dev/null

# Start in safe mode
echo "Starting MySQL in safe mode..."
sudo mysqld_safe --skip-grant-tables --skip-networking > /dev/null 2>&1 &
sleep 5

# Reset password
echo "Resetting password..."
mysql -u root << 'SQL'
ALTER USER 'root'@'localhost' IDENTIFIED BY 'ARUNA2005';
FLUSH PRIVILEGES;
exit
SQL

# Stop safe mode
echo "Stopping safe mode..."
sudo killall mysqld_safe mysqld 2>/dev/null
sleep 2

# Start normally
echo "Starting MySQL normally..."
sudo /usr/local/mysql/support-files/mysql.server start 2>/dev/null
sleep 3

# Test
echo "Testing new password..."
mysql -u root -p'ARUNA2005' -e "SELECT 1;" 2>&1 | grep -q "ERROR" && {
    echo "❌ Reset failed. You may need to do this manually."
    exit 1
}

echo "✅ Password reset to ARUNA2005!"
echo ""
echo "Now setting up database..."

cd "$(dirname "$0")/backend"

# Update .env
python3 << 'EOF'
import re
with open('.env', 'r') as f:
    content = f.read()
content = re.sub(r'^DB_PASSWORD=.*', 'DB_PASSWORD=ARUNA2005', content, flags=re.MULTILINE)
with open('.env', 'w') as f:
    f.write(content)
EOF

# Create database
mysql -u root -p'ARUNA2005' < config/db.sql 2>&1 | grep -v "Warning"

if [ ${PIPESTATUS[0]} -eq 0 ]; then
    echo "✅ Database created!"
    
    # Restart backend
    lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
    sleep 1
    node server.js > /tmp/backend.log 2>&1 &
    sleep 2
    
    echo "✅ Backend restarted!"
    echo "🎉 Setup complete!"
else
    echo "❌ Database creation failed"
fi

