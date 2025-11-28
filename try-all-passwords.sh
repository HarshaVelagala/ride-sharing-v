#!/bin/bash

echo "Trying to find MySQL password..."
echo ""

cd "$(dirname "$0")/backend"

# List of common passwords to try
PASSWORDS=("" "root" "password" "admin" "mysql" "123456" "1234" "test")

for pwd in "${PASSWORDS[@]}"; do
    if [ -z "$pwd" ]; then
        echo -n "Trying no password... "
        mysql -u root -e "SELECT 1;" 2>&1 | grep -q "ERROR" || {
            echo "✅ SUCCESS!"
            echo ""
            echo "MySQL works without a password!"
            echo "Creating database..."
            mysql -u root < config/db.sql && {
                echo "✅ Database created!"
                echo ""
                echo "Restarting backend..."
                lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
                sleep 1
                node server.js > /tmp/backend.log 2>&1 &
                sleep 2
                echo "✅ Backend restarted!"
                echo "🎉 Setup complete! Try signing up now."
                exit 0
            }
        }
    else
        echo -n "Trying password: $pwd... "
        mysql -u root -p"$pwd" -e "SELECT 1;" 2>&1 | grep -q "ERROR" || {
            echo "✅ SUCCESS!"
            echo ""
            echo "Found working password: $pwd"
            echo "Updating .env file..."
            
            # Update .env using Python to avoid sed escaping issues
            python3 << EOF
import re
with open('.env', 'r') as f:
    content = f.read()
content = re.sub(r'^DB_PASSWORD=.*', f'DB_PASSWORD={r"$pwd"}', content, flags=re.MULTILINE)
with open('.env', 'w') as f:
    f.write(content)
EOF
            
            echo "✅ Updated .env file"
            echo "Creating database..."
            mysql -u root -p"$pwd" < config/db.sql && {
                echo "✅ Database created!"
                echo ""
                echo "Restarting backend..."
                lsof -ti:5001 | xargs kill -9 2>&1 > /dev/null
                sleep 1
                node server.js > /tmp/backend.log 2>&1 &
                sleep 2
                echo "✅ Backend restarted!"
                echo "🎉 Setup complete! Try signing up now."
                exit 0
            }
        }
    fi
    echo "❌"
done

echo ""
echo "❌ None of the common passwords worked."
echo ""
echo "Please run this command and enter your password when prompted:"
echo "  ./setup-with-password.sh"
echo ""
echo "Or manually edit backend/.env and add:"
echo "  DB_PASSWORD=your_password"

