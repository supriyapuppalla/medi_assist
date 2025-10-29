import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/Auth';

export default function ExpiryTracker() {
  const { user } = useAuth();
  const [expiryList, setExpiryList] = useState([]);

  const fetchExpiry = async () => {
    try {
      const res = await api.get(`/expiry?patientId=${user._id}`);
      setExpiryList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchExpiry();
    const interval = setInterval(fetchExpiry, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-yellow-700 mb-4">Medicine Expiry Tracker</h2>
      {expiryList.length === 0 && <p>No expiry dates added yet.</p>}
      {expiryList.map(e => (
        <div key={e._id} className="p-3 mb-2 border rounded-lg bg-yellow-50">
          <p><strong>Medicine:</strong> {e.medicineName || e.medicine}</p>
          <p><strong>Expiry Date:</strong> {new Date(e.expiryDate).toLocaleDateString()}</p>
        </div>
      ))}
    </div>
  );
}
