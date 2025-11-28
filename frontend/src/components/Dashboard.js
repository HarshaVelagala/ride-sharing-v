import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import "./Dashboard.css";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // -----------------------------------
  // LOAD USER RIDES
  // -----------------------------------
  useEffect(() => {
    fetchRides();
  }, []);

  const fetchRides = async () => {
    try {
      const response = await axios.get("http://localhost:5001/api/rides", {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      setRides(response.data);
    } catch (err) {
      console.error("Error fetching rides:", err);
    }
  };

  // -----------------------------------
  // BOOK A FAKE RIDE
  // -----------------------------------
  const handleBookRide = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!pickup || !dropoff) {
      setError("Please enter pickup and dropoff locations");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5001/api/rides",
        {
          pickup_address: pickup,
          dropoff_address: dropoff,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      alert("Your ride was booked!");

      // Add the ride to the list instantly
      setRides((prev) => [response.data, ...prev]);

      // Clear inputs
      setPickup("");
      setDropoff("");

    } catch (err) {
      setError("Failed to book ride");
    }

    setLoading(false);
  };

  // -----------------------------------
  // UI
  // -----------------------------------
  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h1>Ride Sharing</h1>
        <div className="nav-right">
          <span>Welcome, {user?.name}</span>
          <button onClick={logout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </nav>

      <div className="container">
        <div className="dashboard-content">

          {/* BOOK RIDE */}
          <div className="book-ride-section">
            <div className="card">
              <h2>Book a Ride</h2>

              <form onSubmit={handleBookRide}>

                <div className="form-group">
                  <label>Pickup Location</label>
                  <input
                    type="text"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="Enter pickup location"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Dropoff Location</label>
                  <input
                    type="text"
                    value={dropoff}
                    onChange={(e) => setDropoff(e.target.value)}
                    placeholder="Enter destination"
                    required
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Booking..." : "Book Ride"}
                </button>

              </form>
            </div>
          </div>

          {/* RIDES LIST */}
          <div className="rides-section">
            <div className="card">
              <h2>Your Rides</h2>

              {rides.length === 0 ? (
                <p>No rides yet. Book your first ride!</p>
              ) : (
                <div className="rides-list">
                  {rides.map((ride) => (
                    <div key={ride._id} className="ride-item">

                      <div className="ride-info">
                        <p><strong>From:</strong> {ride.pickup_address}</p>
                        <p><strong>To:</strong> {ride.dropoff_address}</p>
                        <p><strong>Status:</strong> 
                          <span className={`status ${ride.status}`}>
                            {ride.status}
                          </span>
                        </p>
                        {ride.price && (
                          <p><strong>Price:</strong> ₹{ride.price}</p>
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
    </div>
  );
};

export default Dashboard;
