import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function HealthTips() {
  const navigate = useNavigate();

  const [tips, setTips] = useState([
    {
      title: "Drink Water",
      description: "Drink at least 8 glasses of water daily to keep your body hydrated and active.",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/2927/2927347.png",
    },
    {
      title: "Do Yoga",
      description: "Spend 15–30 minutes daily doing yoga to improve flexibility, focus, and peace of mind.",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/415/415749.png",
    },
    {
      title: "Exercise Regularly",
      description: "Do regular workouts or walking for 30 minutes to maintain your body fitness.",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/2964/2964514.png",
    },
    {
      title: "Go for a Walk",
      description: "A short walk after meals helps digestion and keeps your mind refreshed.",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/2333/2333142.png",
    },
    {
      title: "Eat Fruits and Vegetables",
      description: "Add more fruits and veggies to your meals for vitamins, fiber, and better immunity.",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/415/415733.png",
    },
    {
      title: "Sleep Well",
      description: "Get at least 7–8 hours of sleep to help your body rest and recover.",
      imageUrl: "https://cdn-icons-png.flaticon.com/512/4149/4149677.png",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [newTip, setNewTip] = useState({ title: "", description: "", imageUrl: "" });

  const handleAddTip = (e) => {
    e.preventDefault();
    if (!newTip.title || !newTip.description) return alert("Please fill all fields!");
    setTips([...tips, newTip]);
    setNewTip({ title: "", description: "", imageUrl: "" });
    setShowForm(false);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto min-h-screen bg-green-50 rounded-xl shadow-inner">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-green-700">🌿 Health Tips</h2>
        <button
          onClick={() => navigate("/patient-dashboard")}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg shadow-sm"
        >
          ⬅️ Back to Dashboard
        </button>
      </div>

      <p className="text-gray-600 mb-8">
        Here are some simple and effective health tips to keep you energetic and healthy every day.
      </p>

      {/* Tips Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tips.map((tip, index) => (
          <div
            key={index}
            className="bg-white shadow-md rounded-2xl p-5 border border-green-200 hover:shadow-lg transition transform hover:-translate-y-1"
          >
            <img
              src={tip.imageUrl}
              alt={tip.title}
              className="w-20 h-20 mx-auto mb-3"
            />
            <h3 className="text-xl font-semibold text-green-700 text-center">
              {tip.title}
            </h3>
            <p className="text-gray-600 text-center mt-2">{tip.description}</p>
          </div>
        ))}
      </div>

      {/* Add Tip Button */}
      <div className="flex justify-center mt-10">
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 transition"
        >
          {showForm ? "Cancel" : "➕ Add More Tips"}
        </button>
      </div>

      {/* Add Tip Form */}
      {showForm && (
        <form
          onSubmit={handleAddTip}
          className="bg-white mt-6 p-6 rounded-2xl shadow-md max-w-lg mx-auto border border-green-200"
        >
          <h3 className="text-xl font-semibold text-green-700 mb-4 text-center">
            Add a New Health Tip
          </h3>
          <input
            type="text"
            placeholder="Tip Title"
            value={newTip.title}
            onChange={(e) => setNewTip({ ...newTip, title: e.target.value })}
            className="w-full border border-green-300 rounded-md p-2 mb-3 focus:ring focus:ring-green-200"
          />
          <textarea
            placeholder="Tip Description"
            value={newTip.description}
            onChange={(e) => setNewTip({ ...newTip, description: e.target.value })}
            className="w-full border border-green-300 rounded-md p-2 mb-3 focus:ring focus:ring-green-200"
          />
          <input
            type="text"
            placeholder="Image URL (optional)"
            value={newTip.imageUrl}
            onChange={(e) => setNewTip({ ...newTip, imageUrl: e.target.value })}
            className="w-full border border-green-300 rounded-md p-2 mb-4 focus:ring focus:ring-green-200"
          />
          <button
            type="submit"
            className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 transition w-full"
          >
            Add Tip
          </button>
        </form>
      )}
    </div>
  );
}
