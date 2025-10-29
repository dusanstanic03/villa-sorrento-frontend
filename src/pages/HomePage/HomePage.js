import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './HomePage.css'; 
import LoginForm from '../../components/LoginForma/LoginForma'; 
import RegistrationForm from '../../components/RegistracijaForma/RegistracijaForma'; 
import AdminLoginForm from '../../components/AdminLoginForma/AdminLoginForma'; 

function HomePage() {
  const [activeForm, setActiveForm] = useState('login'); // 'login', 'register', 'adminLogin'
  const navigate = useNavigate();

  const handleNavigationClick = (formType) => {
    setActiveForm(formType);
  };

  return (
    <div className="home-page-container">
      <header className="navbar">
        <nav>
          <ul className="nav-list">
            <li>
              <button
                className={activeForm === 'login' ? 'active' : ''}
                onClick={() => handleNavigationClick('login')}
              >
                Prijava
              </button>
            </li>
            <li>
              <button
                className={activeForm === 'register' ? 'active' : ''}
                onClick={() => handleNavigationClick('register')}
              >
                Registracija
              </button>
            </li>
            <li>
              <button
                className={activeForm === 'adminLogin' ? 'active' : ''}
                onClick={() => handleNavigationClick('adminLogin')}
              >
                Prijava Admina
              </button>
            </li>
              <Link to="/sobe2" className="nav-link-button"> 
                Sobe
              </Link>
            <li>
              
            </li>
          </ul>
        </nav>
      </header>

      <main className="content-section">
        <div className="form-container">
          {activeForm === 'login' && <LoginForm />}
          {activeForm === 'register' && <RegistrationForm />}
          {activeForm === 'adminLogin' && <AdminLoginForm />}
        </div>
      </main>
    </div>
  );
}

export default HomePage;