#!/bin/bash

echo "========================================="
echo "  Ride Sharing - Database Setup Fix"
echo "========================================="
echo ""

cd "$(dirname "$0")"

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    echo "❌ Error: MySQL is not installed or not in PATH"
    exit 1
fi

echo "This script will help you set up the MySQL database connection."
echo ""

# Try to detect if MySQL needs a password
echo "Testing MySQL connection without password..."
mysql -u root -e "SELECT 1;" &> /dev/null
NO_PASSWORD=$?

if [ $NO_PASSWORD -eq 0 ]; then
    echo "✅ MySQL connection works without password"
    MYSQL_PASSWORD=""
    MYSQL_CMD="mysql -u root"
else
    echo "MySQL requires a password"
    read -sp "Enter MySQL root password: " MYSQL_PASSWORD
    echo ""
    MYSQL_CMD="mysql -u root -p${MYSQL_PASSWORD}"
    
    # Test the connection
    echo "Testing connection..."
    $MYSQL_CMD -e "SELECT 1;" &> /dev/null
    if [ $? -ne 0 ]; then
        echo "❌ Connection failed. Please check your password."
        exit 1
    fi
    echo "✅ Connection successful!"
fi

echo ""
echo "Updating backend/.env file..."

# Update .env file
cd backend
if [ -z "$MYSQL_PASSWORD" ]; then
    sed -i '' 's/^DB_PASSWORD=.*/DB_PASSWORD=/' .env
else
    # Escape special characters in password for sed
    ESCAPED_PASSWORD=$(echo "$MYSQL_PASSWORD" | sed 's/[[\.*^$()+?{|]/\\&/g')
    sed -i '' "s/^DB_PASSWORD=.*/DB_PASSWORD=${ESCAPED_PASSWORD}/" .env
fi

# Ensure PORT is 5001
sed -i '' 's/^PORT=.*/PORT=5001/' .env

echo "✅ Updated backend/.env file"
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
    echo "The backend server needs to be restarted to use the new database settings."
    echo ""
    echo "To restart:"
    echo "  1. Stop the current backend (Ctrl+C if running in terminal)"
    echo "  2. Run: cd backend && npm start"
    echo ""
else
    echo ""
    echo "❌ Database creation failed."
    echo "You may need to create it manually:"
    if [ -z "$MYSQL_PASSWORD" ]; then
        echo "  mysql -u root < backend/config/db.sql"
    else
        echo "  mysql -u root -p < backend/config/db.sql"
    fi
    exit 1
fi

