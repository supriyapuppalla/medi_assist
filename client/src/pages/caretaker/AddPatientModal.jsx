import React, { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../contexts/Auth';

export default function AddPatientModal({ onClose, onAdded }) {
  const { user } = useAuth();
  const [patientEmail, setPatientEmail] = useState('');
  const [patientPassword, setPatientPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (!user?._id) {
        setError('Caretaker not logged in. Please log in again.');
        setLoading(false);
        return;
      }

      console.log('🔄 Adding patient with:', {
        caretakerId: user._id,
        patientEmail,
        patientPassword: '***' // Don't log actual password
      });

      const response = await api.post('/patients', {
        caretakerId: user._id,
        patientEmail: patientEmail.trim().toLowerCase(),
        patientPassword
      });

      console.log('✅ Add patient response:', response.data);

      if (response.data.success) {
        // Success - refresh the patient list and close modal
        if (onAdded) onAdded();
        if (onClose) onClose();
      } else {
        setError(response.data.message || 'Failed to add patient');
      }
    } catch (err) {
      console.error('💥 Add patient error:', err);
      
      // Provide specific error messages based on the error
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.code === 'ERR_NETWORK') {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError('Failed to add patient. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Add Patient to Your Care</h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            ❌ {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={submit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient Email *
            </label>
            <input
              type="email"
              placeholder="Enter patient's registered email"
              value={patientEmail}
              onChange={(e) => setPatientEmail(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:border-green-500 focus:ring-1 focus:ring-green-500"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient Password *
            </label>
            <input
              type="password"
              placeholder="Enter patient's password"
              value={patientPassword}
              onChange={(e) => setPatientPassword(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:border-green-500 focus:ring-1 focus:ring-green-500"
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">
              This verifies the patient's identity. The patient must have already registered.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-green-400 transition-colors flex items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Adding...
                </>
              ) : (
                'Add Patient'
              )}
            </button>
          </div>
        </form>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            <strong>Note:</strong> The patient must have already created an account with the patient role. You need their email and password to verify their identity.
          </p>
        </div>
      </div>
    </div>
  );
}