import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Smartphone } from 'lucide-react';

const Navbar = () => {
  return (
    <>
      {/* Top Bar */}
      <div className="bg-white border-b border-orange-200 text-sm py-2 px-4 flex justify-between items-center text-gray-700">
        {/* Removed left section */}
        {/* Logo and Mandal Title */}
        <Link to="/" className="flex-1 text-center flex items-center justify-center gap-3 hover:opacity-95 transition-opacity">
          <img src="/shri_saibhajan_logo.png" alt="श्री साईभजन" className="h-12 md:h-15 w-auto object-contain" />
          <h1 className="text-lg md:text-2xl font-black text-orange-600 tracking-wide">
            सांस्कृतिक मंडळ, भांडुप
          </h1>
        </Link>

        <div className="flex items-center gap-4 mr-4">
           <Link to="/register" className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-1.5 rounded-full font-medium transition-colors shadow-sm">
            <span className="hidden md:inline">Padayatra</span> Registration
          </Link>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-orange-600 text-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <ul className="flex flex-wrap justify-center space-x-1 md:space-x-8 text-sm md:text-base py-3">
            <li><Link to="/" className="px-3 py-2 rounded-md hover:bg-orange-700 transition-colors">Home</Link></li>
            <li><Link to="/about" className="px-3 py-2 rounded-md hover:bg-orange-700 transition-colors">About Us</Link></li>
            <li><Link to="/activities" className="px-3 py-2 rounded-md hover:bg-orange-700 transition-colors">Activities</Link></li>
            <li><Link to="/register" className="px-3 py-2 rounded-md hover:bg-orange-700 transition-colors">Padayatra</Link></li>
            <li><Link to="/gallery" className="px-3 py-2 rounded-md hover:bg-orange-700 transition-colors">Gallery</Link></li>
            <li><Link to="/contact" className="px-3 py-2 rounded-md hover:bg-orange-700 transition-colors">Contact Us</Link></li>
          </ul>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
