import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../contexts/Auth";
import { useNavigate } from "react-router-dom";

export default function ExpiryTracker() {
  const { user } = useAuth();
  const [expiryList, setExpiryList] = useState([]);
  const navigate = useNavigate();

  const fetchExpiry = async () => {
    try {
      const res = await api.get(`/expiry?patientId=${user._id}`);
      // ✅ Adjusted to handle backend response format
      setExpiryList(res.data.expiry || []);
    } catch (err) {
      console.error("❌ Error fetching expiry data:", err);
    }
  };

  useEffect(() => {
    fetchExpiry();
    const interval = setInterval(fetchExpiry, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-yellow-700">
          Medicine Expiry Tracker
        </h2>
        <button
          onClick={() => navigate("/patient-dashboard")}
          className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition"
        >
          ← Back to Dashboard
        </button>
      </div>

      {expiryList.length === 0 && (
        <p className="text-gray-600">No expiry dates added yet.</p>
      )}

      {expiryList.map((e) => (
        <div
          key={e._id}
          className="p-3 mb-2 border rounded-lg bg-yellow-50 shadow-sm"
        >
          <p>
            <strong>Medicine:</strong> {e.medicineName || e.medicine}
          </p>
          <p>
            <strong>Expiry Date:</strong>{" "}
            {new Date(e.expiryDate).toLocaleDateString()}
          </p>
          {e.quantity && (
            <p>
              <strong>Quantity:</strong> {e.quantity}
            </p>
          )}
          {e.notes && (
            <p>
              <strong>Notes:</strong> {e.notes}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
