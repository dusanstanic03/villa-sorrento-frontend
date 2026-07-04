import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import authUtils from '../../utils/authUtils';
import authService from '../../services/authService';
import './MojeRezervacijePage.css';

function MojeRezervacijePage() {
  const [rezervacije, setRezervacije] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  const API_REZERVACIJE_URL = 'http://localhost:8080/api/rezervacije';
  const API_SOBE_URL = 'http://localhost:8080/api/sobe'; 

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    if (!user) {
      alert("Morate biti ulogovani da biste videli vaše rezervacije.");
      navigate('/');
      return;
    }
    setCurrentUser(user);
    fetchUserReservations(user.idUser);
  }, [navigate]);

  const fetchUserReservations = async (userId) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_REZERVACIJE_URL}/user/${userId}`);
      const fetchedRezervacije = response.data;

      // For each reservation, and for each stavka, fetch the room description
      const rezervacijeWithRoomDetails = await Promise.all(
        fetchedRezervacije.map(async (rez) => {
          if (rez.stavkeRezervacije && rez.stavkeRezervacije.length > 0) {
            const stavkeWithRoomDetails = await Promise.all(
              rez.stavkeRezervacije.map(async (stavka) => {
                try {
                  const roomResponse = await axios.get(`${API_SOBE_URL}/${stavka.sobaId}`);
                  return { ...stavka, sobaOpis: roomResponse.data.opis };
                } catch (roomError) {
                  console.error(`Error fetching room details for sobaId ${stavka.sobaId}:`, roomError);
                  return { ...stavka, sobaOpis: 'N/A' }; // Fallback if room details can't be fetched
                }
              })
            );
            return { ...rez, stavkeRezervacije: stavkeWithRoomDetails };
          }
          return rez;
        })
      );
      setRezervacije(rezervacijeWithRoomDetails);
    } catch (err) {
      setError("Greška pri učitavanju rezervacija.");
      console.error("Error fetching reservations:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    alert("Uspešno ste se odjavili!");
    navigate('/');
  };

  const handleCancelReservation = async (rezervacijaId) => {
    if (!window.confirm("Da li ste sigurni da želite da otkažete ovu rezervaciju?")) {
      return;
    }

    try {
      await axios.delete(`${API_REZERVACIJE_URL}/${rezervacijaId}`);
      alert("Rezervacija je uspešno otkazana.");
      fetchUserReservations(currentUser.idUser);
    } catch (err) {
      alert("Greška pri otkazivanju rezervacije.");
      console.error("Error canceling reservation:", err);
    }
  };

  if (loading) {
    return <div className="moje-rezervacije-container">Učitavanje rezervacija...</div>;
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="moje-rezervacije-container">
      <div className="moje-rezervacije-header">
        <h1>Moje Rezervacije</h1>
        <div className="header-buttons">
          <Link to="/sobe" className="nova-rezervacija-button">
            Nova Rezervacija
          </Link>
          <button onClick={handleLogout} className="logout-button">
            Odjava
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {rezervacije.length === 0 ? (
        <div className="no-reservations">
          <p>Nemate aktivnih rezervacija.</p>
          <Link to="/sobe" className="start-booking-link">
            Započnite rezervaciju
          </Link>
        </div>
      ) : (
        <div className="rezervacije-list">
          {rezervacije.map((rez) => (
            <div key={rez.idRezervacija} className="rezervacija-card">
              <div className="rezervacija-header-card">
                <h2>Rezervacija #{rez.idRezervacija}</h2>
                <span className="datum-kreiranja">
                  Kreirano: {new Date(rez.datumKreiranja).toLocaleDateString('sr-RS')}
                </span>
              </div>
              
              <div className="rezervacija-details">
                <h3>Sobe:</h3>
                {rez.stavkeRezervacije && rez.stavkeRezervacije.length > 0 ? (
                  <ul className="stavke-list">
                    {rez.stavkeRezervacije.map((stavka) => (
                      <li key={stavka.id} className="stavka-item">
                        <div className="stavka-info">
                          {/* Display sobaOpis instead of stavka.rb */}
                          <span className="stavka-rb">Soba: {stavka.sobaOpis || `ID: ${stavka.sobaId}`}</span>
                          <span className="stavka-dates">
                            {new Date(stavka.datumOd).toLocaleDateString('sr-RS')} - {new Date(stavka.datumDo).toLocaleDateString('sr-RS')}
                          </span>
                          <span className="stavka-iznos">{stavka.iznos.toFixed(2)}€</span>
                        </div>
                        {stavka.gosti && stavka.gosti.length > 0 && (
                          <div className="stavka-info">
                            <span>Gosti: {stavka.gosti.map((gost) => `${gost.ime} ${gost.prezime}`).join(', ')}</span>
                          </div>
                        )}
                        {stavka.usluge && stavka.usluge.length > 0 && (
                          <div className="stavka-info">
                            <span>Usluge: {stavka.usluge.map((usluga) => usluga.naziv).join(', ')}</span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Nema stavki za ovu rezervaciju.</p>
                )}
                
                <div className="ukupan-iznos">
                  <strong>Ukupno: {rez.iznos.toFixed(2)}€</strong>
                </div>

                <button 
                  onClick={() => handleCancelReservation(rez.idRezervacija)}
                  className="cancel-button"
                >
                  Otkaži Rezervaciju
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MojeRezervacijePage;
