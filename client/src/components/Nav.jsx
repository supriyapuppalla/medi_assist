import React from 'react';
import Logo from '../assets/logo.jpg';

export default function Nav() {
  return (
    <header className="header p-4 flex items-center justify-between bg-green-50 shadow-md">
      {/* Logo + Title */}
      <div className="flex items-center gap-3">
        <img
          src={Logo}
          alt="MediAssist Logo"
          className="w-10 h-10 rounded-full border-2 border-green-600 object-cover"
        />
        <h1 className="text-xl font-semibold text-green-700">MediAssist</h1>
      </div>

      {/* Right Side */}
      <div className="text-green-700 font-semibold text-lg">
        Welcome to MediAssist
      </div>
    </header>
  );
}
