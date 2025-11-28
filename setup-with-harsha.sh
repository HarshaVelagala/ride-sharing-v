#!/bin/bash

cd "$(dirname "$0")/backend"

echo "Setting up with password: harsha"
echo ""

# Update .env file
python3 << 'EOF'
import re
with open('.env', 'r') as f:
    content = f.read()
content = re.sub(r'^DB_PASSWORD=.*', 'DB_PASSWORD=harsha', content, flags=re.MULTILINE)
with open('.env', 'w') as f:
    f.write(content)
print("✅ Updated .env file with password: harsha")
EOF

echo ""
echo "Now creating database..."
echo "You will be prompted for the MySQL password."
echo "Enter: harsha"
echo ""

# Use interactive method
mysql -u root -p << 'SQL'
harsha
source config/db.sql
SQL

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Database created successfully!"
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
    echo ""
    echo "❌ Database creation failed."
    echo "The password 'harsha' might be incorrect."
    echo ""
    echo "Please verify by running: mysql -u root -p"
fi

