import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/Auth';
import api from '../../services/api';
import { 
  FaPills, 
  FaCalendarAlt, 
  FaClock, 
  FaHeartbeat, 
  FaExclamationTriangle, 
  FaSignOutAlt 
} from 'react-icons/fa';

export default function PatientDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [expiry, setExpiry] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) return;
    
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [appointmentsRes, medicinesRes, expiryRes, emergenciesRes] = await Promise.all([
          api.get(`/appointments?patientId=${user._id}`),
          api.get(`/reminders?patientId=${user._id}`),
          api.get(`/expiry?patientId=${user._id}`),
          api.get(`/emergency?patientId=${user._id}`)
        ]);

        setAppointments(appointmentsRes.data?.appointments || []);
        setMedicines(medicinesRes.data?.reminders || []);
        setExpiry(expiryRes.data?.expiry || []);
        setEmergencies(emergenciesRes.data?.emergencies || []);
        
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        // Set empty arrays on error
        setAppointments([]);
        setMedicines([]);
        setExpiry([]);
        setEmergencies([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const cards = [
    { 
      title: 'Medicine Reminders', 
      icon: <FaPills size={40} className="text-green-600 mb-2"/>, 
      path: '/patient/medicine-reminders', 
      count: medicines.length,
      description: 'Manage your medication schedule'
    },
    { 
      title: 'Doctor Appointments', 
      icon: <FaCalendarAlt size={40} className="text-green-600 mb-2"/>, 
      path: '/patient/appointments', 
      count: appointments.length,
      description: 'View upcoming appointments'
    },
    { 
      title: 'Expiry Tracker', 
      icon: <FaClock size={40} className="text-green-600 mb-2"/>, 
      path: '/patient/expiry-tracker', 
      count: expiry.length,
      description: 'Track medicine expiry dates'
    },
    { 
      title: 'Health Tips', 
      icon: <FaHeartbeat size={40} className="text-green-600 mb-2"/>, 
      path: '/patient/health-tips', 
      count: 0,
      description: 'Get health and wellness tips'
    },
    { 
      title: 'Emergency Alerts', 
      icon: <FaExclamationTriangle size={40} className="text-red-600 mb-2"/>, 
      path: '/patient/emergency-alert', 
      count: emergencies.length,
      description: 'Emergency contact and alerts'
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-green-700">Patient Dashboard</h1>
            <p className="text-gray-600 mt-2">Welcome back, {user?.name}! Here's your health overview.</p>
          </div>
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{medicines.length}</div>
            <div className="text-sm text-gray-600">Medicines</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{appointments.length}</div>
            <div className="text-sm text-gray-600">Appointments</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{expiry.length}</div>
            <div className="text-sm text-gray-600">Expiring Soon</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{emergencies.length}</div>
            <div className="text-sm text-gray-600">Alerts</div>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, index) => (
            <div 
              key={card.title}
              onClick={() => navigate(card.path)} 
              className="cursor-pointer bg-white rounded-xl shadow-md hover:shadow-xl p-6 flex flex-col items-center text-center transition-all duration-300 hover:scale-105 relative group"
            >
              <div className="text-green-600 group-hover:text-green-700 transition-colors">
                {card.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mt-2">{card.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{card.description}</p>
              
              {card.count > 0 && (
                <span className="absolute top-4 right-4 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                  {card.count}
                </span>
              )}
              
              <div className="mt-4 text-green-600 text-sm font-medium group-hover:text-green-700">
                Click to open →
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={() => navigate('/patient/medicine-reminders')}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              View Medicines
            </button>
            <button 
              onClick={() => navigate('/patient/appointments')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Check Appointments
            </button>
            <button 
              onClick={() => navigate('/patient/emergency-alert')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Emergency Contacts
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}