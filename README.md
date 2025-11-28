# Ride Sharing Web Application

A full-stack ride sharing application built with React.js frontend and Node.js/Express backend with MySQL database.

## Features

- **User Authentication**: Login and Signup for both passengers and drivers
- **Live Cab Tracking**: Real-time location tracking using WebSocket (Socket.io)
- **Pricing System**: Dynamic pricing based on distance, duration, and surge multiplier
- **Driver Rating**: Users can rate drivers after completing a ride
- **Driver Dashboard**: Separate dashboard for drivers to manage rides and availability
- **Ride Management**: Complete ride lifecycle from booking to completion

## Tech Stack

### Frontend
- React.js 18
- React Router DOM
- Axios for API calls
- Socket.io Client for real-time updates
- Google Maps API (for map display)

### Backend
- Node.js
- Express.js
- MySQL2
- Socket.io for WebSocket connections
- JWT for authentication
- Bcrypt for password hashing

## Project Structure

```
Ride Sharing V/
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── db.sql
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── rides.js
│   │   ├── drivers.js
│   │   └── ratings.js
│   ├── utils/
│   │   └── pricing.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ride_sharing
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
```

4. Create the database and tables:
   - Open MySQL and run the SQL script:
   ```bash
   mysql -u root -p < config/db.sql
   ```
   Or manually execute the SQL commands in `config/db.sql`

5. Start the backend server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. **Important**: Update Google Maps API Key
   - Get a Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/)
   - Replace `YOUR_GOOGLE_MAPS_API_KEY` in `src/components/RideTracking.js` with your actual API key

4. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user or driver
- `POST /api/auth/login` - Login user or driver

### Rides
- `POST /api/rides` - Create a new ride request
- `GET /api/rides` - Get user's rides
- `GET /api/rides/:id` - Get single ride details
- `PUT /api/rides/:id/status` - Update ride status

### Drivers
- `PUT /api/drivers/location` - Update driver location
- `PUT /api/drivers/availability` - Update driver availability
- `GET /api/drivers/available` - Get all available drivers

### Ratings
- `POST /api/ratings` - Create a rating for a driver
- `GET /api/ratings/driver/:driverId` - Get all ratings for a driver

## Usage

### For Passengers:
1. Sign up or login as a user
2. Enter pickup and dropoff locations
3. Book a ride
4. Track your ride in real-time
5. Rate the driver after completion

### For Drivers:
1. Sign up or login as a driver (provide license and vehicle details)
2. Go online to start receiving ride requests
3. Accept or decline ride requests
4. Start ride and update location in real-time
5. Complete the ride

## Database Schema

- **users**: Stores passenger information
- **drivers**: Stores driver information and current location
- **rides**: Stores ride requests and details
- **ratings**: Stores driver ratings and comments
- **pricing**: Stores pricing configuration

## Features in Detail

### Live Tracking
- Uses Socket.io for real-time communication
- Drivers update their location every 10 seconds
- Passengers see driver location updates in real-time on the map

### Pricing
- Base fare: $2.50
- Per kilometer: $1.50
- Per minute: $0.25
- Surge multiplier: Configurable (default 1.00)
- Price calculated using Haversine formula for distance

### Authentication
- JWT token-based authentication
- Passwords hashed using bcrypt
- Separate roles for users and drivers

## Notes

- For production use, implement proper address geocoding using Google Maps Geocoding API
- Add proper error handling and validation
- Implement payment integration
- Add email notifications
- Implement push notifications for mobile apps
- Add admin dashboard for managing the platform

## License

MIT

