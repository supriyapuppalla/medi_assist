import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/Auth';

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    try {
      const res = await api.get(`/appointments?patientId=${user._id}`);
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-blue-700 mb-4">My Appointments</h2>
      {appointments.length === 0 && <p>No appointments added yet.</p>}
      {appointments.map(a => (
        <div key={a._id} className="p-3 mb-2 border rounded-lg bg-blue-50">
          <p><strong>Date:</strong> {new Date(a.date).toLocaleDateString()} {new Date(a.date).toLocaleTimeString()}</p>
          <p><strong>Doctor:</strong> {a.doctorName || a.doctor}</p>
          <p><strong>Reason:</strong> {a.reason || a.notes}</p>
        </div>
      ))}
    </div>
  );
}
