// src/pages/SobePage2/SobePage2.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './SobePage2.css'; // Create this CSS file for styling

function SobePage2() {
  const [sobe, setSobe] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSobe = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/sobe'); // Adjust port if necessary
        setSobe(response.data);
      } catch (err) {
        setError('Failed to fetch rooms. Please try again later.');
        console.error('Error fetching rooms:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSobe();
  }, []);

  if (loading) {
    return <div className="sobe-page2-container">Loading rooms...</div>;
  }

  if (error) {
    return <div className="sobe-page2-container error-message">{error}</div>;
  }

  return (
    <div className="sobe-page2-container">
      <header className="sobe-page2-header">
        <h1>Sobe</h1>
        <Link to="/" className="back-button">Back to Home</Link>
      </header>
      <div className="room-list">
        {sobe.length > 0 ? (
          sobe.map((soba) => (
            <div key={soba.idSoba} className="room-card">
              <img 
                src={`http://localhost:8080/${soba.slikaUrl}`} 
                alt={soba.opis} 
                className="room-image" 
              />
              <div className="room-details">
                <h3>{soba.opis}</h3>
                <p><strong>Tip:</strong> {soba.tipSobe}</p>
                <p><strong>Cena:</strong> {soba.cena}€ {soba.jedinicaMere}</p>
                <p className={soba.dostupna ? 'available' : 'unavailable'}>
                  <strong>Status:</strong> {soba.dostupna ? 'Dostupna' : 'Nedostupna'}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p>No rooms found at the moment.</p>
        )}
      </div>
    </div>
  );
}

export default SobePage2;