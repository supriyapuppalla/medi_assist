import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/Auth';
import { useNavigate } from 'react-router-dom';
import { FaTrash, FaSignOutAlt, FaUserPlus, FaExclamationTriangle, FaBell, FaSync } from 'react-icons/fa';
import AddPatientModal from './AddPatientModal';

export default function CaretakerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      if (!user?._id) {
        setError('User not logged in properly');
        return;
      }
      
      setLoading(true);
      setError('');
      
      console.log('🔄 Fetching data for caretaker:', user._id);
      
      // Fetch patients
      const patientsRes = await api.get(`/patients?caretakerId=${user._id}`);
      console.log('📋 Patients response:', patientsRes.data);
      
      const patientsList = Array.isArray(patientsRes.data.patients) ? patientsRes.data.patients : [];
      setPatients(patientsList);
      
      // Fetch emergencies for all patients (with error handling)
      try {
        const emergenciesRes = await api.get(`/emergency/caretaker/${user._id}`);
        console.log('🚨 Emergencies response:', emergenciesRes.data);
        setEmergencies(emergenciesRes.data.emergencies || []);
      } catch (emergencyErr) {
        console.error('❌ Emergency fetch error (non-critical):', emergencyErr);
        setEmergencies([]);
        // Don't set error for emergency fetch failure - it's non-critical
      }
      
    } catch (err) {
      console.error('💥 Failed to fetch data:', err);
      setError('Failed to load patient data. Please try refreshing.');
      setPatients([]);
      setEmergencies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchData(); 
  }, [user]);

  const deletePatient = async (patientId) => {
    if (!window.confirm('Are you sure you want to remove this patient from your care?')) return;
    try {
      await api.delete(`/patients/${patientId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete patient');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const activeEmergencies = emergencies.filter(e => e.status === 'active');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-green-700">Caretaker Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage your patients and their care</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-green-600 font-semibold">Welcome, {user?.name}</span>
            <button 
              onClick={fetchData}
              className="flex items-center gap-2 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              title="Refresh data"
            >
              <FaSync />
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            ❌ {error}
          </div>
        )}

        {/* Emergency Alert Banner */}
        {activeEmergencies.length > 0 && (
          <div className="bg-red-600 text-white p-4 rounded-lg mb-6 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FaBell className="text-2xl" />
                <div>
                  <h3 className="font-bold text-lg">EMERGENCY ALERT!</h3>
                  <p>
                    {activeEmergencies.length} active emergency{activeEmergencies.length !== 1 ? 's' : ''} from your patients
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  // Navigate to first patient with emergency
                  const firstEmergency = activeEmergencies[0];
                  const patientWithEmergency = patients.find(p => p.patientId === firstEmergency.patientId);
                  if (patientWithEmergency) {
                    navigate(`/caretaker/patient/${patientWithEmergency._id}`);
                  }
                }}
                className="bg-white text-red-600 px-4 py-2 rounded hover:bg-gray-100 font-semibold"
              >
                View Emergencies
              </button>
            </div>
          </div>
        )}

        {/* Add Patient Button */}
        <div className="mb-6">
          <button 
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors"
            onClick={() => setShowAddPatientModal(true)}
          >
            <FaUserPlus /> Add New Patient
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-green-600">{patients.length}</div>
            <div className="text-gray-600">Total Patients</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-blue-600">
              {emergencies.length}
            </div>
            <div className="text-gray-600">Total Emergencies</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-3xl font-bold text-red-600">
              {activeEmergencies.length}
            </div>
            <div className="text-gray-600">Active Emergencies</div>
          </div>
        </div>

        {/* Patients Grid */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              My Patients ({patients.length})
            </h2>
            {activeEmergencies.length > 0 && (
              <div className="flex items-center gap-2 text-red-600 font-semibold">
                <FaExclamationTriangle />
                {activeEmergencies.length} Active Emergency{activeEmergencies.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
          
          {patients.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">👥</div>
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No Patients Yet</h3>
              <p className="text-gray-500 mb-4">Start by adding your first patient to manage their care.</p>
              <button 
                onClick={() => setShowAddPatientModal(true)}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
              >
                Add Your First Patient
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {patients.map(patient => {
                const patientEmergencies = emergencies.filter(e => 
                  e.patientId === patient.patientId && e.status === 'active'
                );
                
                return (
                  <div key={patient._id} className="border border-gray-200 rounded-lg bg-white hover:shadow-md transition-shadow">
                    {/* Patient Card */}
                    <div 
                      className="p-6 cursor-pointer"
                      onClick={() => navigate(`/caretaker/patient/${patient._id}`)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-xl font-semibold">
                            {patient.name?.charAt(0).toUpperCase()}
                          </div>
                          {patientEmergencies.length > 0 && (
                            <div className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs animate-pulse">
                              {patientEmergencies.length}
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800 text-lg">{patient.name}</h3>
                          <p className="text-gray-600 text-sm truncate">{patient.email}</p>
                          <p className="text-green-600 text-xs font-medium mt-1">
                            Click to manage care
                          </p>
                          {patientEmergencies.length > 0 && (
                            <p className="text-red-600 text-xs font-semibold mt-1 flex items-center gap-1">
                              <FaExclamationTriangle />
                              {patientEmergencies.length} active emergency{patientEmergencies.length !== 1 ? 's' : ''}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Delete Button */}
                    <div className="border-t border-gray-100 p-4 bg-gray-50 rounded-b-lg">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePatient(patient._id);
                        }}
                        className="w-full flex items-center justify-center gap-2 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                      >
                        <FaTrash size={14} />
                        Remove Patient
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Patient Modal */}
        {showAddPatientModal && (
          <AddPatientModal 
            onClose={() => setShowAddPatientModal(false)} 
            onAdded={fetchData} 
          />
        )}
      </div>
    </div>
  );
}