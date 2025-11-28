const mysql = require('mysql2');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function testConnection(user, password, host = 'localhost') {
  return new Promise((resolve, reject) => {
    const connection = mysql.createConnection({
      host: host,
      user: user,
      password: password
    });

    connection.connect((err) => {
      if (err) {
        reject(err);
      } else {
        connection.end();
        resolve(true);
      }
    });
  });
}

async function setupDatabase() {
  console.log('=== MySQL Database Connection Test ===\n');
  
  rl.question('Enter MySQL username (default: root): ', (user) => {
    const mysqlUser = user || 'root';
    
    rl.question('Enter MySQL password (press Enter if no password): ', async (password) => {
      const mysqlPassword = password || '';
      
      console.log('\nTesting connection...');
      
      try {
        await testConnection(mysqlUser, mysqlPassword);
        console.log('✅ Connection successful!\n');
        
        // Update .env file
        const fs = require('fs');
        const path = require('path');
        const envPath = path.join(__dirname, 'backend', '.env');
        
        let envContent = fs.readFileSync(envPath, 'utf8');
        envContent = envContent.replace(/^DB_USER=.*/m, `DB_USER=${mysqlUser}`);
        envContent = envContent.replace(/^DB_PASSWORD=.*/m, `DB_PASSWORD=${mysqlPassword}`);
        fs.writeFileSync(envPath, envContent);
        
        console.log('✅ Updated backend/.env file\n');
        
        // Create database
        console.log('Creating database and tables...');
        const { execSync } = require('child_process');
        const dbSqlPath = path.join(__dirname, 'backend', 'config', 'db.sql');
        
        if (mysqlPassword) {
          execSync(`mysql -u ${mysqlUser} -p${mysqlPassword} < ${dbSqlPath}`, { stdio: 'inherit' });
        } else {
          execSync(`mysql -u ${mysqlUser} < ${dbSqlPath}`, { stdio: 'inherit' });
        }
        
        console.log('\n✅ Database setup complete!');
        console.log('\nPlease restart the backend server:');
        console.log('  cd backend && npm start\n');
        
      } catch (error) {
        console.error('\n❌ Connection failed:', error.message);
        console.log('\nPlease check your MySQL credentials and try again.');
      }
      
      rl.close();
    });
  });
}

setupDatabase();

