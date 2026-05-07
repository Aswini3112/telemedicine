import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import BookAppointment from './pages/BookAppointment';

type User = {
  id: number;
  name: string;
  email: string;
  role: 'patient' | 'doctor';
  phone: string;
  age?: string;
  gender?: string;
  specialization?: string;
};

type Page = 'login' | 'register' | 'patient-dashboard' | 'doctor-dashboard' | 'book-appointment';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [user, setUser] = useState<User | null>(null);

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

  const handleLogin = (userData: User) => {
    setUser(userData);
    setCurrentPage(userData.role === 'doctor' ? 'doctor-dashboard' : 'patient-dashboard');
  };

  const handleRegister = (userData: User) => {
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
    <div className="App min-h-screen bg-main">
      {renderPage()}
    </div>
  );
}
