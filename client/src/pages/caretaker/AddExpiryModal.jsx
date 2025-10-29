import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/Auth';

export default function AddExpiryModal({ patient, onClose, onAdded }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ 
    medicineName: '', 
    expiryDate: '',
    quantity: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!patient?.patientId || !user?._id) {
      setMessage('Missing patient or caretaker information');
      setLoading(false);
      return;
    }

    if (!form.medicineName || !form.expiryDate) {
      setMessage('Medicine name and expiry date are required');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        patientId: patient.patientId,
        caretakerId: user._id,
        medicineName: form.medicineName,
        expiryDate: new Date(form.expiryDate).toISOString(),
        quantity: form.quantity,
        notes: form.notes
      };

      const response = await api.post('/expiry', payload);
      
      if (response.data.success) {
        setMessage('✅ Expiry tracker added successfully!');
        setTimeout(() => {
          if (onAdded) onAdded();
          if (onClose) onClose();
        }, 1000);
      } else {
        setMessage(response.data.message || 'Failed to add expiry tracker');
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">
          Add Expiry Tracker for {patient?.name}
        </h3>
        
        {message && (
          <div className={`p-3 rounded mb-4 ${
            message.includes('✅') 
              ? 'bg-green-100 text-green-700 border border-green-200' 
              : 'bg-red-100 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Medicine Name *
            </label>
            <input
              required
              value={form.medicineName}
              onChange={e => setForm({...form, medicineName: e.target.value})}
              placeholder="e.g., Paracetamol 500mg"
              className="w-full p-2 border border-gray-300 rounded-md focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expiry Date *
            </label>
            <input
              required
              type="date"
              value={form.expiryDate}
              onChange={e => setForm({...form, expiryDate: e.target.value})}
              className="w-full p-2 border border-gray-300 rounded-md focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity
            </label>
            <input
              value={form.quantity}
              onChange={e => setForm({...form, quantity: e.target.value})}
              placeholder="e.g., 30 tablets"
              className="w-full p-2 border border-gray-300 rounded-md focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={e => setForm({...form, notes: e.target.value})}
              placeholder="Additional notes..."
              rows="3"
              className="w-full p-2 border border-gray-300 rounded-md focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:bg-orange-400"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Expiry Tracker'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}