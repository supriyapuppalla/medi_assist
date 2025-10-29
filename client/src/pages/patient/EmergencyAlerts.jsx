import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/Auth';
import api from '../../services/api';
import { FaExclamationTriangle, FaArrowLeft, FaCheck, FaTimes, FaMapMarkerAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

export default function EmergencyAlerts() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [emergencies, setEmergencies] = useState([]);
  const [activeEmergency, setActiveEmergency] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    fetchEmergencies();
  }, [user]);

  const fetchEmergencies = async () => {
    if (!user?._id) return;
    
    try {
      const res = await api.get(`/emergency/patient/${user._id}`);
      setEmergencies(res.data.emergencies || []);
      
      // Check for active emergency
      const active = res.data.emergencies.find(e => e.status === 'active');
      setActiveEmergency(active || null);
    } catch (err) {
      console.error('Error fetching emergencies:', err);
    }
  };

  const sendEmergency = async () => {
    if (!user?._id) return;
    
    setLoading(true);
    setMessage('');

    try {
      // Get user's location if available
      let userLocation = location;
      if (!userLocation && navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
          });
          userLocation = `Lat: ${position.coords.latitude}, Lng: ${position.coords.longitude}`;
        } catch (geoErr) {
          console.log('Could not get location:', geoErr);
          userLocation = 'Location access denied or unavailable';
        }
      }

      const payload = {
        patientId: user._id,
        message: 'Emergency assistance requested!',
        location: userLocation
      };

      const response = await api.post('/emergency', payload);
      
      if (response.data.success) {
        setMessage('🚨 Emergency alert sent to your caretakers!');
        setActiveEmergency(response.data.emergency);
        fetchEmergencies();
        
        // Auto-clear message after 5 seconds
        setTimeout(() => setMessage(''), 5000);
      } else {
        setMessage('Failed to send emergency alert');
      }
    } catch (err) {
      console.error('Emergency send error:', err);
      setMessage(err.response?.data?.message || 'Failed to send emergency alert');
    } finally {
      setLoading(false);
    }
  };

  const endEmergency = async (emergencyId) => {
    if (!window.confirm('Are you sure the emergency is over?')) return;
    
    try {
      const response = await api.patch(`/emergency/${emergencyId}/end`);
      
      if (response.data.success) {
        setMessage('✅ Emergency marked as resolved');
        setActiveEmergency(null);
        fetchEmergencies();
      } else {
        setMessage('Failed to end emergency');
      }
    } catch (err) {
      console.error('End emergency error:', err);
      setMessage('Failed to end emergency');
    }
  };

  const cancelEmergency = async (emergencyId) => {
    if (!window.confirm('Cancel this emergency alert?')) return;
    
    try {
      const response = await api.patch(`/emergency/${emergencyId}/status`, {
        status: 'cancelled'
      });
      
      if (response.data.success) {
        setMessage('Emergency alert cancelled');
        setActiveEmergency(null);
        fetchEmergencies();
      }
    } catch (err) {
      console.error('Cancel emergency error:', err);
      setMessage('Failed to cancel emergency');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate('/patient-dashboard')}
            className="flex items-center text-green-700 hover:text-green-900 font-semibold mr-6"
          >
            <FaArrowLeft className="mr-2" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-red-700">Emergency Alerts</h1>
        </div>

        {/* Message */}
        {message && (
          <div className={`p-4 rounded-lg mb-6 ${
            message.includes('🚨') ? 'bg-red-100 text-red-700 border border-red-200' :
            message.includes('✅') ? 'bg-green-100 text-green-700 border border-green-200' :
            'bg-yellow-100 text-yellow-700 border border-yellow-200'
          }`}>
            {message}
          </div>
        )}

        {/* Emergency Button */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8 text-center">
          {activeEmergency ? (
            <div>
              <div className="flex justify-center mb-4">
                <div className="animate-pulse bg-red-600 text-white p-4 rounded-full">
                  <FaExclamationTriangle className="text-4xl" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-red-700 mb-4">
                🚨 Emergency Alert Active!
              </h2>
              <p className="text-gray-600 mb-2">
                Your caretakers have been notified and are responding.
              </p>
              <p className="text-gray-600 mb-6">
                Sent: {new Date(activeEmergency.createdAt).toLocaleString()}
              </p>
              
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => endEmergency(activeEmergency._id)}
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FaCheck /> Emergency Over
                </button>
                <button
                  onClick={() => cancelEmergency(activeEmergency._id)}
                  className="flex items-center gap-2 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <FaTimes /> Cancel Alert
                </button>
              </div>
            </div>
          ) : (
            <div>
              <FaExclamationTriangle className="text-6xl text-red-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Emergency Assistance
              </h2>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Use this button only in case of real emergencies. This will immediately notify all your caretakers and they will respond as soon as possible.
              </p>
              
              {/* Location Input */}
              <div className="mb-6 max-w-md mx-auto">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FaMapMarkerAlt className="inline mr-2" />
                  Your Location (Optional)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter your location or allow browser location access"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
              </div>
              
              <button
                onClick={sendEmergency}
                disabled={loading}
                className="bg-red-600 text-white px-8 py-4 rounded-lg hover:bg-red-700 disabled:bg-red-400 transition-colors text-lg font-semibold animate-pulse"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Sending Alert...
                  </div>
                ) : (
                  '🚨 SEND EMERGENCY ALERT'
                )}
              </button>
            </div>
          )}
        </div>

        {/* Emergency History */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Emergency History
          </h2>
          
          {emergencies.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FaExclamationTriangle className="text-4xl mx-auto mb-3 opacity-50" />
              <p>No emergency alerts sent yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {emergencies.map((emergency) => (
                <div 
                  key={emergency._id} 
                  className={`p-4 border rounded-lg ${
                    emergency.status === 'active' ? 'bg-red-50 border-red-200' :
                    emergency.status === 'resolved' ? 'bg-green-50 border-green-200' :
                    'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <FaExclamationTriangle className={
                          emergency.status === 'active' ? 'text-red-600' :
                          emergency.status === 'resolved' ? 'text-green-600' :
                          'text-gray-600'
                        } />
                        <span className={`font-semibold ${
                          emergency.status === 'active' ? 'text-red-700' :
                          emergency.status === 'resolved' ? 'text-green-700' :
                          'text-gray-700'
                        }`}>
                          {emergency.status === 'active' ? 'ACTIVE EMERGENCY' :
                           emergency.status === 'resolved' ? 'RESOLVED' : 'CANCELLED'}
                        </span>
                      </div>
                      
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>
                          <span className="font-medium">Message:</span> {emergency.message}
                        </div>
                        <div>
                          <span className="font-medium">Location:</span> {emergency.location}
                        </div>
                        <div>
                          <span className="font-medium">Sent:</span> {new Date(emergency.createdAt).toLocaleString()}
                        </div>
                        {emergency.endedAt && (
                          <div>
                            <span className="font-medium">Ended:</span> {new Date(emergency.endedAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {emergency.status === 'active' && (
                      <button
                        onClick={() => endEmergency(emergency._id)}
                        className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                      >
                        <FaCheck /> End
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}