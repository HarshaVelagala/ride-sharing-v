import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import io from 'socket.io-client';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './RideTracking.css';

const socket = io('http://localhost:5001');

const RideTracking = () => {
  const { rideId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ride, setRide] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef(null);

  useEffect(() => {
    fetchRideDetails();

    // Join ride room for live updates
    socket.emit('join-ride', rideId);

    // Listen for location updates
    socket.on('location-update', (data) => {
      setDriverLocation({
        lat: data.latitude,
        lng: data.longitude
      });
    });

    return () => {
      socket.off('location-update');
      socket.emit('leave-ride', rideId);
    };
  }, [rideId]);

  const fetchRideDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:5001/api/rides/${rideId}`);
      setRide(response.data);
      
      if (response.data.driver_id && response.data.current_latitude) {
        setDriverLocation({
          lat: parseFloat(response.data.current_latitude),
          lng: parseFloat(response.data.current_longitude)
        });
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching ride:', error);
      setLoading(false);
    }
  };

  const handleCompleteRide = async () => {
    try {
      await axios.put(`http://localhost:5001/api/rides/${rideId}/status`, {
        status: 'completed'
      });
      navigate('/dashboard');
    } catch (error) {
      console.error('Error completing ride:', error);
    }
  };

  const handleCancelRide = async () => {
    try {
      await axios.put(`http://localhost:5001/api/rides/${rideId}/status`, {
        status: 'cancelled'
      });
      navigate('/dashboard');
    } catch (error) {
      console.error('Error cancelling ride:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading ride details...</div>;
  }

  if (!ride) {
    return <div className="error">Ride not found</div>;
  }

  const mapCenter = driverLocation || {
    lat: parseFloat(ride.pickup_latitude),
    lng: parseFloat(ride.pickup_longitude)
  };

  return (
    <div className="ride-tracking-container">
      <div className="tracking-header">
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
          Back to Dashboard
        </button>
        <h2>Ride Tracking</h2>
      </div>

      <div className="tracking-content">
        <div className="map-container">
          <LoadScript googleMapsApiKey="YOUR_GOOGLE_MAPS_API_KEY">
            <GoogleMap
              mapContainerStyle={{ width: '100%', height: '100%' }}
              center={mapCenter}
              zoom={13}
              onLoad={(map) => (mapRef.current = map)}
            >
              {ride.pickup_latitude && (
                <Marker
                  position={{
                    lat: parseFloat(ride.pickup_latitude),
                    lng: parseFloat(ride.pickup_longitude)
                  }}
                  label="P"
                  icon={{
                    url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
                  }}
                />
              )}
              {ride.dropoff_latitude && (
                <Marker
                  position={{
                    lat: parseFloat(ride.dropoff_latitude),
                    lng: parseFloat(ride.dropoff_longitude)
                  }}
                  label="D"
                  icon={{
                    url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
                  }}
                />
              )}
              {driverLocation && (
                <Marker
                  position={driverLocation}
                  label="Driver"
                  icon={{
                    url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
                  }}
                />
              )}
            </GoogleMap>
          </LoadScript>
        </div>

        <div className="ride-details-panel">
          <div className="card">
            <h3>Ride Details</h3>
            <div className="detail-item">
              <strong>Status:</strong>
              <span className={`status ${ride.status}`}>{ride.status}</span>
            </div>
            <div className="detail-item">
              <strong>Pickup:</strong>
              <span>{ride.pickup_address || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <strong>Dropoff:</strong>
              <span>{ride.dropoff_address || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <strong>Distance:</strong>
              <span>{ride.distance} km</span>
            </div>
            <div className="detail-item">
              <strong>Duration:</strong>
              <span>{ride.duration} minutes</span>
            </div>
            <div className="detail-item">
              <strong>Price:</strong>
              <span className="price">${ride.price}</span>
            </div>
            {ride.driver_name && (
              <>
                <div className="detail-item">
                  <strong>Driver:</strong>
                  <span>{ride.driver_name}</span>
                </div>
                <div className="detail-item">
                  <strong>Vehicle:</strong>
                  <span>{ride.vehicle_model} - {ride.vehicle_number}</span>
                </div>
              </>
            )}

            {ride.status === 'in_progress' && user.role === 'user' && (
              <button onClick={handleCompleteRide} className="btn btn-success" style={{ marginTop: '20px', width: '100%' }}>
                Complete Ride
              </button>
            )}

            {ride.status === 'pending' && (
              <button onClick={handleCancelRide} className="btn btn-danger" style={{ marginTop: '20px', width: '100%' }}>
                Cancel Ride
              </button>
            )}

            {ride.status === 'completed' && user.role === 'user' && (
              <button
                onClick={() => navigate(`/rate/${rideId}`)}
                className="btn btn-primary"
                style={{ marginTop: '20px', width: '100%' }}
              >
                Rate Driver
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RideTracking;

