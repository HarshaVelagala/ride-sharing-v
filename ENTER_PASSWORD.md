# 🔐 Enter Your MySQL Password

I need your MySQL root password to complete the setup. Here's how to provide it:

## Option 1: Run the Setup Script

Open Terminal and run:

```bash
cd "Ride Sharing V"
./setup-with-password.sh
```

When prompted, enter your MySQL password.

## Option 2: Provide Password as Argument

If you know your password, you can provide it directly:

```bash
cd "Ride Sharing V"
./setup-with-password.sh your_password_here
```

For example:
```bash
./setup-with-password.sh root
```

## Option 3: Manual Setup (If you prefer)

1. **Edit backend/.env:**
   ```bash
   cd backend
   nano .env
   ```
   Change `DB_PASSWORD=` to `DB_PASSWORD=your_password`

2. **Create database:**
   ```bash
   mysql -u root -p < config/db.sql
   ```

3. **Restart backend:**
   ```bash
   lsof -ti:5001 | xargs kill -9
   npm start
   ```

## Don't Know Your Password?

Try these common ones:
- `root`
- `password`
- `admin`
- (empty - just press Enter)

Or test it:
```bash
mysql -u root -p
```

---

**Once you run the setup script with your password, the application will be ready to use!**

