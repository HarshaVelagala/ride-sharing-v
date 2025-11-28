#!/bin/bash

echo "========================================="
echo "  Final Database Setup"
echo "========================================="
echo ""
echo "This assumes MySQL password is already set to: ARUNA2005"
echo ""

cd "$(dirname "$0")/backend"

# Test connection
echo "Testing MySQL connection..."
mysql -u root -p'ARUNA2005' -e "SELECT 1;" 2>&1 | grep -q "ERROR" && {
    echo "❌ Connection failed. Password ARUNA2005 is not set."
    echo ""
    echo "Please reset MySQL password first (see MANUAL_MYSQL_SETUP.md)"
    exit 1
}

echo "✅ Connection successful!"
echo ""

# Create database
echo "Creating database and tables..."
mysql -u root -p'ARUNA2005' < config/db.sql 2>&1 | grep -v "Warning"

if [ ${PIPESTATUS[0]} -eq 0 ]; then
    echo "✅ Database created successfully!"
    echo ""
    
    # Restart backend
    echo "Restarting backend server..."
    lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
    sleep 1
    
    node server.js > /tmp/backend.log 2>&1 &
    sleep 3
    
    # Test API
    echo "Testing API..."
    sleep 1
    curl -s http://localhost:5001/api/drivers/available > /dev/null && {
        echo "✅ Backend is working!"
        echo ""
        echo "🎉🎉🎉 SETUP COMPLETE! 🎉🎉🎉"
        echo ""
        echo "You can now:"
        echo "  - Sign up at http://localhost:3000"
        echo "  - Login and start using the ride sharing app!"
    } || {
        echo "⚠️  Backend started but API test failed. Check logs:"
        echo "  tail -f /tmp/backend.log"
    }
else
    echo "❌ Database creation failed"
    exit 1
fi

