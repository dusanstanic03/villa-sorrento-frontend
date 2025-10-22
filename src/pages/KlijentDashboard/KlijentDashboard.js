import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import authUtils from '../../utils/authUtils';
import './KlijentDashboard.css'; // Dodaj poseban CSS za admin klijent dashboard

function KlijentDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  // Stanja za formu za dodavanje/izmenu klijenta
  const [showForm, setShowForm] = useState(false);
  const [currentClient, setCurrentClient] = useState(null); // Za izmenu postojećeg klijenta
  const [formData, setFormData] = useState({
    username: '',
    password: '', // Potrebno samo za kreiranje, ne i za izmenu
    uloga: 'klijent', // Defaultna vrednost
    brojIsprave: '',
    brojTelefona: '',
  });

  const API_USERS_URL = 'http://localhost:8080/api/users';

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    
    if (!user || user.uloga !== 'admin') {
      alert('Nemate administratorska prava za pristup ovoj stranici.');
      navigate('/admin-dashboard'); 
      return;
    }
    
    setCurrentUser(user);
    fetchUsers();
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(API_USERS_URL);
      // Filter out users with uloga 'admin'
      const clientUsers = response.data.filter(user => user.uloga === 'klijent');
      setUsers(clientUsers);
    } catch (err) {
      setError("Failed to fetch users. Please try again later.");
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentClient) {
        // Ažuriranje postojećeg klijenta (ne šaljemo password, jer ga DTO ne sadrži)
        const updatePayload = {
          idUser: currentClient.idUser, // Važno za backend identifikaciju
          username: formData.username,
          uloga: formData.uloga,
          brojIsprave: formData.brojIsprave,
          brojTelefona: formData.brojTelefona,
        };
        await axios.put(`${API_USERS_URL}/${currentClient.idUser}`, updatePayload);
        alert('Klijent uspešno ažuriran!');
      } else {
        // Kreiranje novog klijenta (šaljemo i password)
        const createPayload = {
            username: formData.username,
            password: formData.password,
            uloga: formData.uloga,
            brojIsprave: formData.brojIsprave,
            brojTelefona: formData.brojTelefona,
        };
        await axios.post(`${API_USERS_URL}/admin/create`, createPayload); // Koristimo admin/create endpoint
        alert('Klijent uspešno kreiran!');
      }
      setShowForm(false);
      setCurrentClient(null);
      resetForm();
      fetchUsers(); // Osveži listu korisnika
    } catch (err) {
      setError("Failed to save client. Please check your input.");
      console.error("Error saving client:", err.response ? err.response.data : err.message);
      alert(`Greška pri čuvanju klijenta: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleDeleteClient = async (id) => {
    if (window.confirm("Da li ste sigurni da želite da obrišete ovog klijenta?")) {
      try {
        await axios.delete(`${API_USERS_URL}/${id}`);
        alert('Klijent uspešno obrisan!');
        fetchUsers(); // Osveži listu korisnika
      } catch (err) {
        setError("Failed to delete client.");
        console.error("Error deleting client:", err.response ? err.response.data : err.message);
        alert(`Greška pri brisanju klijenta: ${err.response?.data?.message || err.message}`);
      }
    }
  };

  const handleEditClient = (user) => {
    setCurrentClient(user);
    setFormData({
      username: user.username,
      password: '', // Lozinka se ne prikazuje niti se šalje za izmenu
      uloga: user.uloga,
      brojIsprave: user.brojIsprave,
      brojTelefona: user.brojTelefona,
    });
    setShowForm(true);
  };

  const handleAddClientClick = () => {
    setCurrentClient(null); // Resetuj da se kreira novi klijent
    resetForm();
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      username: '',
      password: '',
      uloga: 'klijent',
      brojIsprave: '',
      brojTelefona: '',
    });
  };

  if (loading) return <div className="admin-klijent-dashboard-container">Učitavanje klijenata...</div>;
  if (!currentUser) return null; 

  if (error) {
    return <div className="admin-klijent-dashboard-container admin-klijent-error-message">{error}</div>;
  }

  return (
    <div className="admin-klijent-dashboard-container">
      <div className="admin-klijent-dashboard-header">
        <h1>Upravljanje klijentima</h1>
        <div className="admin-klijent-header-buttons">
          <Link to="/admin-dashboard" className="admin-klijent-back-button">
            Nazad na Dashboard
          </Link>
          <button onClick={handleAddClientClick} className="admin-klijent-add-button">
            Dodaj Novog Klijenta
          </button>
        </div>
      </div>

      {showForm && (
        <div className="admin-klijent-form-container">
          <h2>{currentClient ? 'Izmeni Klijenta' : 'Dodaj Novog Klijenta'}</h2>
          <form onSubmit={handleFormSubmit}>
            <div className="admin-klijent-form-group">
              <label htmlFor="username">Korisničko ime:</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                required
              />
            </div>
            {!currentClient && ( // Password polje samo za kreiranje
              <div className="admin-klijent-form-group">
                <label htmlFor="password">Lozinka:</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}
            <div className="admin-klijent-form-group">
              <label htmlFor="uloga">Uloga:</label>
              <select // Koristimo select za uloge
                id="uloga"
                name="uloga"
                value={formData.uloga}
                onChange={handleInputChange}
                required
              >
                <option value="klijent">Klijent</option>
                {/* <option value="admin">Admin</option> Removed as we are managing clients only here */}
              </select>
            </div>
            <div className="admin-klijent-form-group">
              <label htmlFor="brojIsprave">Broj isprave:</label>
              <input
                type="text"
                id="brojIsprave"
                name="brojIsprave"
                value={formData.brojIsprave}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="admin-klijent-form-group">
              <label htmlFor="brojTelefona">Broj telefona:</label>
              <input
                type="text"
                id="brojTelefona"
                name="brojTelefona"
                value={formData.brojTelefona}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="admin-klijent-form-actions">
              <button type="submit" className="admin-klijent-submit-button">
                {currentClient ? 'Sačuvaj Izmene' : 'Kreiraj Klijenta'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="admin-klijent-cancel-button">
                Odustani
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <div className="admin-klijent-list">
          {users.length > 0 ? (
            users.map((user) => (
              <div key={user.idUser} className="admin-klijent-card">
                <div className="admin-klijent-details">
                  <h3>{user.username} (ID: {user.idUser})</h3>
                  <p><strong>Uloga:</strong> {user.uloga}</p>
                  <p><strong>Br. Isprave:</strong> {user.brojIsprave}</p>
                  <p><strong>Br. Telefona:</strong> {user.brojTelefona}</p>
                  <div className="admin-klijent-actions">
                    <button onClick={() => handleEditClient(user)} className="admin-klijent-edit-button">
                      Izmeni
                    </button>
                    <button onClick={() => handleDeleteClient(user.idUser)} className="admin-klijent-delete-button">
                      Obriši
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p>Trenutno nema klijenata u sistemu.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default KlijentDashboard;