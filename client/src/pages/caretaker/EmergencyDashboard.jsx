import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/Auth';
import { FaArrowLeft, FaMapMarkerAlt, FaExclamationTriangle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

export default function EmergencyDashboard() {
  const { user } = useAuth(); // caretaker
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?._id) fetchAlerts();
    const id = setInterval(() => user?._id && fetchAlerts(), 8000);
    return () => clearInterval(id);
    // eslint-disable-next-line
  }, [user]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/emergency?caretakerId=${user._id}`);
      if (res.data?.success) {
        // backend returns emergencies array with patientName etc.
        setAlerts(res.data.emergencies.slice(0,5));
      } else {
        setAlerts([]);
      }
    } catch (err) {
      console.error('Error fetching caretaker alerts:', err);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center mb-6">
          <button onClick={() => navigate('/caretaker-dashboard')} className="flex items-center text-green-700 mr-4">
            <FaArrowLeft className="mr-2" /> Back
          </button>
          <h1 className="text-2xl font-bold">Recent Emergency Alerts</h1>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          {loading ? (
            <p>Loading alerts...</p>
          ) : alerts.length === 0 ? (
            <div className="text-center text-gray-500">
              <FaExclamationTriangle className="text-4xl mx-auto mb-2 opacity-50" />
              <p>No recent emergency alerts.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((a) => (
                <div key={a._id} className="p-4 border rounded-lg bg-red-50 border-red-200 flex justify-between items-start">
                  <div>
                    <div className="text-sm text-gray-700 font-semibold">
                      {a.patientName || 'Unknown Patient'}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {a.patientEmail ? <span>{a.patientEmail} • </span> : null}
                      {new Date(a.createdAt).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600 mt-2">
                      {a.message}
                    </div>
                    <div className="text-xs text-gray-600 mt-1 flex items-center gap-2">
                      <FaMapMarkerAlt /> <span>{a.location}</span>
                    </div>
                  </div>
                  <div className="text-sm text-red-700 font-semibold">NEW</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
