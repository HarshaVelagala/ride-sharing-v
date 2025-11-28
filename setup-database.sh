#!/bin/bash

echo "=== Ride Sharing Database Setup ==="
echo ""

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    echo "Error: MySQL is not installed or not in PATH"
    exit 1
fi

# Get MySQL password
read -sp "Enter MySQL root password (press Enter if no password): " MYSQL_PASSWORD
echo ""

# Update .env file
cd backend
if [ -z "$MYSQL_PASSWORD" ]; then
    # No password
    sed -i '' 's/^DB_PASSWORD=.*/DB_PASSWORD=/' .env
else
    # Has password
    sed -i '' "s/^DB_PASSWORD=.*/DB_PASSWORD=$MYSQL_PASSWORD/" .env
fi

# Update PORT to 5001
sed -i '' 's/^PORT=.*/PORT=5001/' .env

echo "Updated backend/.env file"
echo ""

# Create database
if [ -z "$MYSQL_PASSWORD" ]; then
    mysql -u root < config/db.sql
else
    mysql -u root -p"$MYSQL_PASSWORD" < config/db.sql
fi

if [ $? -eq 0 ]; then
    echo "✅ Database created successfully!"
    echo ""
    echo "You can now restart the backend server:"
    echo "  cd backend && npm start"
else
    echo "❌ Database creation failed. Please check your MySQL credentials."
    exit 1
fi

