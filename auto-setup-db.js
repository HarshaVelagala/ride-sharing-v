const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function testConnection(password) {
  return new Promise((resolve) => {
    const cmd = password 
      ? `mysql -u root -p"${password}" -e "SELECT 1;" 2>&1`
      : `mysql -u root -e "SELECT 1;" 2>&1`;
    
    try {
      const result = execSync(cmd, { encoding: 'utf8', stdio: 'pipe' });
      resolve({ success: true, error: null });
    } catch (error) {
      const errorMsg = error.stderr || error.stdout || error.message;
      resolve({ success: false, error: errorMsg });
    }
  });
}

async function setupDatabase() {
  console.log('=========================================');
  console.log('  MySQL Database Auto-Setup');
  console.log('=========================================\n');

  // Try common passwords first
  const commonPasswords = ['', 'root', 'password', 'admin'];
  let workingPassword = null;

  console.log('Testing common MySQL passwords...');
  for (const pwd of commonPasswords) {
    process.stdout.write(`Trying ${pwd || '(no password)'}... `);
    const result = await testConnection(pwd);
    if (result.success) {
      console.log('✅ Success!');
      workingPassword = pwd;
      break;
    } else {
      console.log('❌ Failed');
    }
  }

  if (!workingPassword) {
    console.log('\nNone of the common passwords worked.');
    console.log('Please enter your MySQL root password:');
    const password = await question('Password: ');
    
    const result = await testConnection(password);
    if (!result.success) {
      console.log('\n❌ Connection failed. Please check your MySQL password.');
      rl.close();
      process.exit(1);
    }
    workingPassword = password;
  }

  console.log('\n✅ MySQL connection successful!');
  console.log('Updating backend/.env file...');

  // Update .env file
  const envPath = path.join(__dirname, 'backend', '.env');
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Escape special characters for sed-like replacement
  const escapedPassword = workingPassword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  envContent = envContent.replace(/^DB_PASSWORD=.*/m, `DB_PASSWORD=${workingPassword}`);
  
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Updated .env file');

  // Create database
  console.log('\nCreating database and tables...');
  const dbSqlPath = path.join(__dirname, 'backend', 'config', 'db.sql');
  
  try {
    if (workingPassword) {
      execSync(`mysql -u root -p"${workingPassword}" < "${dbSqlPath}"`, { stdio: 'inherit' });
    } else {
      execSync(`mysql -u root < "${dbSqlPath}"`, { stdio: 'inherit' });
    }
    console.log('✅ Database created successfully!');
  } catch (error) {
    console.log('❌ Database creation failed:', error.message);
    rl.close();
    process.exit(1);
  }

  // Restart backend
  console.log('\nRestarting backend server...');
  try {
    execSync('lsof -ti:5001 | xargs kill -9', { stdio: 'ignore' });
    setTimeout(() => {
      const backendPath = path.join(__dirname, 'backend');
      spawn('node', ['server.js'], {
        cwd: backendPath,
        stdio: 'ignore',
        detached: true
      }).unref();
      console.log('✅ Backend restarted!');
      console.log('\n🎉 Setup complete! You can now try signing up at http://localhost:3000');
      rl.close();
    }, 1000);
  } catch (error) {
    console.log('⚠️  Could not restart backend automatically. Please restart manually:');
    console.log('   cd backend && npm start');
    rl.close();
  }
}

setupDatabase().catch(console.error);

