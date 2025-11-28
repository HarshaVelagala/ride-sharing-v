#!/bin/bash

echo "========================================="
echo "  MySQL Password Verification & Setup"
echo "========================================="
echo ""

cd "$(dirname "$0")"

echo "Please verify your MySQL password by running this command:"
echo "  mysql -u root -p"
echo ""
echo "When prompted, enter: harsha"
echo ""
echo "If it works, you'll see 'mysql>' prompt."
echo "If it fails, your password might be different."
echo ""
read -p "Did the password 'harsha' work? (y/n): " confirmed

if [ "$confirmed" != "y" ] && [ "$confirmed" != "Y" ]; then
    echo ""
    echo "Please find your correct MySQL password and run:"
    echo "  ./setup-with-password.sh YOUR_CORRECT_PASSWORD"
    exit 1
fi

echo ""
echo "Setting up database with password: harsha"
echo ""

cd backend

# Update .env
python3 << 'EOF'
import re
with open('.env', 'r') as f:
    content = f.read()
content = re.sub(r'^DB_PASSWORD=.*', 'DB_PASSWORD=harsha', content, flags=re.MULTILINE)
with open('.env', 'w') as f:
    f.write(content)
print("✅ Updated .env file")
EOF

# Create database - using expect or here-doc for password
echo "Creating database..."
mysql -u root -pharsha < config/db.sql 2>&1 | grep -v "Warning"

if [ ${PIPESTATUS[0]} -eq 0 ]; then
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
    echo "🎉 Setup complete! Try signing up at http://localhost:3000"
else
    echo "❌ Database creation failed."
    echo ""
    echo "Try running this manually:"
    echo "  mysql -u root -p < backend/config/db.sql"
    echo "  (Enter 'harsha' when prompted)"
fi

