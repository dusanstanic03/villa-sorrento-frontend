import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css'; // Keep this for any global styles you might add later
import HomePage from './pages/HomePage/HomePage';
import SobePage from './pages/SobePage/SobePage';
import SobePage2 from './pages/SobePage2/SobePage2';
import MojeRezervacijePage from './pages/MojeRezervacijePage/MojeRezervacijePage';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard'; 
import SobaDashboard from './pages/SobeDashboard/SobeDashboard';
import KlijentDashboard from './pages/KlijentDashboard/KlijentDashboard';
import RezervacijeDashboard from './pages/RezervacijeDashboard/RezervacijeDashboard';
function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/sobe" element={<SobePage />} />
          <Route path="/sobe2" element={<SobePage2 />} />
          <Route path="/moje-rezervacije" element={<MojeRezervacijePage />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin-dashboard/sobe" element={<SobaDashboard />} />
           <Route path="/admin-dashboard/klijenti" element={<KlijentDashboard />} />
           <Route path="/admin-dashboard/rezervacije" element={<RezervacijeDashboard />} />
          {/* Other routes will go here */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
