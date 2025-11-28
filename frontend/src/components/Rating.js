import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Rating.css';

const Rating = () => {
  const { rideId } = useParams();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // First get ride details to get driver_id
      const rideResponse = await axios.get(`http://localhost:5001/api/rides/${rideId}`);
      const ride = rideResponse.data;

      if (!ride.driver_id) {
        setError('Driver information not found');
        setLoading(false);
        return;
      }

      await axios.post('http://localhost:5001/api/ratings', {
        ride_id: rideId,
        driver_id: ride.driver_id,
        rating,
        comment
      });

      navigate('/dashboard');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit rating');
    }

    setLoading(false);
  };

  return (
    <div className="rating-container">
      <div className="rating-card">
        <h2>Rate Your Driver</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Rating</label>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star ${star <= rating ? 'active' : ''}`}
                  onClick={() => setRating(star)}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Comment (Optional)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows="4"
              placeholder="Share your experience..."
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="btn btn-primary" disabled={loading || rating === 0}>
            {loading ? 'Submitting...' : 'Submit Rating'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Rating;

