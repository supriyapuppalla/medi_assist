import React, { useState, useEffect } from "react";
import api from "../../services/api";
import AddMedicineModal from "./AddMedicineModal";
import AddAppointmentModal from "./AddAppointmentModal";
import AddExpiryModal from "./AddExpiryModal";
import SendEmergencyModal from "./SendEmergencyModal";

export default function PatientActionsModal({ patient, onClose }) {
  const [medicines, setMedicines] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [expiryList, setExpiryList] = useState([]);
  const [emergencies, setEmergencies] = useState([]);

  const [showAddMedicine, setShowAddMedicine] = useState(false);
  const [showAddAppointment, setShowAddAppointment] = useState(false);
  const [showAddExpiry, setShowAddExpiry] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);

  const fetchAll = async () => {
    if (!patient?.id) return;
    try {
      const [meds, apps, exps, ems] = await Promise.allSettled([
        api.get(`/reminders?patientId=${patient.id}`),
        api.get(`/appointments?patientId=${patient.id}`),
        api.get(`/expiry?patientId=${patient.id}`),
        api.get(`/emergency?patientId=${patient.id}`)
      ]);

      if (meds.status === "fulfilled") setMedicines(meds.value.data?.reminders || []);
      if (apps.status === "fulfilled") setAppointments(apps.value.data?.appointments || []);
      if (exps.status === "fulfilled") setExpiryList(exps.value.data?.expiry || []);
      if (ems.status === "fulfilled") setEmergencies((ems.value.data?.emergency || []).slice(-10).reverse());
    } catch (err) {
      console.error("PatientActionsModal fetch error:", err);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [patient]);

  const handleAddMedicine = async () => {
    await fetchAll();
    setShowAddMedicine(false);
  };

  return (
    <div className="p-4 max-w-md mx-auto bg-white shadow-lg rounded-2xl">
      <h2 className="text-2xl font-bold text-green-700 text-center mb-4">
        {patient?.name || "Unknown"} - Actions
      </h2>

      <button
        onClick={() => setShowAddMedicine(true)}
        className="w-full bg-green-600 text-white font-semibold py-2 rounded-xl mb-2"
      >
        Add Reminder
      </button>

      <button
        onClick={() => setShowAddAppointment(true)}
        className="w-full bg-green-600 text-white font-semibold py-2 rounded-xl mb-2"
      >
        Add Appointment
      </button>

      <button
        onClick={() => setShowAddExpiry(true)}
        className="w-full bg-green-600 text-white font-semibold py-2 rounded-xl mb-2"
      >
        Add Expiry
      </button>

      <button
        onClick={() => setShowEmergency(true)}
        className="w-full bg-red-600 text-white font-semibold py-2 rounded-xl mb-2"
      >
        Send Emergency Alert
      </button>

      {showAddMedicine && (
        <AddMedicineModal
          patient={patient}
          onClose={handleAddMedicine}
        />
      )}
      {showAddAppointment && (
        <AddAppointmentModal
          patient={patient}
          onClose={() => {
            setShowAddAppointment(false);
            fetchAll();
          }}
        />
      )}
      {showAddExpiry && (
        <AddExpiryModal
          patient={patient}
          onClose={() => {
            setShowAddExpiry(false);
            fetchAll();
          }}
        />
      )}
      {showEmergency && (
        <SendEmergencyModal
          patient={patient}
          onClose={() => {
            setShowEmergency(false);
            fetchAll();
          }}
        />
      )}
    </div>
  );
}
