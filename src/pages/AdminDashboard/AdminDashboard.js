import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authUtils from '../../utils/authUtils';
import authService from '../../services/authService';
import './AdminDashboard.css';

function AdminDashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    
    if (!user) {
      alert('Morate biti ulogovani.');
      navigate('/');
      return;
    }
    
    if (user.uloga !== 'admin') {
      alert('Nemate administratorska prava.');
      navigate('/');
      return;
    }
    
    setCurrentUser(user);
  }, [navigate]);

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  if (!currentUser) {
    return <div>Učitavanje...</div>;
  }

  return (
    <div className="admin-dashboard-container">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="admin-user-info">
          <span>Ulogovani kao: <strong>{currentUser.username}</strong></span>
          <button onClick={handleLogout} className="logout-button">
            Odjavi se
          </button>
        </div>
      </header>

      <main className="admin-main-content">

        <div className="dashboard-cards">

              
            <Link to="/admin-dashboard/sobe" className="dashboard-card-link"> {/* Dodali smo klasu za stilizovanje linka */}
            <div className="dashboard-card">
                <h2>Upravljanje sobama</h2>
                
            </div>
            </Link>

            <Link to="/admin-dashboard/klijenti" className="dashboard-card-link">
            <div className="dashboard-card">
                <h2>Upravljanje klijentima</h2>
                
            </div>
            </Link>

            <Link to="/admin-dashboard/rezervacije" className="dashboard-card-link">
            <div className="dashboard-card">
                <h2>Upravljanje rezervacijama</h2>
                
            </div>
            </Link>

            <Link to="/admin-dashboard/tipovi-soba" className="dashboard-card-link">
            <div className="dashboard-card">
                <h2>Upravljanje tipovima soba</h2>

            </div>
            </Link>

            <Link to="/admin-dashboard/usluge" className="dashboard-card-link">
            <div className="dashboard-card">
                <h2>Upravljanje uslugama</h2>

            </div>
            </Link>

  

          
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
