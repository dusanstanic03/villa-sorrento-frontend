import React, { useState } from 'react';
import '../AuthForm.css';
import authService from '../../services/authService';
import { useNavigate } from 'react-router-dom'; // To redirect after login

function LoginForma() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(''); // To display success or error messages
  const navigate = useNavigate();


  // Definišemo očekivanu ulogu za ovu formu
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(''); // Clear previous messages
    setLoading(true); // Show loading indicator


    try {
        const userData = await authService.login(username, password, 'klijent');
        // Assuming successful login returns user data
        console.log('Login successful:', userData);
        setMessage('Uspešna prijava! Dobrodošli, ' + userData.username + '.');

        // You might want to redirect the user to a dashboard or rooms page
        // For now, let's just navigate to the homepage, but you'd likely go elsewhere.
        navigate('/sobe'); // Or navigate('/dashboard'); after creating a dashboard route
        window.location.reload(); // A simple way to trigger a re-render and check auth status
                                // In a real app, you'd use context for cleaner state updates.

      } catch (error) {
      // authService.js sada vraća već formatiranu grešku, pa je direktno koristimo
      setMessage(error.message || 'Došlo je do neočekivane greške.');
      console.error("Login Error:", error);
    } finally {
      setLoading(false);
    }
  };


  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2>Prijava Klijenta</h2>
      {message && (
        <div className={`alert ${message.includes('Uspešna') ? 'success-message' : 'error-message'}`}>
          {message}
        </div>
      )}
      <div className="form-group">
        <label htmlFor="username">Korisničko ime:</label>
        <input
          type="text"
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="password">Lozinka:</label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? 'Prijavljivanje...' : 'Prijavi se'}
      </button>
    </form>
  );
}

export default LoginForma;