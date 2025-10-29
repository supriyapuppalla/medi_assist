import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import Logo from '../assets/logo.jpg';

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'patient' });
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState(false);

  
  async function submit(e){
    e.preventDefault();
    setErr('');
    try {
      const res = await api.post('/auth/register', form);
      // Axios returns data in res.data
      const data = res.data;
      if (!data || !data.success) {
        setErr(data?.message || 'Account creation failed. Please try with different credentials.');
        return;
      }
      setSuccess(true);
    } catch (err) {
      console.error('Register error', err);
      const msg = err.response?.data?.message || err.message || 'Registration failed';
      setErr(msg);
    }
  }
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
  
      if (response.ok) {
        alert("Account created successfully! You can now log in.");
        navigate("/login-selection");
      } else {
        alert("Please try with different credentials.");
      }
    } catch (er) {
      console.error(er);
      alert("Registration failed. Please try again.");
    }
  };
  

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="max-w-md w-full p-8 bg-white shadow-lg rounded-xl">
        {/* Logo + Title */}
        <div className="flex items-center mb-6">
          <img src={Logo} alt="MediAssist Logo" className="h-10 w-10 rounded-full mr-3" />
          <h2 className="text-2xl font-bold text-green-700">
            {success ? 'Success!' : 'Create Account'}
          </h2>
        </div>

        {/* Success message */}
        {success && (
          <div className="bg-green-100 text-green-800 p-4 rounded-md mb-4 flex items-center justify-between">
            <span>Account created successfully!</span>
            <button
              onClick={() => nav('/')}
              className="text-green-600 font-bold text-lg hover:text-green-800 transition"
            >
              ← Back to Login
            </button>
          </div>
        )}

        {/* Error message */}
        {err && !success && <div className="text-red-600 mb-4">{err}</div>}

        {!success && (
          <form onSubmit={submit} className="space-y-4">
            <input
              value={form.name}
              onChange={e=>setForm({...form, name:e.target.value})}
              placeholder="Full name"
              className="w-full p-3 rounded-md border border-gray-300 focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />
            <input
              value={form.email}
              onChange={e=>setForm({...form, email:e.target.value})}
              placeholder="Email"
              className="w-full p-3 rounded-md border border-gray-300 focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />
            <input
              value={form.password}
              onChange={e=>setForm({...form, password:e.target.value})}
              placeholder="Password"
              type="password"
              className="w-full p-3 rounded-md border border-gray-300 focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />

            {/* Role Selection */}
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  value="patient"
                  checked={form.role === 'patient'}
                  onChange={e => setForm({...form, role: e.target.value})}
                  className="accent-green-600"
                />
                <span>Patient</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  value="caretaker"
                  checked={form.role === 'caretaker'}
                  onChange={e => setForm({...form, role: e.target.value})}
                  className="accent-green-600"
                />
                <span>Caretaker</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition"
            >
              Create Account
            </button>
          </form>
        )}

        {!success && (
          <p className="mt-6 text-center text-gray-600">
            Already have an account?{' '}
            <a href="/" className="text-green-600 font-medium hover:underline">
              Login
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
