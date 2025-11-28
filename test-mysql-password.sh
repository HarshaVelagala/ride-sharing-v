#!/bin/bash

echo "Testing MySQL password: harsha"
echo ""

# Try interactive method
echo "Attempting interactive connection..."
echo "If this works, you'll see 'mysql>' prompt"
echo "Type 'exit' to quit"
echo ""

mysql -u root -p << EOF
harsha
SELECT 1;
exit
EOF

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Password 'harsha' works!"
    echo "Setting up database..."
    cd "$(dirname "$0")/backend"
    
    # Update .env
    python3 << 'PYEOF'
import re
with open('.env', 'r') as f:
    content = f.read()
content = re.sub(r'^DB_PASSWORD=.*', 'DB_PASSWORD=harsha', content, flags=re.MULTILINE)
with open('.env', 'w') as f:
    f.write(content)
print("✅ Updated .env file")
PYEOF
    
    # Create database using interactive method
    mysql -u root -p << 'SQL'
harsha
source backend/config/db.sql
SQL
    
    if [ $? -eq 0 ]; then
        echo "✅ Database created!"
        echo "Restarting backend..."
        lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
        sleep 1
        cd backend
        node server.js > /tmp/backend.log 2>&1 &
        sleep 2
        echo "✅ Backend restarted!"
        echo "🎉 Setup complete!"
    fi
else
    echo ""
    echo "❌ Password 'harsha' doesn't work."
    echo ""
    echo "Please verify your MySQL password by running:"
    echo "  mysql -u root -p"
    echo ""
    echo "And enter the password when prompted."
fi

