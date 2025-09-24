import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './Layout';
import Register from './pages/Register';
import Login from './pages/Login';

// Import all pages
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Attendance from './pages/Attendance';
import Reports from './pages/Reports';
import Classes from './pages/Classes';
import MyProfile from './pages/MyProfile';
import NotificationCenter from './pages/NotificationCenter';
import Schedule from './pages/Schedule';
import Copilot from './pages/Copilot';
import ApiIntegration from './components/ApiIntegration';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for user in localStorage
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-lg text-slate-600">Loading Smart Attendance...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {!user ? (
        // Authentication routes
        <>
          <Route path="/" element={<Register />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Register />} />
        </>
      ) : (
        // Authenticated routes
        <Route path="*" element={
          <Layout user={user} onLogout={handleLogout}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/students" element={<Students />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/my-profile" element={<MyProfile />} />
              <Route path="/notifications" element={<NotificationCenter />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/copilot" element={<Copilot />} />
              <Route path="/api-integration" element={<ApiIntegration />} />
            </Routes>
          </Layout>
        } />
      )}
    </Routes>
  );
}

export default App;
