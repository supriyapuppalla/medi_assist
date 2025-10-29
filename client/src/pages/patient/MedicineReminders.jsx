import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/Auth';
import api from '../../services/api';
import { FaPills, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

export default function MedicineReminders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReminders = async () => {
      if (!user?._id) return;
      
      try {
        setLoading(true);
        const res = await api.get(`/reminders?patientId=${user._id}`);
        console.log('Patient reminders:', res.data);
        setReminders(res.data.reminders || []);
      } catch (err) {
        console.error('Error fetching reminders:', err);
        setReminders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReminders();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/patient-dashboard')}
            className="flex items-center text-green-700 hover:text-green-900 font-semibold mr-4"
          >
            <FaArrowLeft className="mr-2" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-green-700">My Medicine Reminders</h1>
        </div>

        {/* Reminders List */}
        {reminders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <FaPills className="text-gray-400 text-5xl mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Reminders Yet</h3>
            <p className="text-gray-600">
              Your caretaker hasn't added any medicine reminders for you yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {reminders.map((reminder) => (
              <div key={reminder._id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">{reminder.name}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Dosage:</span> {reminder.dosage || 'Not specified'}
                      </div>
                      <div>
                        <span className="font-medium">Time:</span> {new Date(reminder.time).toLocaleString()}
                      </div>
                    </div>
                    {reminder.notes && (
                      <div className="mt-3 p-3 bg-gray-50 rounded">
                        <span className="font-medium">Notes:</span> {reminder.notes}
                      </div>
                    )}
                    <div className="text-xs text-gray-500 mt-2">
                      Added by your caretaker • {new Date(reminder.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}