import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Share2, Copy, Check, QrCode, Link as LinkIcon, Shield, Sparkles, X } from 'lucide-react';

export default function ShareButton({ videoUrl }) {
  const [copied, setCopied] = useState(false);
  const [useBase64, setUseBase64] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  // Generate share URL
  const generateShareUrl = () => {
    const origin = window.location.origin;
    if (useBase64) {
      try {
        // Encode URL cleanly in Base64
        const encoded = btoa(videoUrl);
        return `${origin}/watch/${encoded}`;
      } catch (err) {
        // Fallback if URL contains non-latin characters
        return `${origin}/watch?url=${encodeURIComponent(videoUrl)}`;
      }
    } else {
      return `${origin}/watch?url=${encodeURIComponent(videoUrl)}`;
    }
  };

  const shareUrl = generateShareUrl();

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="mt-8 max-w-5xl mx-auto">
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/15 relative overflow-hidden">
        
        {/* Glow background accent */}
        <div className="absolute -right-20 -bottom-20 w-60 h-60 bg-neon-purple/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -left-20 -top-20 w-60 h-60 bg-neon-cyan/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 relative z-10 w-full min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-purple/20 to-neon-cyan/20 border border-white/10 flex items-center justify-center text-neon-cyan shadow-[0_0_20px_rgba(0,242,254,0.15)] shrink-0">
              <Share2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-2">
                <span>Share Instant Stream Link</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  No DB
                </span>
              </h3>
              <p className="text-xs text-slate-400 truncate">Anyone opening this link sees and streams the video immediately.</p>
            </div>
          </div>

          {/* Toggle Base64 vs Query Param */}
          <div className="flex items-center gap-2 bg-dark-900/80 p-1 rounded-xl border border-white/10 self-start sm:self-auto shrink-0">
            <button
              onClick={() => setUseBase64(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                useBase64 
                  ? 'bg-gradient-to-r from-neon-cyan to-neon-blue text-dark-900 shadow-[0_0_10px_rgba(0,242,254,0.3)]' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Clean Base64</span>
            </button>
            <button
              onClick={() => setUseBase64(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                !useBase64 
                  ? 'bg-white/10 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>?url= Param</span>
            </button>
          </div>
        </div>

        {/* Share Input Field & Copy Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 relative z-10 w-full min-w-0">
          <div className="relative w-full min-w-0">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <LinkIcon className="w-4 h-4" />
            </div>
            <input
              type="text"
              readOnly
              value={shareUrl}
              onClick={(e) => e.target.select()}
              className="w-full min-w-0 glass-input pl-10 pr-4 py-3 font-mono text-xs sm:text-sm text-slate-200 bg-black/50 border-white/15 cursor-pointer focus:border-neon-cyan truncate"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              onClick={handleCopy}
              className={`btn-primary py-3 px-6 text-sm font-bold flex-1 sm:flex-initial sm:w-auto transition-all ${
                copied ? 'from-emerald-400 to-teal-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.4)]' : ''
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Copied! ✅</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowQrModal(true)}
              className="btn-secondary py-3 px-4 text-sm shrink-0"
              title="Generate QR Code"
            >
              <QrCode className="w-4 h-4 text-neon-cyan shrink-0" />
              <span className="hidden sm:inline">QR Code</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500 relative z-10">
          <Shield className="w-3.5 h-3.5 text-slate-400" />
          <span>This link contains the direct stream reference. No servers store what you watch or share.</span>
        </div>
      </div>

      {/* QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-sm glass-panel rounded-2xl p-6 text-center border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
            
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">Scan to Stream on Mobile</h3>
            <p className="text-xs text-slate-400 mb-6">Point your phone camera to open and stream immediately.</p>

            <div className="bg-white p-5 rounded-2xl inline-block shadow-2xl mb-6">
              <QRCodeSVG value={shareUrl} size={200} level="M" />
            </div>

            <button
              onClick={handleCopy}
              className="w-full btn-primary py-2.5 text-sm font-bold"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Stream Link</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
