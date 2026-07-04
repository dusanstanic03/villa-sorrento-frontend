import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import authUtils from '../../utils/authUtils';
import './SobaDashboard.css'; 

function SobaDashboard() {
  const [rooms, setRooms] = useState([]);
  const [tipoviSoba, setTipoviSoba] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  // Stanja za formu za dodavanje/izmenu sobe
  const [showForm, setShowForm] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null); // Za izmenu postojeće sobe
  const [formData, setFormData] = useState({
    opis: '',
    cena: '',
    jedinicaMere: 'po danu', // Defaultna vrednost
    dostupna: true, // Defaultna vrednost
    tipSobeId: '',
    slikaUrl: '',
  });

  const API_SOBE_URL = 'http://localhost:8080/api/sobe';
  const API_TIPOVI_SOBA_URL = 'http://localhost:8080/api/tipovi-soba';

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    
    if (!user || user.uloga !== 'admin') {
      alert('Nemate administratorska prava za pristup ovoj stranici.');
      navigate('/admin-dashboard'); 
      return;
    }
    
    setCurrentUser(user);
    fetchRooms();
    fetchTipoviSoba();
  }, [navigate]);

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

  const fetchTipoviSoba = async () => {
    try {
      const response = await axios.get(API_TIPOVI_SOBA_URL);
      setTipoviSoba(response.data);
    } catch (err) {
      setError("Failed to fetch room types. Please try again later.");
      console.error("Error fetching room types:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        tipSobeId: Number(formData.tipSobeId),
      };

      if (currentRoom) {
        await axios.put(`${API_SOBE_URL}/${currentRoom.idSoba}`, payload);
        alert('Soba uspešno ažurirana!');
      } else {
        await axios.post(API_SOBE_URL, payload);
        alert('Soba uspešno kreirana!');
      }
      setShowForm(false);
      setCurrentRoom(null);
      resetForm();
      fetchRooms(); 
    } catch (err) {
      setError("Failed to save room. Please check your input.");
      console.error("Error saving room:", err.response ? err.response.data : err.message);
      alert(`Greška pri čuvanju sobe: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleDeleteRoom = async (id) => {
    if (window.confirm("Da li ste sigurni da želite da obrišete ovu sobu?")) {
      try {
        await axios.delete(`${API_SOBE_URL}/${id}`);
        alert('Soba uspešno obrisana!');
        fetchRooms(); 
      } catch (err) {
        setError("Failed to delete room.");
        console.error("Error deleting room:", err.response ? err.response.data : err.message);
        alert(`Greška pri brisanju sobe: ${err.response?.data?.message || err.message}`);
      }
    }
  };

  const handleEditRoom = (room) => {
    setCurrentRoom(room);
    setFormData({
      opis: room.opis,
      cena: room.cena,
      jedinicaMere: room.jedinicaMere,
      dostupna: room.dostupna,
      tipSobeId: room.tipSobeId || '',
      slikaUrl: room.slikaUrl,
    });
    setShowForm(true);
  };

  const handleAddRoomClick = () => {
    setCurrentRoom(null); 
    resetForm();
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      opis: '',
      cena: '',
      jedinicaMere: 'noc',
      dostupna: true,
      tipSobeId: '',
      slikaUrl: '',
    });
  };

  if (loading) return <div className="admin-soba-dashboard-container">Učitavanje soba...</div>; 
  if (!currentUser) return null; 

  if (error) {
    return <div className="admin-soba-dashboard-container admin-soba-error-message">{error}</div>; 
  }

  return (
    <div className="admin-soba-dashboard-container"> 
      <div className="admin-soba-dashboard-header"> 
        <h1>Upravljanje sobama</h1>
        <div className="admin-soba-header-buttons"> 
          <Link to="/admin-dashboard" className="admin-soba-back-button"> 
            Nazad na Dashboard
          </Link>
          <button onClick={handleAddRoomClick} className="admin-soba-add-room-button"> 
            Dodaj Novu Sobu
          </button>
        </div>
      </div>

      {showForm && (
        <div className="admin-soba-form-container"> 
          <h2>{currentRoom ? 'Izmeni Sobu' : 'Dodaj Novu Sobu'}</h2>
          <form onSubmit={handleFormSubmit}>
            <div className="admin-soba-form-group"> 
              <label htmlFor="opis">Opis:</label>
              <input
                type="text"
                id="opis"
                name="opis"
                value={formData.opis}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="admin-soba-form-group"> 
              <label htmlFor="cena">Cena:</label>
              <input
                type="number"
                id="cena"
                name="cena"
                value={formData.cena}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
              />
            </div>
            <div className="admin-soba-form-group"> 
              <label htmlFor="jedinicaMere">Jedinica mere:</label>
              <input
                type="text"
                id="jedinicaMere"
                name="jedinicaMere"
                value={formData.jedinicaMere}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="admin-soba-form-group admin-soba-checkbox-group"> 
              <input
                type="checkbox"
                id="dostupna"
                name="dostupna"
                checked={formData.dostupna}
                onChange={handleInputChange}
              />
              <label htmlFor="dostupna">Dostupna:</label>
            </div>
            <div className="admin-soba-form-group"> 
              <label htmlFor="tipSobeId">Tip sobe:</label>
              <select
                id="tipSobeId"
                name="tipSobeId"
                value={formData.tipSobeId}
                onChange={handleInputChange}
                required
              >
                <option value="">Izaberite tip sobe</option>
                {tipoviSoba.map((tip) => (
                  <option key={tip.idTipSobe} value={tip.idTipSobe}>
                    {tip.naziv} ({tip.kapacitet})
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-soba-form-group"> 
              <label htmlFor="slikaUrl">URL Slike:</label>
              <input
                type="text"
                id="slikaUrl"
                name="slikaUrl"
                value={formData.slikaUrl}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="admin-soba-form-actions"> 
              <button type="submit" className="admin-soba-submit-button"> 
                {currentRoom ? 'Sačuvaj Izmene' : 'Kreiraj Sobu'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="admin-soba-cancel-button"> {/* PREFIKSOVANO */}
                Odustani
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <div className="admin-soba-list"> 
          {rooms.length > 0 ? (
            rooms.map((room) => (
              <div key={room.idSoba} className="admin-soba-card"> 
                <img 
                  src={`http://localhost:8080/${room.slikaUrl}`} 
                  alt={`${room.opis}`} 
                  className="admin-soba-image"  
                />
                <div className="admin-soba-details"> 
                  <h3>{room.opis}</h3>
                  <p><strong>Tip sobe:</strong> {room.tipSobeNaziv || 'Nije definisan'}</p>
                  <p><strong>Cena:</strong> {room.cena}€ {room.jedinicaMere}</p>
                  <p className={room.dostupna ? 'admin-soba-available' : 'admin-soba-unavailable'}> {/* PREFIKSOVANO */}
                    <strong>Status:</strong> {room.dostupna ? 'Dostupna' : 'Nedostupna'}
                  </p>
                  <div className="admin-soba-actions"> 
                    <button onClick={() => handleEditRoom(room)} className="admin-soba-edit-button"> {/* PREFIKSOVANO */}
                      Izmeni
                    </button>
                    <button onClick={() => handleDeleteRoom(room.idSoba)} className="admin-soba-delete-button"> {/* PREFIKSOVANO */}
                      Obriši
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p>Trenutno nema soba u sistemu.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default SobaDashboard;
