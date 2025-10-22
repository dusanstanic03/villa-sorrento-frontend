import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/users'; // Base URL for the user controller

// Function to handle client login
const login = async (username, password, expectedUloga) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/login`, {
      username,
      password,
    });
    // Assuming your backend returns user data upon successful login
    // and potentially a token in the future.
    if (response.data) {
      const userData = response.data;
      if (userData.uloga !== expectedUloga) {
        // Ako stvarna uloga nije očekivana (npr. admin pokušava da se prijavi kao klijent)
        // Bacamo grešku sa specifičnom porukom
      throw new Error(`Ovo nije forma za prijavu ${userData.uloga}a.`);
      }
      // Store user data (e.g., in localStorage or context)
      // For now, let's just log it and store it in localStorage
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  } catch (error) {
    console.error('Login failed:', error.response ? error.response.data : error.message);
    // Prilagođene poruke grešaka
    if (error.response && error.response.status === 401) {
        // Backend je vratio 401, što znači neispravno korisničko ime/lozinka, ili uloga se ne poklapa na backendu
        // Koristimo poruku iz backend-a ako postoji, inače generičku
        throw new Error(error.response.data.message || 'Neispravno korisničko ime ili lozinka.');
    } else if (error.message.startsWith('Ovo nije forma za prijavu')) {
        // Uhvati našu specifičnu frontend grešku
        throw error;
    } else {
        // Generička greška
        throw new Error('Greška prilikom prijave. Pokušajte ponovo.');
    }
  }
};

// Function for client registration (we'll implement this later)
const register = async (userData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/register`, userData);
    return response.data;
  } catch (error) {
    console.error('Registration failed:', error.response ? error.response.data : error.message);
    throw error;
  }
};

// Function to log out (clear user data)
const logout = () => {
  localStorage.removeItem('user');
  // You might want to invalidate session on backend here too
};

const authService = {
  login,
  register,
  logout,
};

export default authService;