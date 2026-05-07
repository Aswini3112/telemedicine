import React, { useState, useEffect } from 'react';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import PatientDashboard from './pages/PatientDashboard.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx';
import BookAppointment from './pages/BookAppointment.jsx';

export default function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setCurrentPage(parsedUser.role === 'doctor' ? 'doctor-dashboard' : 'patient-dashboard');
      } catch (error) {
        // Invalid stored data, clear it
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setCurrentPage(userData.role === 'doctor' ? 'doctor-dashboard' : 'patient-dashboard');
  };

  const handleRegister = (userData) => {
    setUser(userData);
    setCurrentPage(userData.role === 'doctor' ? 'doctor-dashboard' : 'patient-dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentPage('login');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return (
          <Login
            onLogin={handleLogin}
            onRegisterClick={() => setCurrentPage('register')}
          />
        );
      
      case 'register':
        return (
          <Register
            onRegister={handleRegister}
            onLoginClick={() => setCurrentPage('login')}
          />
        );
      
      case 'patient-dashboard':
        return user ? (
          <PatientDashboard
            onLogout={handleLogout}
            onBookAppointment={() => setCurrentPage('book-appointment')}
            user={user}
          />
        ) : null;
      
      case 'doctor-dashboard':
        return user ? (
          <DoctorDashboard
            onLogout={handleLogout}
            user={user}
          />
        ) : null;
      
      case 'book-appointment':
        return user ? (
          <BookAppointment
            onBack={() => setCurrentPage('patient-dashboard')}
            user={user}
          />
        ) : null;
      
      default:
        return (
          <Login
            onLogin={handleLogin}
            onRegisterClick={() => setCurrentPage('register')}
          />
        );
    }
  };

  return (
    <div className="App min-h-screen pastel-bg-main">
      {renderPage()}
    </div>
  );
}
