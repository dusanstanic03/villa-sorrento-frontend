import React, { useState } from 'react';
import '../AuthForm.css'; // Create this CSS file
import { useNavigate } from 'react-router-dom'; // Import useNavigate

function RegistracijaForma() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [brojIsprave, setBrojIsprave] = useState('');
  const [brojTelefona, setBrojTelefona] = useState('');
  const [error, setError] = useState(''); // State for error messages
  const [success, setSuccess] = useState(''); // State for success messages
  const navigate = useNavigate(); // Initialize useNavigate hook

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors
    setSuccess(''); // Clear previous success messages

    const registrationData = {
      username,
      password,
      brojIsprave,
      brojTelefona,
    };

    try {
      const response = await fetch('http://localhost:8080/api/users/register', { // Adjust URL if needed
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      if (response.ok) {
        setSuccess('Registracija uspešna! Možete se sada prijaviti.');
       
        setTimeout(() => {
          navigate('/');
        }, 2000); // Redirect after 2 seconds
        // Clear form fields
        setUsername('');
        setPassword('');
        setBrojIsprave('');
        setBrojTelefona('');
      } else if (response.status === 409) {
        setError('Korisničko ime je već zauzeto. Molimo odaberite drugo.');
      } else {
        setError('Greška prilikom registracije. Pokušajte ponovo.');
      }
    } catch (err) {
      console.error('Network error during registration:', err);
      setError('Došlo je do mrežne greške. Proverite svoju internet vezu.');
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2>Registracija Klijenta</h2>
      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
      <div className="form-group">
        <label htmlFor="reg-username">Korisničko ime:</label>
        <input
          type="text"
          id="reg-username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="reg-password">Lozinka:</label>
        <input
          type="password"
          id="reg-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="broj-isprave">Broj Isprave:</label>
        <input
          type="text"
          id="broj-isprave"
          value={brojIsprave}
          onChange={(e) => setBrojIsprave(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="broj-telefona">Broj Telefona:</label>
        <input
          type="text"
          id="broj-telefona"
          value={brojTelefona}
          onChange={(e) => setBrojTelefona(e.target.value)}
          required
        />
      </div>
      <button type="submit">Registruj se</button>
    </form>
  );
}

export default RegistracijaForma;