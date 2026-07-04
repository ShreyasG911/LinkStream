import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Play, Info, Sparkles, X, Film, ShieldCheck, Zap, Database } from 'lucide-react';

export default function Navbar() {
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-dark-900/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-neon-cyan via-neon-blue to-neon-purple p-[2px] shadow-[0_0_15px_rgba(0,242,254,0.3)] group-hover:shadow-[0_0_25px_rgba(0,242,254,0.5)] transition-all duration-300">
              <div className="w-full h-full bg-dark-900 rounded-[10px] flex items-center justify-center">
                <Play className="w-5 h-5 text-neon-cyan fill-neon-cyan ml-0.5 group-hover:scale-110 transition-transform duration-300" />
              </div>
            </div>
            <div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Link<span className="bg-gradient-to-r from-neon-cyan to-neon-blue bg-clip-text text-transparent">Stream</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded-full bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20">
                Lite
              </span>
            </div>
          </Link>

          {/* Nav Actions */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center justify-center p-2 sm:px-3.5 sm:py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-sm font-medium transition-all duration-200"
              title="How It Works"
            >
              <Info className="w-4 h-4 text-neon-cyan shrink-0" />
              <span className="hidden sm:inline ml-1.5">How It Works</span>
            </button>

            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-all duration-200 shrink-0"
              title="GitHub Repository"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </a>

            {location.pathname !== '/' && (
              <Link
                to="/"
                className="btn-primary py-1.5 px-3 sm:py-2 sm:px-4 text-xs sm:text-sm font-semibold shadow-[0_0_15px_rgba(0,242,254,0.3)] shrink-0 flex items-center gap-1 sm:gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>New Stream</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* How It Works Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-lg glass-panel rounded-2xl p-6 sm:p-8 border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
            
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20">
                <Film className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">How LinkStream Works</h3>
                <p className="text-sm text-slate-400">Zero database. Zero storage. Pure streaming.</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-red-400 font-bold text-lg">❌</span>
                <div>
                  <h4 className="font-semibold text-white text-sm">No Login & No Database</h4>
                  <p className="text-xs text-slate-400 mt-0.5">We don't store your URLs in MongoDB or any SQL database. Your privacy is 100% guaranteed.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-red-400 font-bold text-lg">❌</span>
                <div>
                  <h4 className="font-semibold text-white text-sm">No Video Uploads Required</h4>
                  <p className="text-xs text-slate-400 mt-0.5">No waiting for gigabytes to upload. We stream directly from Cloudinary, S3, Firebase, or direct links.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-emerald-400 font-bold text-lg">⚡</span>
                <div>
                  <h4 className="font-semibold text-white text-sm">Base64 & URL Parameter Routing</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Video URLs are passed dynamically via query parameters (`?url=...`) or Base64 encoded path segments for ultra-clean links.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/5">
                <span className="text-neon-cyan font-bold text-lg">🛡️</span>
                <div>
                  <h4 className="font-semibold text-white text-sm">Built-in CORS Proxy</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Encounter a strict CORS error? Toggle our lightweight proxy server to bypass browser restrictions instantly.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-full btn-primary py-3 font-bold"
            >
              Got It, Let's Stream! 🚀
            </button>
          </div>
        </div>
      )}
    </>
  );
}
