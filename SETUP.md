# Quick Setup Guide

## Important: Database Setup Required

Before the application can work, you need to set up the MySQL database:

1. **If MySQL requires a password**, update the `.env` file in the `backend` directory:
   ```env
   DB_PASSWORD=your_mysql_password
   ```

2. **Create the database and tables**:
   ```bash
   mysql -u root -p < backend/config/db.sql
   ```
   Or manually:
   ```bash
   mysql -u root -p
   ```
   Then run:
   ```sql
   source backend/config/db.sql
   ```

## Google Maps API Key

To enable the map tracking feature:

1. Get a Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/)
2. Enable the following APIs:
   - Maps JavaScript API
   - Geocoding API (optional, for address autocomplete)
3. Replace `YOUR_GOOGLE_MAPS_API_KEY` in `frontend/src/components/RideTracking.js`

## Server Status

- **Backend**: Running on http://localhost:5000
- **Frontend**: Running on http://localhost:3000

## Access the Application

1. Open your browser and go to: http://localhost:3000
2. Sign up as a user or driver
3. Start using the ride sharing app!

## Troubleshooting

### Database Connection Error
- Make sure MySQL is running
- Check your database credentials in `backend/.env`
- Verify the database exists: `mysql -u root -p -e "SHOW DATABASES;"`

### Backend Not Starting
- Check if port 5000 is already in use
- Verify all dependencies are installed: `cd backend && npm install`

### Frontend Not Starting
- Check if port 3000 is already in use
- Verify all dependencies are installed: `cd frontend && npm install`

