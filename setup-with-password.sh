#!/bin/bash

echo "========================================="
echo "  MySQL Database Setup"
echo "========================================="
echo ""

cd "$(dirname "$0")/backend"

# Get password from command line or prompt
if [ -z "$1" ]; then
    echo "Enter your MySQL root password:"
    echo "(Press Enter if MySQL has no password)"
    read -s MYSQL_PASSWORD
    echo ""
else
    MYSQL_PASSWORD="$1"
fi

# Test connection
echo "Testing MySQL connection..."
if [ -z "$MYSQL_PASSWORD" ]; then
    mysql -u root -e "SELECT 1;" &> /dev/null
    TEST_RESULT=$?
    MYSQL_CMD="mysql -u root"
else
    mysql -u root -p"$MYSQL_PASSWORD" -e "SELECT 1;" &> /dev/null
    TEST_RESULT=$?
    MYSQL_CMD="mysql -u root -p\"$MYSQL_PASSWORD\""
fi

if [ $TEST_RESULT -ne 0 ]; then
    echo "❌ Connection failed. Please check your password."
    echo ""
    echo "Common passwords to try:"
    echo "  - root"
    echo "  - password"
    echo "  - admin"
    echo "  - (empty - no password)"
    exit 1
fi

echo "✅ Connection successful!"
echo ""

# Update .env file
echo "Updating backend/.env file..."
if [ -z "$MYSQL_PASSWORD" ]; then
    sed -i '' 's/^DB_PASSWORD=.*/DB_PASSWORD=/' .env
else
    # Use a different method to avoid sed escaping issues
    python3 << EOF
import re
with open('.env', 'r') as f:
    content = f.read()
content = re.sub(r'^DB_PASSWORD=.*', f'DB_PASSWORD={r"$MYSQL_PASSWORD"}', content, flags=re.MULTILINE)
with open('.env', 'w') as f:
    f.write(content)
EOF
fi

echo "✅ Updated .env file"
echo ""

# Create database
echo "Creating database and tables..."
if [ -z "$MYSQL_PASSWORD" ]; then
    mysql -u root < config/db.sql
else
    mysql -u root -p"$MYSQL_PASSWORD" < config/db.sql
fi

if [ $? -eq 0 ]; then
    echo "✅ Database created successfully!"
    echo ""
    
    # Restart backend
    echo "Restarting backend server..."
    lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
    sleep 1
    
    node server.js > /tmp/backend.log 2>&1 &
    sleep 2
    
    echo "✅ Backend restarted!"
    echo ""
    echo "🎉 Setup complete! You can now try signing up at http://localhost:3000"
else
    echo "❌ Database creation failed."
    exit 1
fi

