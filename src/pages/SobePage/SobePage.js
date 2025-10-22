import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './SobePage.css';
import authUtils from '../../utils/authUtils';
import authService from '../../services/authService';

function SobePage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reservationCart, setReservationCart] = useState([]);
  const [selectedDates, setSelectedDates] = useState({});
  const [currentUser, setCurrentUser] = useState(null);
  const [roomAvailability, setRoomAvailability] = useState({});
  const navigate = useNavigate();

  const API_SOBE_URL = 'http://localhost:8080/api/sobe';
  const API_REZERVACIJE_URL = 'http://localhost:8080/api/rezervacije';

  const getLocalDateString = (date) => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    } else {
      alert("Morate biti ulogovani da biste pravili rezervacije.");
      navigate('/');
      return;
    }

    const fetchRooms = async () => {
      try {
        const response = await axios.get(API_SOBE_URL);
        setRooms(response.data);
      } catch (err) {
        setError("Failed to fetch rooms. Please try again later.");
        console.error("Error fetching rooms:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, [navigate]);

  const handleDateChange = (roomId, type, date) => {
    setSelectedDates(prev => ({
      ...prev,
      [roomId]: {
        ...prev[roomId],
        [type]: date
      }
    }));
    
    // Reset availability check when dates change
    setRoomAvailability(prev => ({
      ...prev,
      [roomId]: undefined
    }));
  };

  const checkRoomAvailability = async (roomId, startDate, endDate) => {
    try {
      const formattedStartDate = startDate.toISOString().split('T')[0];
      const formattedEndDate = endDate.toISOString().split('T')[0];
      
      const response = await axios.get(`${API_SOBE_URL}/pretrazi-dostupne`, {
        params: {
          datumOd: formattedStartDate,
          datumDo: formattedEndDate
        }
      });
      
      const availableRooms = response.data;
      const isAvailable = availableRooms.some(room => room.idSoba === roomId);
      
      setRoomAvailability(prev => ({
        ...prev,
        [roomId]: isAvailable
      }));
      
      return isAvailable;
    } catch (err) {
      console.error("Error checking room availability:", err);
      return false;
    }
  };

  const checkDateOverlap = (start1, end1, start2, end2) => {
    // Convert to Date objects if they're strings
    const s1 = new Date(start1);
    const e1 = new Date(end1);
    const s2 = new Date(start2);
    const e2 = new Date(end2);
    
    // Check if dates overlap
    return s1 < e2 && s2 < e1;
  };

  const addToReservation = async (room) => {
    const dates = selectedDates[room.idSoba];
    if (!dates || !dates.startDate || !dates.endDate) {
      alert("Molimo odaberite oba datuma.");
      return;
    }
    if (dates.startDate >= dates.endDate) {
      alert("Datum odjavljivanja mora biti nakon datuma prijavljivanja.");
      return;
    }

    const numberOfNights = (dates.endDate.getTime() - dates.startDate.getTime()) / (1000 * 60 * 60 * 24);
    if (numberOfNights <= 0) {
      alert("Broj nocenja mora biti bar 1");
      return;
    }

    const newStartDate = getLocalDateString(dates.startDate);
    const newEndDate = getLocalDateString(dates.endDate);

    // Check if the same room with overlapping dates is already in the cart
    const duplicateInCart = reservationCart.some(item => 
      item.sobaId === room.idSoba && 
      checkDateOverlap(item.datumOd, item.datumDo, newStartDate, newEndDate)
    );

    if (duplicateInCart) {
      alert(`Soba "${room.opis}" je već dodata u vašu korpu za period koji se preklapa sa izabranim datumima. Molimo proverite vašu rezervaciju.`);
      return;
    }

    // Check availability in database before adding
    const isAvailable = await checkRoomAvailability(room.idSoba, dates.startDate, dates.endDate);
    
    if (!isAvailable) {
      alert(`Soba "${room.opis}" je zauzeta u periodu od ${dates.startDate.toLocaleDateString('sr-RS')} do ${dates.endDate.toLocaleDateString('sr-RS')}. Molimo izaberite drugi period.`);
      return;
    }
    
    const itemPrice = numberOfNights * room.cena;

    const newItem = {
      sobaId: room.idSoba,
      opisSobe: room.opis,
      datumOd: newStartDate,
      datumDo: newEndDate,
      iznos: itemPrice,
    };

    setReservationCart(prev => [...prev, newItem]);
    alert(`${room.opis} dodata u vasu rezervaciju!`);
  };

  const removeFromReservation = (index) => {
    setReservationCart(prev => prev.filter((_, i) => i !== index));
  };

  const calculateTotalAmount = () => {
    return reservationCart.reduce((total, item) => total + item.iznos, 0).toFixed(2);
  };

  const handleLogout = () => {
    authService.logout();
    alert("Uspešno ste se odjavili!");
    navigate('/');
  };

  const handleCreateReservationAndPayment = async (nacinPlacanja) => {
    if (!currentUser) {
      alert("Morate biti ulogovani da biste završili rezervaciju.");
      navigate('/');
      return;
    }
    if (reservationCart.length === 0) {
      alert("Vasa rezervacija je prazna. Molimo dodajte sobe prvo.");
      return;
    }

    try {
      const reservationCreationPayload = reservationCart.map(item => ({
        sobaId: item.sobaId,
        datumOd: item.datumOd,
        datumDo: item.datumDo,
      }));
      
      const reservationResponse = await axios.post(`${API_REZERVACIJE_URL}/${currentUser.idUser}`, reservationCreationPayload);
      const createdReservation = reservationResponse.data;

      alert(`Rezervacija ${createdReservation.idRezervacija} uspesno kreirana! Ukupno: ${createdReservation.iznos.toFixed(2)}€`);

      const paymentDetails = {
        nacinPlacanja: nacinPlacanja,
        iznos: createdReservation.iznos,
        status: nacinPlacanja === 'CASH' ? 'PENDING' : 'COMPLETED',
        datumPlacanja: new Date().toISOString().split('T')[0]
      };

      await axios.post(`${API_REZERVACIJE_URL}/${createdReservation.idRezervacija}/placanja`, paymentDetails);
      
      alert(`Placanje preko ${nacinPlacanja} uspešno!`);
      
      setReservationCart([]);
      setSelectedDates({});
      navigate('/moje-rezervacije');
      
    } catch (err) {
      setError("Neuspeh prilikom kreiranje rezervacije ili procesa placanja.");
      console.error("Reservation/Payment Error:", err.response ? err.response.data : err.message);
      const errorMessage = err.response?.data?.message || err.message;
      alert(`Greška: ${errorMessage}`);
    }
  };

  if (loading) return <div className="sobe-page-container">Loading rooms...</div>;
  if (!currentUser) return null;

  if (error) {
    return <div className="sobe-page-container error-message">{error}</div>;
  }

  return (
    <div className="sobe-page-container">
      <div className="sobe-page-header">
        <h1>Sobe</h1>
        <div className="header-buttons">
          <Link to="/moje-rezervacije" className="moje-rezervacije-link">
            Moje Rezervacije
          </Link>
          <button onClick={handleLogout} className="logout-button">
            Odjava
          </button>
        </div>
      </div>

      <div className="room-list">
        {rooms.length > 0 ? (
          rooms.map((room) => {
            const dates = selectedDates[room.idSoba];
            const availability = roomAvailability[room.idSoba];
            const showAvailabilityStatus = dates?.startDate && dates?.endDate && availability !== undefined;
            
            return (
              <div key={room.idSoba} className="room-card">
                <img 
                  src={`http://localhost:8080/${room.slikaUrl}`} 
                  alt={`${room.opis}`} 
                  className="room-image" 
                />
                <div className="room-details">
                  <h3>{room.opis}</h3>
                  <p><strong>Tip sobe:</strong> {room.tipSobe}</p>
                  <p><strong>Cena:</strong> {room.cena}€ {room.jedinicaMere}</p>
                  <p className={room.dostupna ? 'available' : 'unavailable'}>
                    <strong>Status:</strong> {room.dostupna ? 'Dostupna' : 'Nedostupna'}
                  </p>
                  
                  {showAvailabilityStatus && (
                    <p className={availability ? 'date-available' : 'date-unavailable'}>
                      <strong>
                        {availability 
                          ? '✓ Dostupna za izabrani period' 
                          : '✗ Zauzeta za izabrani period'}
                      </strong>
                    </p>
                  )}
                  
                  <div>
                    <strong>Check-in:</strong>
                    <DatePicker
                      selected={selectedDates[room.idSoba]?.startDate}
                      onChange={(date) => handleDateChange(room.idSoba, 'startDate', date)}
                      selectsStart
                      startDate={selectedDates[room.idSoba]?.startDate}
                      endDate={selectedDates[room.idSoba]?.endDate}
                      minDate={new Date()}
                      dateFormat="dd/MM/yyyy"
                      placeholderText="Izaberite datum dolaska"
                      className="date-picker-input"
                    />
                  </div>
                  <div style={{ marginTop: '10px' }}>
                    <strong>Check-out:</strong>
                    <DatePicker
                      selected={selectedDates[room.idSoba]?.endDate}
                      onChange={(date) => handleDateChange(room.idSoba, 'endDate', date)}
                      selectsEnd
                      startDate={selectedDates[room.idSoba]?.startDate}
                      endDate={selectedDates[room.idSoba]?.endDate}
                      minDate={selectedDates[room.idSoba]?.startDate || new Date()}
                      dateFormat="dd/MM/yyyy"
                      placeholderText="Izaberite datum odlaska"
                      className="date-picker-input"
                    />
                  </div>
                  <button 
                    onClick={() => addToReservation(room)} 
                    className="rezervisi-button"
                    disabled={!selectedDates[room.idSoba]?.startDate || !selectedDates[room.idSoba]?.endDate || !room.dostupna}
                  >
                    Dodaj u rezervaciju
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <p>No rooms found at the moment.</p>
        )}
      </div>

      <div className="reservation-cart-container">
        <h2>Vasa rezervacija</h2>
        {reservationCart.length === 0 ? (
          <p>Jos nema dodatih soba.</p>
        ) : (
          <>
            <ul>
              {reservationCart.map((item, index) => (
                <li key={index}>
                  {item.opisSobe} ({item.datumOd} to {item.datumDo}) - {item.iznos.toFixed(2)}€
                  <button onClick={() => removeFromReservation(index)} className="remove-from-cart-button">
                    Ukloni
                  </button>
                </li>
              ))}
            </ul>
            <h3>Ukupan iznos: {calculateTotalAmount()}€</h3>

            <div className="payment-options">
              <h4>Nastavite sa placanjem</h4>
              <button 
                onClick={() => handleCreateReservationAndPayment('CARD')} 
                className="payment-button card-button"
              >
                Kartica
              </button>
              <button 
                onClick={() => handleCreateReservationAndPayment('CRYPTO')} 
                className="payment-button crypto-button"
              >
                Crypto
              </button>
              <button 
                onClick={() => handleCreateReservationAndPayment('CASH')} 
                className="payment-button cash-button"
              >
                Kes (check-in)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SobePage;