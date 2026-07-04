import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import authUtils from '../../utils/authUtils';
import '../SobeDashboard/SobaDashboard.css';

function TipoviSobaDashboard() {
  const [tipoviSoba, setTipoviSoba] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [currentTip, setCurrentTip] = useState(null);
  const [formData, setFormData] = useState({
    naziv: '',
    opis: '',
    kapacitet: '',
  });
  const navigate = useNavigate();

  const API_TIPOVI_SOBA_URL = 'http://localhost:8080/api/tipovi-soba';

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    if (!user || user.uloga !== 'admin') {
      alert('Nemate administratorska prava za pristup ovoj stranici.');
      navigate('/admin-dashboard');
      return;
    }
    setCurrentUser(user);
    fetchTipoviSoba();
  }, [navigate]);

  const fetchTipoviSoba = async () => {
    try {
      const response = await axios.get(API_TIPOVI_SOBA_URL);
      setTipoviSoba(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch room types. Please try again later.');
      console.error('Error fetching room types:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      kapacitet: Number(formData.kapacitet),
    };

    try {
      if (currentTip) {
        await axios.put(`${API_TIPOVI_SOBA_URL}/${currentTip.idTipSobe}`, payload);
        alert('Tip sobe uspešno ažuriran!');
      } else {
        await axios.post(API_TIPOVI_SOBA_URL, payload);
        alert('Tip sobe uspešno kreiran!');
      }
      setShowForm(false);
      setCurrentTip(null);
      resetForm();
      fetchTipoviSoba();
    } catch (err) {
      setError('Failed to save room type. Please check your input.');
      console.error('Error saving room type:', err.response ? err.response.data : err.message);
      alert(`Greška pri čuvanju tipa sobe: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleEditTip = (tip) => {
    setCurrentTip(tip);
    setFormData({
      naziv: tip.naziv,
      opis: tip.opis,
      kapacitet: tip.kapacitet,
    });
    setShowForm(true);
  };

  const handleDeleteTip = async (id) => {
    if (window.confirm('Da li ste sigurni da želite da obrišete ovaj tip sobe?')) {
      try {
        await axios.delete(`${API_TIPOVI_SOBA_URL}/${id}`);
        alert('Tip sobe uspešno obrisan!');
        fetchTipoviSoba();
      } catch (err) {
        setError('Failed to delete room type.');
        console.error('Error deleting room type:', err.response ? err.response.data : err.message);
        alert(`Greška pri brisanju tipa sobe: ${err.response?.data?.message || err.message}`);
      }
    }
  };

  const handleAddTipClick = () => {
    setCurrentTip(null);
    resetForm();
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ naziv: '', opis: '', kapacitet: '' });
  };

  if (loading) return <div className="admin-soba-dashboard-container">Učitavanje tipova soba...</div>;
  if (!currentUser) return null;

  return (
    <div className="admin-soba-dashboard-container">
      <div className="admin-soba-dashboard-header">
        <h1>Upravljanje tipovima soba</h1>
        <div className="admin-soba-header-buttons">
          <Link to="/admin-dashboard" className="admin-soba-back-button">Nazad na Dashboard</Link>
          <button onClick={handleAddTipClick} className="admin-soba-add-room-button">Dodaj Novi Tip</button>
        </div>
      </div>

      {error && <div className="admin-soba-error-message">{error}</div>}

      {showForm && (
        <div className="admin-soba-form-container">
          <h2>{currentTip ? 'Izmeni Tip Sobe' : 'Dodaj Novi Tip Sobe'}</h2>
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
              <label htmlFor="kapacitet">Kapacitet:</label>
              <input type="number" id="kapacitet" name="kapacitet" value={formData.kapacitet} onChange={handleInputChange} required min="1" />
            </div>
            <div className="admin-soba-form-actions">
              <button type="submit" className="admin-soba-submit-button">{currentTip ? 'Sačuvaj Izmene' : 'Kreiraj Tip'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="admin-soba-cancel-button">Odustani</button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <div className="admin-soba-list">
          {tipoviSoba.length > 0 ? (
            tipoviSoba.map((tip) => (
              <div key={tip.idTipSobe} className="admin-soba-card">
                <div className="admin-soba-details">
                  <h3>{tip.naziv}</h3>
                  <p><strong>Opis:</strong> {tip.opis}</p>
                  <p><strong>Kapacitet:</strong> {tip.kapacitet}</p>
                  <div className="admin-soba-actions">
                    <button onClick={() => handleEditTip(tip)} className="admin-soba-edit-button">Izmeni</button>
                    <button onClick={() => handleDeleteTip(tip.idTipSobe)} className="admin-soba-delete-button">Obriši</button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p>Trenutno nema tipova soba u sistemu.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default TipoviSobaDashboard;
