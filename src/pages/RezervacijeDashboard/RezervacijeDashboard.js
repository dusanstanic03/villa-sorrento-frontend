// src/pages/RezervacijeDashboard/RezervacijeDashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import authUtils from '../../utils/authUtils';
import './RezervacijeDashboard.css'; // Still using the same CSS file

function RezervacijeDashboard() {
  const [reservations, setReservations] = useState([]);
  const [users, setUsers] = useState([]); // To display username instead of userId
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  const API_RESERVATIONS_URL = 'http://localhost:8080/api/rezervacije';
  const API_USERS_URL = 'http://localhost:8080/api/users'; // To fetch user list for dropdown

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    
    if (!user || user.uloga !== 'admin') {
      alert('Nemate administratorska prava za pristup ovoj stranici.');
      navigate('/admin-dashboard'); 
      return;
    }
    
    setCurrentUser(user);
    fetchData(); // Fetch both reservations and users
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reservationsResponse, usersResponse] = await Promise.all([
        axios.get(API_RESERVATIONS_URL),
        axios.get(API_USERS_URL)
      ]);
      setReservations(reservationsResponse.data);
      setUsers(usersResponse.data); // Store all users to map user IDs to usernames
      setError(null);
    } catch (err) {
      setError("Failed to fetch data. Please try again later.");
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const getUserUsername = (userId) => {
    const user = users.find(u => u.idUser === userId);
    return user ? user.username : 'Nepoznat korisnik';
  };

  const handleDeleteReservation = async (id) => {
    if (window.confirm("Da li ste sigurni da želite da obrišete ovu rezervaciju?")) {
      try {
        await axios.delete(`${API_RESERVATIONS_URL}/${id}`);
        alert('Rezervacija uspešno obrisana!');
        fetchData(); // Refresh list
      } catch (err) {
        setError("Failed to delete reservation.");
        console.error("Error deleting reservation:", err.response ? err.response.data : err.message);
        alert(`Greška pri brisanju rezervacije: ${err.response?.data?.message || err.message}`);
      }
    }
  };

  if (loading) return <div className="admin-rezervacije-dashboard-container">Učitavanje rezervacija...</div>;
  if (!currentUser) return null; 

  if (error) {
    return <div className="admin-rezervacije-dashboard-container admin-rezervacije-error-message">{error}</div>;
  }

  return (
    <div className="admin-rezervacije-dashboard-container">
      <div className="admin-rezervacije-dashboard-header">
        <h1>Admin Panel: Pregled Rezervacija</h1> {/* Changed title */}
        <div className="admin-rezervacije-header-buttons">
          <Link to="/admin-dashboard" className="admin-rezervacije-back-button">
            Nazad na Dashboard
          </Link>
          {/* Removed "Dodaj Novu Rezervaciju" button */}
        </div>
      </div>

      {/* Removed the entire form section */}

      <div className="admin-rezervacije-list">
        {reservations.length > 0 ? (
          reservations.map((reservation) => (
            <div key={reservation.idRezervacija} className="admin-rezervacije-card">
              <div className="admin-rezervacije-details">
                <h3>Rezervacija ID: {reservation.idRezervacija}</h3>
                <p><strong>Korisnik:</strong> {getUserUsername(reservation.userId)} (ID: {reservation.userId})</p>
                <p><strong>Iznos:</strong> {reservation.iznos} €</p>
                <p><strong>Datum kreiranja:</strong> {reservation.datumKreiranja}</p>
                {reservation.stavkeRezervacije && reservation.stavkeRezervacije.length > 0 && (
                    <p>Stavke: {reservation.stavkeRezervacije.length}</p>
                )}
                <div className="admin-rezervacije-actions">
                  {/* Removed "Izmeni" button */}
                  <button onClick={() => handleDeleteReservation(reservation.idRezervacija)} className="admin-rezervacije-delete-button">
                    Obriši
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>Trenutno nema rezervacija u sistemu.</p>
        )}
      </div>
    </div>
  );
}

export default RezervacijeDashboard;