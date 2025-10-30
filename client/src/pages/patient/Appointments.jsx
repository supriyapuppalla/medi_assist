import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../contexts/Auth';

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const navigate = useNavigate();

  const fetchAppointments = async () => {
    try {
      const res = await api.get(`/appointments?patientId=${user._id}`);
      if (res.data.success) {
        setAppointments(res.data.appointments);
      } else {
        setAppointments([]);
      }
    } catch (err) {
      console.error("Error fetching appointments:", err);
      setAppointments([]);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchAppointments();
      const interval = setInterval(fetchAppointments, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Back to Dashboard Button */}
      <button
        onClick={() => navigate('/patient-dashboard')}
        className="mb-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
      >
        ← Back to Dashboard
      </button>

      <h2 className="text-2xl font-bold text-blue-700 mb-4">My Appointments</h2>

      {appointments.length === 0 ? (
        <p>No appointments added yet.</p>
      ) : (
        appointments.map((a) => (
          <div key={a._id} className="p-3 mb-2 border rounded-lg bg-blue-50">
            <p><strong>Date:</strong> {new Date(a.date).toLocaleString()}</p>
            <p><strong>Doctor:</strong> {a.doctor}</p>
            <p><strong>Reason:</strong> {a.notes || "No notes provided"}</p>
            <p><strong>Status:</strong> {a.status}</p>
          </div>
        ))
      )}
    </div>
  );
}
