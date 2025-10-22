

const getCurrentUser = () => {
  const userString = localStorage.getItem('user');
  if (userString) {
    try {
      const user = JSON.parse(userString);
      // Proverite da li user objekat ima idUser i da li je validan
      if (user && user.idUser) {
        return user;
      }
    } catch (e) {
      console.error("Failed to parse user from localStorage", e);
      // U slučaju greške pri parsiranju, obrišite neispravan podatak
      localStorage.removeItem('user');
    }
  }
  return null;
};

const authUtils = {
  getCurrentUser,
};

export default authUtils;