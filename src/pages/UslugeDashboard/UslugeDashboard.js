import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import authUtils from '../../utils/authUtils';
import '../SobeDashboard/SobaDashboard.css';

function UslugeDashboard() {
  const [usluge, setUsluge] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [currentUsluga, setCurrentUsluga] = useState(null);
  const [formData, setFormData] = useState({
    naziv: '',
    opis: '',
    cena: '',
    aktivna: true,
  });
  const navigate = useNavigate();

  const API_USLUGE_URL = 'http://localhost:8080/api/usluge';

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    if (!user || user.uloga !== 'admin') {
      alert('Nemate administratorska prava za pristup ovoj stranici.');
      navigate('/admin-dashboard');
      return;
    }
    setCurrentUser(user);
    fetchUsluge();
  }, [navigate]);

  const fetchUsluge = async () => {
    try {
      const response = await axios.get(API_USLUGE_URL);
      setUsluge(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch services. Please try again later.');
      console.error('Error fetching services:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      cena: Number(formData.cena),
    };

    try {
      if (currentUsluga) {
        await axios.put(`${API_USLUGE_URL}/${currentUsluga.idUsluga}`, payload);
        alert('Usluga uspešno ažurirana!');
      } else {
        await axios.post(API_USLUGE_URL, payload);
        alert('Usluga uspešno kreirana!');
      }
      setShowForm(false);
      setCurrentUsluga(null);
      resetForm();
      fetchUsluge();
    } catch (err) {
      setError('Failed to save service. Please check your input.');
      console.error('Error saving service:', err.response ? err.response.data : err.message);
      alert(`Greška pri čuvanju usluge: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleEditUsluga = (usluga) => {
    setCurrentUsluga(usluga);
    setFormData({
      naziv: usluga.naziv,
      opis: usluga.opis,
      cena: usluga.cena,
      aktivna: usluga.aktivna,
    });
    setShowForm(true);
  };

  const handleDeleteUsluga = async (id) => {
    if (window.confirm('Da li ste sigurni da želite da obrišete ovu uslugu?')) {
      try {
        await axios.delete(`${API_USLUGE_URL}/${id}`);
        alert('Usluga uspešno obrisana!');
        fetchUsluge();
      } catch (err) {
        setError('Failed to delete service.');
        console.error('Error deleting service:', err.response ? err.response.data : err.message);
        alert(`Greška pri brisanju usluge: ${err.response?.data?.message || err.message}`);
      }
    }
  };

  const handleAddUslugaClick = () => {
    setCurrentUsluga(null);
    resetForm();
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ naziv: '', opis: '', cena: '', aktivna: true });
  };

  if (loading) return <div className="admin-soba-dashboard-container">Učitavanje usluga...</div>;
  if (!currentUser) return null;

  return (
    <div className="admin-soba-dashboard-container">
      <div className="admin-soba-dashboard-header">
        <h1>Upravljanje uslugama</h1>
        <div className="admin-soba-header-buttons">
          <Link to="/admin-dashboard" className="admin-soba-back-button">Nazad na Dashboard</Link>
          <button onClick={handleAddUslugaClick} className="admin-soba-add-room-button">Dodaj Novu Uslugu</button>
        </div>
      </div>

      {error && <div className="admin-soba-error-message">{error}</div>}

      {showForm && (
        <div className="admin-soba-form-container">
          <h2>{currentUsluga ? 'Izmeni Uslugu' : 'Dodaj Novu Uslugu'}</h2>
          <form onSubmit={handleFormSubmit}>
            <div className="admin-soba-form-group">
              <label htmlFor="naziv">Naziv:</label>
              <input type="text" id="naziv" name="naziv" value={formData.naziv} onChange={handleInputChange} required />
            </div>
            <div className="admin-soba-form-group">
              <label htmlFor="opis">Opis:</label>
              <input type="text" id="opis" name="opis" value={formData.opis} onChange={handleInputChange} required />
            </div>
            <div className="admin-soba-form-group">
              <label htmlFor="cena">Cena:</label>
              <input type="number" id="cena" name="cena" value={formData.cena} onChange={handleInputChange} required min="0" step="0.01" />
            </div>
            <div className="admin-soba-form-group admin-soba-checkbox-group">
              <input type="checkbox" id="aktivna" name="aktivna" checked={formData.aktivna} onChange={handleInputChange} />
              <label htmlFor="aktivna">Aktivna:</label>
            </div>
            <div className="admin-soba-form-actions">
              <button type="submit" className="admin-soba-submit-button">{currentUsluga ? 'Sačuvaj Izmene' : 'Kreiraj Uslugu'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="admin-soba-cancel-button">Odustani</button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <div className="admin-soba-list">
          {usluge.length > 0 ? (
            usluge.map((usluga) => (
              <div key={usluga.idUsluga} className="admin-soba-card">
                <div className="admin-soba-details">
                  <h3>{usluga.naziv}</h3>
                  <p><strong>Opis:</strong> {usluga.opis}</p>
                  <p><strong>Cena:</strong> {usluga.cena}€</p>
                  <p className={usluga.aktivna ? 'admin-soba-available' : 'admin-soba-unavailable'}>
                    <strong>Status:</strong> {usluga.aktivna ? 'Aktivna' : 'Neaktivna'}
                  </p>
                  <div className="admin-soba-actions">
                    <button onClick={() => handleEditUsluga(usluga)} className="admin-soba-edit-button">Izmeni</button>
                    <button onClick={() => handleDeleteUsluga(usluga.idUsluga)} className="admin-soba-delete-button">Obriši</button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p>Trenutno nema usluga u sistemu.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default UslugeDashboard;
