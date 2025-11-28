#!/bin/bash

echo "🚀 Starting Ride Sharing Application..."
echo ""

cd "$(dirname "$0")"

# Check if .env has password set
DB_PASSWORD=$(grep "^DB_PASSWORD=" backend/.env | cut -d'=' -f2)

if [ -z "$DB_PASSWORD" ]; then
    echo "⚠️  WARNING: DB_PASSWORD is empty in backend/.env"
    echo ""
    echo "MySQL requires a password. Please:"
    echo "1. Edit backend/.env and add your MySQL password:"
    echo "   DB_PASSWORD=your_password"
    echo ""
    echo "2. Create the database:"
    echo "   mysql -u root -p < backend/config/db.sql"
    echo ""
    read -p "Press Enter to continue anyway, or Ctrl+C to exit and fix the password first..."
fi

# Kill existing processes
echo "Clearing ports..."
lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
sleep 1

# Start backend
echo "Starting backend server on port 5001..."
cd backend
node server.js > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
sleep 2

# Check if backend started
if ps -p $BACKEND_PID > /dev/null; then
    echo "✅ Backend started (PID: $BACKEND_PID)"
else
    echo "❌ Backend failed to start. Check /tmp/backend.log"
    tail -20 /tmp/backend.log
    exit 1
fi

# Check frontend
echo "Checking frontend..."
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is already running on port 3000"
else
    echo "Starting frontend server on port 3000..."
    cd ../frontend
    npm start > /tmp/frontend.log 2>&1 &
    echo "✅ Frontend starting..."
    echo "   (It may take a moment to compile)"
fi

echo ""
echo "========================================="
echo "✅ Application is starting!"
echo "========================================="
echo ""
echo "Backend:  http://localhost:5001"
echo "Frontend: http://localhost:3000"
echo ""
echo "The frontend should open automatically in your browser."
echo ""
echo "To view logs:"
echo "  Backend:  tail -f /tmp/backend.log"
echo "  Frontend: tail -f /tmp/frontend.log"
echo ""
echo "To stop:"
echo "  lsof -ti:5001,3000 | xargs kill -9"
echo ""

