#!/bin/bash

echo "========================================="
echo "  MySQL Password Configuration"
echo "========================================="
echo ""

cd "$(dirname "$0")/backend"

# Get MySQL password
echo "Enter your MySQL root password:"
echo "(If MySQL has no password, just press Enter)"
read -s MYSQL_PASSWORD
echo ""

# Test the connection
echo "Testing MySQL connection..."
if [ -z "$MYSQL_PASSWORD" ]; then
    mysql -u root -e "SELECT 1;" &> /dev/null
    TEST_RESULT=$?
else
    mysql -u root -p"$MYSQL_PASSWORD" -e "SELECT 1;" &> /dev/null
    TEST_RESULT=$?
fi

if [ $TEST_RESULT -ne 0 ]; then
    echo "❌ Connection failed. Please check your password."
    exit 1
fi

echo "✅ Connection successful!"
echo ""

# Update .env file
echo "Updating backend/.env file..."

# Escape special characters for sed
if [ -z "$MYSQL_PASSWORD" ]; then
    # No password
    sed -i '' 's/^DB_PASSWORD=.*/DB_PASSWORD=/' .env
    MYSQL_CMD="mysql -u root"
else
    # Has password - need to escape special chars
    ESCAPED_PASSWORD=$(echo "$MYSQL_PASSWORD" | sed 's/[[\.*^$()+?{|]/\\&/g')
    sed -i '' "s|^DB_PASSWORD=.*|DB_PASSWORD=$ESCAPED_PASSWORD|" .env
    MYSQL_CMD="mysql -u root -p\"$MYSQL_PASSWORD\""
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
    echo ""
    echo "✅✅✅ Database setup complete! ✅✅✅"
    echo ""
    echo "Restarting backend server..."
    
    # Restart backend
    lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
    sleep 1
    node server.js > /tmp/backend.log 2>&1 &
    sleep 2
    
    echo "✅ Backend restarted!"
    echo ""
    echo "You can now try signing up again at http://localhost:3000"
else
    echo ""
    echo "❌ Database creation failed."
    exit 1
fi

