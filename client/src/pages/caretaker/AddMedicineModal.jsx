import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/Auth';

export default function AddMedicineModal({ patient, onClose, onAdded }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ 
    name: '', 
    dosage: '', 
    date: '',
    time: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    console.log('Patient data:', patient);
    console.log('User data:', user);

    if (!patient?.patientId) {
      setMessage('Patient information is missing');
      setLoading(false);
      return;
    }

    if (!user?._id) {
      setMessage('Caretaker not logged in properly');
      setLoading(false);
      return;
    }

    if (!form.name || !form.date || !form.time) {
      setMessage('Medicine name, date, and time are required');
      setLoading(false);
      return;
    }

    try {
      // Combine date and time
      const dateTime = new Date(`${form.date}T${form.time}`);
      
      const payload = {
        patientId: patient.patientId,
        caretakerId: user._id,
        name: form.name,
        dosage: form.dosage,
        time: dateTime.toISOString(),
        notes: form.notes
      };

      console.log('Sending medicine payload:', payload);

      const response = await api.post('/reminders', payload);
      
      if (response.data.success) {
        setMessage('✅ Medicine reminder added successfully!');
        setTimeout(() => {
          if (onAdded) onAdded();
          if (onClose) onClose();
        }, 1000);
      } else {
        setMessage(response.data.message || 'Failed to add medicine');
      }
    } catch (err) {
      console.error('Add medicine error:', err);
      setMessage(err.response?.data?.message || 'Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">
          Add Medicine for {patient?.name}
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
              value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              placeholder="e.g., Paracetamol 500mg"
              className="w-full p-2 border border-gray-300 rounded-md focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dosage
            </label>
            <input
              value={form.dosage}
              onChange={e => setForm({...form, dosage: e.target.value})}
              placeholder="e.g., 1 tablet"
              className="w-full p-2 border border-gray-300 rounded-md focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <input
                required
                type="date"
                value={form.date}
                onChange={e => setForm({...form, date: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-md focus:border-green-500 focus:ring-1 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time *
              </label>
              <input
                required
                type="time"
                value={form.time}
                onChange={e => setForm({...form, time: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-md focus:border-green-500 focus:ring-1 focus:ring-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={e => setForm({...form, notes: e.target.value})}
              placeholder="Additional instructions..."
              rows="3"
              className="w-full p-2 border border-gray-300 rounded-md focus:border-green-500 focus:ring-1 focus:ring-green-500"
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
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-green-400"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}