import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService'; // Importuj authService
import '../AuthForm.css';

function AdminLoginForma() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Pozovi login funkciju iz authService sa očekivanom ulogom 'ADMIN'
      const userData = await authService.login(username, password, 'admin');

      // Ako je funkcija login uspešna (nije bacila grešku), setSuccessMessage
      // Podaci su već sačuvani u localStorage unutar authService.login
      setSuccessMessage('Uspešno ste se prijavili kao administrator!');

      // Redirektuj na admin-dashboard
      
      navigate('/admin-dashboard');
      

    } catch (error) {
      console.error('Greška prilikom admin prijave:', error.message);
      setErrorMessage(error.message); // Prikaži poruku greške dobijenu iz authService-a
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2>Prijava Admina</h2>
      {errorMessage && <p className="error-message">{errorMessage}</p>}
      {successMessage && <p className="success-message">{successMessage}</p>}
      <div className="form-group">
        <label htmlFor="admin-username">Korisničko ime (Admin):</label>
        <input
          type="text"
          id="admin-username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="admin-password">Lozinka (Admin):</label>
        <input
          type="password"
          id="admin-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <button type="submit">Prijavi se kao Admin</button>
    </form>
  );
}

export default AdminLoginForma;