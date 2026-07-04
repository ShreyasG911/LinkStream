import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHistory, clearHistory, removeFromHistory } from '../utils/history';
import { Play, Sparkles, Shield, Zap, Film, ArrowRight, CheckCircle2, AlertCircle, Cpu, Globe, Lock, Clock, Trash2, X, History } from 'lucide-react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const handleRemoveItem = (e, itemUrl) => {
    e.stopPropagation();
    const updated = removeFromHistory(itemUrl);
    setHistory(updated);
  };

  const handlePlay = (e, customUrl = null) => {
    if (e) e.preventDefault();
    const targetUrl = customUrl || url.trim();

    if (!targetUrl) {
      setError('Please paste a video URL first.');
      return;
    }

    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      setError('URL must start with http:// or https://');
      return;
    }

    setError('');
    // Navigate to watch page with encoded URL parameter
    navigate(`/watch?url=${encodeURIComponent(targetUrl)}`);
  };

  const sampleStreams = [
    {
      title: 'Cloudinary Sample',
      format: 'MP4 / Direct',
      url: 'https://res.cloudinary.com/demo/video/upload/sample.mp4',
      badge: 'Cloudinary',
      color: 'from-blue-500/20 to-cyan-500/20 text-cyan-400 border-cyan-500/30'
    },
    {
      title: 'Big Buck Bunny',
      format: 'MP4 / 60fps',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      badge: 'Direct Link',
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30'
    },
    {
      title: 'Apple HLS Stream',
      format: 'HLS (.m3u8)',
      url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
      badge: 'Adaptive HLS',
      color: 'from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30'
    },
    {
      title: 'Tears of Steel',
      format: 'DASH (.mpd)',
      url: 'https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd',
      badge: 'DASH Stream',
      color: 'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30'
    }
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-12 overflow-x-hidden w-full max-w-full relative">
      
      {/* Hero Section */}
      <div className="max-w-4xl mx-auto text-center relative w-full">
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 sm:w-96 sm:h-96 bg-neon-cyan/15 rounded-full blur-[100px] sm:blur-[120px] pointer-events-none"></div>
        <div className="absolute top-1/3 left-1/3 w-60 h-60 sm:w-80 sm:h-80 bg-neon-purple/15 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none"></div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs sm:text-sm font-semibold text-slate-300 mb-6 shadow-lg animate-fadeIn">
          <Sparkles className="w-4 h-4 text-neon-cyan animate-pulse" />
          <span>Stream Any Video URL Instantly</span>
        </div>

        <h1 className="text-3xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white mb-4 sm:mb-6 leading-tight">
          Stream Videos Without <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-neon-cyan via-neon-blue to-neon-purple bg-clip-text text-transparent">
            Storing A Single Byte.
          </span>
        </h1>

        <p className="text-sm sm:text-xl text-slate-300 max-w-2xl mx-auto mb-8 sm:mb-10 font-normal leading-relaxed px-2">
          A lightweight web application that plays videos directly from your URL. 
          No database, no video uploads, no login required. Just pure streaming.
        </p>

        {/* Core Guarantees Banner */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-6 text-xs sm:text-sm font-bold text-slate-300 mb-10 sm:mb-12 px-2">
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-dark-800/80 border border-white/10">
            <span className="text-red-400">❌</span> No Login
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-dark-800/80 border border-white/10">
            <span className="text-red-400">❌</span> No Database
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-dark-800/80 border border-white/10">
            <span className="text-red-400">❌</span> No Video Upload
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-dark-800/80 border border-white/10">
            <span className="text-emerald-400">⚡</span> Instant Play
          </span>
        </div>

        {/* Input Card */}
        <div className="max-w-2xl mx-auto glass-panel rounded-2xl p-4 sm:p-6 mb-12 relative z-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] w-full">
          <form onSubmit={handlePlay} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow min-w-0">
              <input
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Paste video URL here (e.g., https://.../video.mp4 or .m3u8)"
                className="w-full glass-input text-xs sm:text-base pr-12 focus:shadow-[0_0_20px_rgba(0,242,254,0.2)]"
              />
              {url && (
                <button
                  type="button"
                  onClick={() => setUrl('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs px-2 py-1 rounded bg-white/10"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary py-3.5 px-8 text-base font-bold shrink-0 shadow-[0_0_25px_rgba(0,242,254,0.3)] hover:shadow-[0_0_35px_rgba(0,242,254,0.6)] w-full sm:w-auto"
            >
              <Play className="w-5 h-5 fill-dark-900 shrink-0" />
              <span>Play Stream</span>
            </button>
          </form>

          {error && (
            <div className="mt-3 flex items-center gap-2 text-red-400 text-xs sm:text-sm font-medium px-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500 px-1">
            <span>Supports MP4, WebM, Apple HLS (.m3u8), and DASH (.mpd)</span>
            <span className="hidden sm:inline">Press Enter ↵ to stream</span>
          </div>
        </div>

        {/* Local Watch History Section */}
        {history.length > 0 && (
          <div className="max-w-3xl mx-auto mb-16 animate-fadeIn w-full">
            <div className="flex items-center justify-between mb-4 px-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-neon-cyan uppercase tracking-wider">
                <History className="w-4 h-4 shrink-0" />
                <span>Your Recent Streams</span>
              </div>
              <button
                onClick={handleClearHistory}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-medium transition-colors shrink-0"
                title="Clear all local watch history"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            </div>

            <div className="space-y-2.5 w-full">
              {history.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => handlePlay(null, item.url)}
                  className="glass-card p-3.5 sm:p-4 rounded-xl flex items-center justify-between gap-3 sm:gap-4 cursor-pointer group hover:bg-white/[0.06] hover:scale-[1.005] transition-all duration-200 w-full min-w-0"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0 group-hover:bg-neon-cyan group-hover:text-dark-900 group-hover:border-neon-cyan transition-all">
                      <Play className="w-4 h-4 fill-current ml-0.5 shrink-0" />
                    </div>
                    <div className="min-w-0 flex-1 text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10 shrink-0">
                          {item.domain}
                        </span>
                        <span className="text-[11px] text-neon-cyan font-medium shrink-0">
                          {item.streamType}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-white truncate w-full group-hover:text-neon-cyan transition-colors" title={item.url}>
                        {item.url}
                      </p>
                      {item.currentTime > 5 && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Resumed around {Math.floor(item.currentTime / 60)}:{Math.floor(item.currentTime % 60) < 10 ? '0' : ''}{Math.floor(item.currentTime % 60)}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={(e) => handleRemoveItem(e, item.url)}
                    className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-white/5 transition-colors shrink-0 ml-1"
                    title="Remove from history"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Test Streams */}
        <div className="max-w-3xl mx-auto mb-16">
          <div className="flex items-center justify-center gap-2 mb-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-neon-cyan" />
            <span>Or Try One-Click Sample Streams</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sampleStreams.map((stream, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setUrl(stream.url);
                  handlePlay(null, stream.url);
                }}
                className="glass-card p-4 rounded-xl text-left flex items-center justify-between group hover:bg-white/[0.06] hover:scale-[1.01] transition-all duration-200"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r border ${stream.color}`}>
                      {stream.badge}
                    </span>
                    <span className="text-xs text-slate-400">{stream.format}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-neon-cyan transition-colors">
                    {stream.title}
                  </h4>
                </div>
                <div className="w-9 h-9 rounded-lg bg-white/5 group-hover:bg-neon-cyan group-hover:text-dark-900 text-slate-400 flex items-center justify-center transition-all duration-200">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto text-left">
          <div className="glass-card p-6 rounded-2xl">
            <div className="w-12 h-12 rounded-xl bg-neon-cyan/10 border border-neon-cyan/20 flex items-center justify-center text-neon-cyan mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">100% Client-Side Privacy</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Your stream URLs never touch a database. Everything stays entirely inside your browser session and URL parameters.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="w-12 h-12 rounded-xl bg-neon-blue/10 border border-neon-blue/20 flex items-center justify-center text-neon-blue mb-4">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Multi-Protocol Power</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Stream direct cloud links (Cloudinary, S3), Apple HLS (.m3u8), and MPEG-DASH (.mpd) with adaptive bitrate playback.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="w-12 h-12 rounded-xl bg-neon-purple/10 border border-neon-purple/20 flex items-center justify-center text-neon-purple mb-4">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Built-in CORS Proxy</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Encounter strict browser CORS headers? Toggle our lightweight proxy server to bypass restrictions with zero storage.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
