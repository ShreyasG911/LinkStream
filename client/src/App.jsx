import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Watch from './pages/Watch';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-dark-900 text-slate-100 selection:bg-neon-cyan selection:text-black overflow-x-hidden w-full max-w-full relative">
      <Navbar />
      <main className="flex-grow overflow-x-hidden w-full max-w-full relative">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/watch" element={<Watch />} />
          <Route path="/watch/:encodedUrl" element={<Watch />} />
        </Routes>
      </main>
      <footer className="py-8 text-center text-xs text-slate-500 border-t border-white/[0.05] bg-black/40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-400">LinkStream</span>
            <span>&bull;</span>
            <span>Zero Database &bull; Zero Storage &bull; Pure Streaming</span>
          </div>
          <div className="text-slate-400">
            Built with React, Tailwind CSS & HTML5 Video APIs
          </div>
        </div>
      </footer>
    </div>
  );
}
