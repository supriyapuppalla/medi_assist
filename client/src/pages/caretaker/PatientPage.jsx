import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import {
  FaPills,
  FaCalendarAlt,
  FaClock,
  FaExclamationTriangle,
  FaArrowLeft,
  FaTrash,
  FaPlus,
  FaEye,
  FaEyeSlash
} from "react-icons/fa";
import AddMedicineModal from "./AddMedicineModal";
import AddAppointmentModal from "./AddAppointmentModal";
import AddExpiryModal from "./AddExpiryModal";

export default function PatientPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [expiryItems, setExpiryItems] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [showMedicineModal, setShowMedicineModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showExpiryModal, setShowExpiryModal] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [showAppointments, setShowAppointments] = useState(false);
  const [showExpiry, setShowExpiry] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        setLoading(true);
        setError('');
        
        console.log('🔄 Fetching patient data for ID:', id);
        
        // METHOD 1: Get patient by relationship ID
        try {
          const patientRes = await api.get(`/patients/${id}`);
          console.log('📋 Patient API response:', patientRes.data);
          
          if (patientRes.data.success) {
            const patientData = patientRes.data.patient;
            console.log('✅ Patient data received:', patientData);
            
            // Ensure patient has all required fields
            const completePatient = {
              _id: patientData._id || id,
              patientId: patientData.patientId || patientData._id, // Fallback to _id if patientId missing
              name: patientData.name || 'Unknown Patient',
              email: patientData.email || 'Unknown Email',
              caretakerId: patientData.caretakerId
            };
            
            setPatient(completePatient);
            
            // Use patientId for data fetching, fallback to _id if needed
            const dataPatientId = completePatient.patientId;
            console.log('📊 Using patientId for data fetching:', dataPatientId);
            
            // Fetch all data for this patient
            await Promise.all([
              fetchReminders(dataPatientId),
              fetchAppointments(dataPatientId),
              fetchExpiryItems(dataPatientId),
              fetchEmergencies(dataPatientId)
            ]);
            
            return; // Success!
          } else {
            console.log('❌ Patient API returned success: false');
            // Continue to fallback
          }
        } catch (apiErr) {
          console.log('❌ Patient API call failed:', apiErr.message);
          // Continue to fallback methods
        }

        // METHOD 2: Try to get from all patients list (fallback)
        try {
          console.log('🔄 Trying fallback method - getting all patients...');
          const currentUser = JSON.parse(localStorage.getItem('medi_user') || '{}');
          const caretakerId = currentUser.user?._id || currentUser._id;
          
          if (caretakerId) {
            const allPatientsRes = await api.get(`/patients?caretakerId=${caretakerId}`);
            console.log('📋 All patients response:', allPatientsRes.data);
            
            if (allPatientsRes.data.success && allPatientsRes.data.patients) {
              const foundPatient = allPatientsRes.data.patients.find(p => p._id === id);
              console.log('🔍 Found patient in list:', foundPatient);
              
              if (foundPatient) {
                // Create complete patient object from the list
                const completePatient = {
                  _id: foundPatient._id,
                  patientId: foundPatient.patientId || foundPatient._id, // Fallback to _id
                  name: foundPatient.name,
                  email: foundPatient.email,
                  caretakerId: foundPatient.caretakerId
                };
                
                console.log('✅ Using basic patient data:', completePatient);
                setPatient(completePatient);
                
                // Use patientId for data fetching, fallback to _id if needed
                const dataPatientId = completePatient.patientId;
                
                // Try to fetch data using patientId
                await Promise.all([
                  fetchReminders(dataPatientId),
                  fetchAppointments(dataPatientId),
                  fetchExpiryItems(dataPatientId),
                  fetchEmergencies(dataPatientId)
                ]);
                
                return;
              } else {
                console.log('❌ Patient not found in all patients list');
                setError(`Patient with ID ${id} not found in your patient list. The patient may have been removed.`);
              }
            }
          } else {
            setError('Unable to identify caretaker. Please log in again.');
          }
        } catch (fallbackErr) {
          console.log('❌ Fallback method failed:', fallbackErr.message);
          setError('Failed to load patient data from server.');
        }

      } catch (err) {
        console.error("💥 Patient page fetch error:", err);
        setError('Failed to load patient details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    const fetchReminders = async (patientId) => {
      try {
        console.log('💊 Fetching reminders for patient:', patientId);
        const res = await api.get(`/reminders?patientId=${patientId}`);
        console.log('📋 Reminders found:', res.data.reminders?.length || 0);
        setReminders(res.data.reminders || []);
      } catch (err) {
        console.error('Error fetching reminders:', err);
        setReminders([]);
      }
    };

    const fetchAppointments = async (patientId) => {
      try {
        const res = await api.get(`/appointments?patientId=${patientId}`);
        console.log('📅 Appointments found:', res.data.appointments?.length || 0);
        setAppointments(res.data.appointments || []);
      } catch (err) {
        console.error('Error fetching appointments:', err);
        setAppointments([]);
      }
    };

    const fetchExpiryItems = async (patientId) => {
      try {
        const res = await api.get(`/expiry?patientId=${patientId}`);
        console.log('📆 Expiry items found:', res.data.expiry?.length || 0);
        setExpiryItems(res.data.expiry || []);
      } catch (err) {
        console.error('Error fetching expiry items:', err);
        setExpiryItems([]);
      }
    };

    const fetchEmergencies = async (patientId) => {
      try {
        const res = await api.get(`/emergency?patientId=${patientId}`);
        console.log('🚨 Emergencies found:', res.data.emergencies?.length || 0);
        setEmergencies(res.data.emergencies || []);
      } catch (err) {
        console.error('Error fetching emergencies:', err);
        setEmergencies([]);
      }
    };

    fetchPatientData();
  }, [id]);

  const refreshData = async () => {
    if (patient?.patientId) {
      try {
        setError('');
        const [remindersRes, appointmentsRes, expiryRes, emergenciesRes] = await Promise.all([
          api.get(`/reminders?patientId=${patient.patientId}`),
          api.get(`/appointments?patientId=${patient.patientId}`),
          api.get(`/expiry?patientId=${patient.patientId}`),
          api.get(`/emergency?patientId=${patient.patientId}`)
        ]);
        
        setReminders(remindersRes.data.reminders || []);
        setAppointments(appointmentsRes.data.appointments || []);
        setExpiryItems(expiryRes.data.expiry || []);
        setEmergencies(emergenciesRes.data.emergencies || []);
      } catch (err) {
        console.error('Error refreshing data:', err);
        setError('Failed to refresh data');
      }
    }
  };

  const deleteReminder = async (reminderId) => {
    if (!window.confirm('Are you sure you want to delete this medicine reminder?')) return;
    try {
      const response = await api.delete(`/reminders/${reminderId}`);
      if (response.data.success) {
        setReminders(reminders.filter(r => r._id !== reminderId));
      } else {
        alert('Failed to delete reminder: ' + response.data.message);
      }
    } catch (err) {
      console.error('Delete reminder error:', err);
      alert('Failed to delete reminder: ' + (err.response?.data?.message || err.message));
    }
  };

  const deleteAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return;
    try {
      const response = await api.delete(`/appointments/${appointmentId}`);
      if (response.data.success) {
        setAppointments(appointments.filter(a => a._id !== appointmentId));
      } else {
        alert('Failed to delete appointment: ' + response.data.message);
      }
    } catch (err) {
      console.error('Delete appointment error:', err);
      alert('Failed to delete appointment: ' + (err.response?.data?.message || err.message));
    }
  };

  const deleteExpiry = async (expiryId) => {
    if (!window.confirm('Are you sure you want to delete this expiry tracker?')) return;
    try {
      const response = await api.delete(`/expiry/${expiryId}`);
      if (response.data.success) {
        setExpiryItems(expiryItems.filter(e => e._id !== expiryId));
      } else {
        alert('Failed to delete expiry tracker: ' + response.data.message);
      }
    } catch (err) {
      console.error('Delete expiry error:', err);
      alert('Failed to delete expiry tracker: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-600">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
        <p className="text-lg font-medium">Loading patient details...</p>
        <p className="text-sm text-gray-500">ID: {id}</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-600">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Patient Not Found</h2>
          <p className="text-gray-600 mb-4 max-w-md">
            {error || 'The patient you are looking for could not be found.'}
          </p>
          <p className="text-sm text-gray-500 mb-6">Patient ID: {id}</p>
          <div className="flex gap-4">
            <button 
              onClick={() => navigate('/caretaker-dashboard')}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Back to Dashboard
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/caretaker-dashboard')}
              className="flex items-center text-green-700 hover:text-green-900 font-semibold mr-6"
            >
              <FaArrowLeft className="mr-2" />
              Back to Dashboard
            </button>
            <div>
              <h1 className="text-3xl font-bold text-green-700">{patient.name}</h1>
              <p className="text-gray-600">{patient.email}</p>
              <p className="text-sm text-gray-500">Patient ID: {patient.patientId}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={refreshData}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-6">
            ⚠️ {error}
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div 
            onClick={() => setShowMedicineModal(true)} 
            className="cursor-pointer bg-white border-2 border-green-200 p-6 rounded-xl hover:bg-green-50 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div>
                <FaPills className="text-green-600 text-2xl mb-2" />
                <h3 className="font-semibold text-gray-800">Add Medicine</h3>
                <p className="text-sm text-gray-600">Create medicine reminders</p>
                <p className="text-xs text-green-600 mt-1">
                  {reminders.length} reminder{reminders.length !== 1 ? 's' : ''} added
                </p>
              </div>
              <FaPlus className="text-green-600 group-hover:scale-110 transition-transform" />
            </div>
          </div>

          <div 
            onClick={() => setShowAppointmentModal(true)} 
            className="cursor-pointer bg-white border-2 border-blue-200 p-6 rounded-xl hover:bg-blue-50 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div>
                <FaCalendarAlt className="text-blue-600 text-2xl mb-2" />
                <h3 className="font-semibold text-gray-800">Add Appointment</h3>
                <p className="text-sm text-gray-600">Schedule doctor visits</p>
                <p className="text-xs text-blue-600 mt-1">
                  {appointments.length} appointment{appointments.length !== 1 ? 's' : ''} scheduled
                </p>
              </div>
              <FaPlus className="text-blue-600 group-hover:scale-110 transition-transform" />
            </div>
          </div>

          <div 
            onClick={() => setShowExpiryModal(true)} 
            className="cursor-pointer bg-white border-2 border-orange-200 p-6 rounded-xl hover:bg-orange-50 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div>
                <FaClock className="text-orange-600 text-2xl mb-2" />
                <h3 className="font-semibold text-gray-800">Add Expiry</h3>
                <p className="text-sm text-gray-600">Track medicine expiry</p>
                <p className="text-xs text-orange-600 mt-1">
                  {expiryItems.length} item{expiryItems.length !== 1 ? 's' : ''} tracked
                </p>
              </div>
              <FaPlus className="text-orange-600 group-hover:scale-110 transition-transform" />
            </div>
          </div>

          {/* Emergency Requests Card */}
          <div className="bg-white border-2 border-red-200 p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <FaExclamationTriangle className="text-red-600 text-2xl mb-2" />
                <h3 className="font-semibold text-gray-800">Emergency Alerts</h3>
                <p className="text-sm text-gray-600">Recent emergency requests</p>
              </div>
              <div className={`px-2 py-1 rounded text-sm font-semibold ${
                emergencies.length > 0 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
              }`}>
                {emergencies.length}
              </div>
            </div>
            
            {emergencies.length === 0 ? (
              <p className="text-gray-500 text-sm">No emergency requests</p>
            ) : (
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {emergencies.slice(0, 5).map((emergency, index) => (
                  <div key={emergency._id} className="text-xs text-gray-600 p-2 bg-red-50 rounded">
                    <div className="font-medium">Alert {index + 1}</div>
                    <div>{new Date(emergency.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* View Lists Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            View Added Items
          </h2>
          
          <div className="grid md:grid-cols-3 gap-4">
            {/* Medicine Reminders Toggle */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <FaPills className="text-green-600" />
                    Medicine Reminders
                  </h3>
                  <p className="text-sm text-gray-600">{reminders.length} items</p>
                </div>
                <button
                  onClick={() => setShowReminders(!showReminders)}
                  className="flex items-center gap-2 bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 text-sm"
                >
                  {showReminders ? <FaEyeSlash /> : <FaEye />}
                  {showReminders ? 'Hide' : 'View'}
                </button>
              </div>
            </div>

            {/* Appointments Toggle */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <FaCalendarAlt className="text-blue-600" />
                    Appointments
                  </h3>
                  <p className="text-sm text-gray-600">{appointments.length} items</p>
                </div>
                <button
                  onClick={() => setShowAppointments(!showAppointments)}
                  className="flex items-center gap-2 bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 text-sm"
                >
                  {showAppointments ? <FaEyeSlash /> : <FaEye />}
                  {showAppointments ? 'Hide' : 'View'}
                </button>
              </div>
            </div>

            {/* Expiry Tracker Toggle */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <FaClock className="text-orange-600" />
                    Expiry Tracker
                  </h3>
                  <p className="text-sm text-gray-600">{expiryItems.length} items</p>
                </div>
                <button
                  onClick={() => setShowExpiry(!showExpiry)}
                  className="flex items-center gap-2 bg-orange-600 text-white px-3 py-2 rounded hover:bg-orange-700 text-sm"
                >
                  {showExpiry ? <FaEyeSlash /> : <FaEye />}
                  {showExpiry ? 'Hide' : 'View'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Medicine Reminders Section - Only show when toggled */}
        {showReminders && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Medicine Reminders ({reminders.length})
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowMedicineModal(true)}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  <FaPlus /> Add Medicine
                </button>
                <button
                  onClick={() => setShowReminders(false)}
                  className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                >
                  <FaEyeSlash /> Hide
                </button>
              </div>
            </div>

            {reminders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FaPills className="text-4xl mx-auto mb-3 opacity-50" />
                <p>No medicine reminders added yet</p>
                <p className="text-sm mt-1">Click "Add Medicine" to create reminders</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {reminders.map((reminder) => (
                  <div key={reminder._id} className="flex justify-between items-center p-4 border rounded-lg bg-green-50">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{reminder.name}</h4>
                      <div className="text-sm text-gray-600">
                        <span>Dosage: {reminder.dosage || 'N/A'}</span>
                        <span className="mx-2">•</span>
                        <span>Time: {new Date(reminder.time).toLocaleString()}</span>
                      </div>
                      {reminder.notes && (
                        <p className="text-sm text-gray-500 mt-1">Notes: {reminder.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteReminder(reminder._id)}
                      className="text-red-600 hover:text-red-800 p-2 ml-4"
                      title="Delete reminder"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Appointments Section - Only show when toggled */}
        {showAppointments && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Appointments ({appointments.length})
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowAppointmentModal(true)}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  <FaPlus /> Add Appointment
                </button>
                <button
                  onClick={() => setShowAppointments(false)}
                  className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                >
                  <FaEyeSlash /> Hide
                </button>
              </div>
            </div>

            {appointments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FaCalendarAlt className="text-4xl mx-auto mb-3 opacity-50" />
                <p>No appointments scheduled yet</p>
                <p className="text-sm mt-1">Click "Add Appointment" to schedule visits</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {appointments.map((appointment) => (
                  <div key={appointment._id} className="flex justify-between items-center p-4 border rounded-lg bg-blue-50">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">Dr. {appointment.doctor}</h4>
                      <div className="text-sm text-gray-600">
                        <span>Date: {new Date(appointment.date).toLocaleDateString()}</span>
                        <span className="mx-2">•</span>
                        <span>Time: {new Date(appointment.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      {appointment.notes && (
                        <p className="text-sm text-gray-500 mt-1">Notes: {appointment.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteAppointment(appointment._id)}
                      className="text-red-600 hover:text-red-800 p-2 ml-4"
                      title="Delete appointment"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Expiry Tracker Section - Only show when toggled */}
        {showExpiry && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Expiry Tracker ({expiryItems.length})
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowExpiryModal(true)}
                  className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
                >
                  <FaPlus /> Add Expiry
                </button>
                <button
                  onClick={() => setShowExpiry(false)}
                  className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                >
                  <FaEyeSlash /> Hide
                </button>
              </div>
            </div>

            {expiryItems.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FaClock className="text-4xl mx-auto mb-3 opacity-50" />
                <p>No expiry items tracked yet</p>
                <p className="text-sm mt-1">Click "Add Expiry" to track medicine expiry</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {expiryItems.map((item) => (
                  <div key={item._id} className="flex justify-between items-center p-4 border rounded-lg bg-orange-50">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{item.medicineName}</h4>
                      <div className="text-sm text-gray-600">
                        <span>Expires: {new Date(item.expiryDate).toLocaleDateString()}</span>
                        <span className="mx-2">•</span>
                        <span>Quantity: {item.quantity}</span>
                      </div>
                      {item.notes && (
                        <p className="text-sm text-gray-500 mt-1">Notes: {item.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteExpiry(item._id)}
                      className="text-red-600 hover:text-red-800 p-2 ml-4"
                      title="Delete expiry tracker"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Modals */}
        {showMedicineModal && (
          <AddMedicineModal
            patient={patient}
            onClose={() => setShowMedicineModal(false)}
            onAdded={() => {
              refreshData();
              setShowReminders(true); // Auto-show reminders after adding
            }}
          />
        )}

        {showAppointmentModal && (
          <AddAppointmentModal
            patient={patient}
            onClose={() => setShowAppointmentModal(false)}
            onAdded={() => {
              refreshData();
              setShowAppointments(true); // Auto-show appointments after adding
            }}
          />
        )}

        {showExpiryModal && (
          <AddExpiryModal
            patient={patient}
            onClose={() => setShowExpiryModal(false)}
            onAdded={() => {
              refreshData();
              setShowExpiry(true); // Auto-show expiry after adding
            }}
          />
        )}
      </div>
    </div>
  );
}