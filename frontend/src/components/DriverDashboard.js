import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import io from 'socket.io-client';
import './DriverDashboard.css';

const socket = io('http://localhost:5001');

const DriverDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isAvailable, setIsAvailable] = useState(user?.is_available || false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCurrentLocation();
    fetchRides();
    
    // Update location every 10 seconds
    const locationInterval = setInterval(() => {
      if (isAvailable && currentLocation) {
        updateLocation();
      }
    }, 10000);

    return () => clearInterval(locationInterval);
  }, [isAvailable, currentLocation]);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(location);
          updateLocation(location);
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const updateLocation = async (location = currentLocation) => {
    if (!location) return;

    try {
      await axios.put('http://localhost:5001/api/drivers/location', {
        latitude: location.lat,
        longitude: location.lng
      });

      // Emit location update for active rides
      rides.forEach((ride) => {
        if (ride.status === 'in_progress') {
          socket.emit('update-location', {
            rideId: ride.id,
            latitude: location.lat,
            longitude: location.lng
          });
        }
      });
    } catch (error) {
      console.error('Error updating location:', error);
    }
  };

  const fetchRides = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/rides');
      setRides(response.data);
    } catch (error) {
      console.error('Error fetching rides:', error);
    }
  };

  const handleAvailabilityToggle = async () => {
    setLoading(true);
    try {
      await axios.put('http://localhost:5001/api/drivers/availability', {
        is_available: !isAvailable
      });
      setIsAvailable(!isAvailable);
    } catch (error) {
      console.error('Error updating availability:', error);
    }
    setLoading(false);
  };

  const handleRideStatus = async (rideId, status) => {
    try {
      await axios.put(`http://localhost:5001/api/rides/${rideId}/status`, {
        status
      });
      await fetchRides();
    } catch (error) {
      console.error('Error updating ride status:', error);
    }
  };

  return (
    <div className="driver-dashboard-container">
      <nav className="navbar">
        <h1>Driver Dashboard</h1>
        <div className="nav-right">
          <span>Welcome, {user?.name}</span>
          <button onClick={logout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </nav>

      <div className="container">
        <div className="driver-controls">
          <div className="card">
            <h2>Driver Status</h2>
            <div className="status-control">
              <p>Availability: <strong>{isAvailable ? 'Online' : 'Offline'}</strong></p>
              <button
                onClick={handleAvailabilityToggle}
                className={`btn ${isAvailable ? 'btn-danger' : 'btn-success'}`}
                disabled={loading}
              >
                {isAvailable ? 'Go Offline' : 'Go Online'}
              </button>
            </div>
            {currentLocation && (
              <p className="location-info">
                Location: {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
              </p>
            )}
          </div>
        </div>

        <div className="rides-section">
          <div className="card">
            <h2>Your Rides</h2>
            {rides.length === 0 ? (
              <p>No rides assigned yet.</p>
            ) : (
              <div className="rides-list">
                {rides.map((ride) => (
                  <div key={ride.id} className="ride-item">
                    <div className="ride-info">
                      <p><strong>Passenger:</strong> {ride.user_name}</p>
                      <p><strong>Phone:</strong> {ride.user_phone || 'N/A'}</p>
                      <p><strong>From:</strong> {ride.pickup_address || 'N/A'}</p>
                      <p><strong>To:</strong> {ride.dropoff_address || 'N/A'}</p>
                      <p><strong>Status:</strong> <span className={`status ${ride.status}`}>{ride.status}</span></p>
                      <p><strong>Price:</strong> ${ride.price}</p>
                    </div>
                    <div className="ride-actions">
                      {ride.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleRideStatus(ride.id, 'accepted')}
                            className="btn btn-success"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleRideStatus(ride.id, 'cancelled')}
                            className="btn btn-danger"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {ride.status === 'accepted' && (
                        <button
                          onClick={() => {
                            handleRideStatus(ride.id, 'in_progress');
                            navigate(`/ride/${ride.id}`);
                          }}
                          className="btn btn-primary"
                        >
                          Start Ride
                        </button>
                      )}
                      {ride.status === 'in_progress' && (
                        <button
                          onClick={() => navigate(`/ride/${ride.id}`)}
                          className="btn btn-primary"
                        >
                          Track Ride
                        </button>
                      )}
                      {ride.status === 'in_progress' && (
                        <button
                          onClick={() => handleRideStatus(ride.id, 'completed')}
                          className="btn btn-success"
                        >
                          Complete Ride
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;

