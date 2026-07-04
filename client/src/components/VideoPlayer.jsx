import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, FastForward, Film, AlertTriangle, RefreshCw, Zap, Clock, ShieldAlert, RotateCcw, RotateCw } from 'lucide-react';
import { addToHistory, updateHistoryTime } from '../utils/history';

export default function VideoPlayer({ url, isProxy, onToggleProxy }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const autoSwitchCountRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isTheater, setIsTheater] = useState(false);
  const [error, setError] = useState(null);
  const [resumedTime, setResumedTime] = useState(null);
  const [streamType, setStreamType] = useState('MP4 / Direct');
  const [autoSwitchingMsg, setAutoSwitchingMsg] = useState(null);

  // Determine actual stream source (proxy or direct) using environment variable for production deployment
  const proxyBaseUrl = import.meta.env.VITE_PROXY_URL || 'http://localhost:5000';
  const actualSrc = isProxy 
    ? `${proxyBaseUrl}/api/proxy?url=${encodeURIComponent(url)}` 
    : url;

  const triggerAutoSwitch = (errorMsg) => {
    if (autoSwitchCountRef.current < 1 && onToggleProxy) {
      autoSwitchCountRef.current += 1;
      const nextMode = !isProxy ? 'Proxy Stream' : 'Direct Stream';
      console.log(`Stream failed on ${isProxy ? 'Proxy' : 'Direct'}, auto-switching to ${nextMode}...`);
      setAutoSwitchingMsg(`⚡ Playback failed on ${isProxy ? 'Proxy' : 'Direct'}. Auto-switching to ${nextMode}...`);
      setError(null);
      onToggleProxy();
    } else {
      setError(errorMsg || 'Stream playback failed on both Direct and Proxy modes. The link may be expired, offline, or DRM protected.');
      setAutoSwitchingMsg(null);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !url) return;

    setError(null);
    setResumedTime(null);

    let hlsInstance = null;
    let dashInstance = null;

    const lowerUrl = url.toLowerCase();

    // Check for HLS (.m3u8)
    if (lowerUrl.includes('.m3u8')) {
      setStreamType('HLS (.m3u8)');
      if (Hls.isSupported()) {
        hlsInstance = new Hls({ enableWorker: true });
        hlsInstance.loadSource(actualSrc);
        hlsInstance.attachMedia(video);
        hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
          autoSwitchCountRef.current = 0;
          setAutoSwitchingMsg(null);
        });
        hlsInstance.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            console.error('HLS error:', data);
            triggerAutoSwitch('HLS stream encountered a fatal error. The link may be expired or offline.');
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari native HLS
        video.src = actualSrc;
      } else {
        setError('HLS streaming is not supported in your browser.');
      }
    } 
    // Check for DASH (.mpd)
    else if (lowerUrl.includes('.mpd')) {
      setStreamType('DASH (.mpd)');
      const scriptUrl = 'https://cdnjs.cloudflare.com/ajax/libs/dashjs/4.7.4/dash.all.min.js';
      
      const initDash = () => {
        if (window.dashjs) {
          dashInstance = window.dashjs.MediaPlayer().create();
          dashInstance.initialize(video, actualSrc, true);
          dashInstance.on(window.dashjs.MediaPlayer.events.STREAM_INITIALIZED, () => {
            autoSwitchCountRef.current = 0;
            setAutoSwitchingMsg(null);
          });
          dashInstance.on(window.dashjs.MediaPlayer.events.ERROR, (err) => {
            console.error('DASH error:', err);
            triggerAutoSwitch('DASH stream playback error.');
          });
        }
      };

      if (window.dashjs) {
        initDash();
      } else {
        const script = document.createElement('script');
        script.src = scriptUrl;
        script.onload = initDash;
        script.onerror = () => setError('Failed to load DASH player library from CDN.');
        document.head.appendChild(script);
      }
    } 
    // Standard Direct Video (MP4/WebM/Ogg)
    else {
      setStreamType(isProxy ? 'Proxy Stream' : 'Direct MP4 / WebM');
      video.src = actualSrc;
    }

    // Add to local watch history
    let typeToSave = 'Direct MP4 / WebM';
    if (lowerUrl.includes('.m3u8')) typeToSave = 'HLS (.m3u8)';
    else if (lowerUrl.includes('.mpd')) typeToSave = 'DASH (.mpd)';
    else if (isProxy) typeToSave = 'Proxy Stream';
    addToHistory(url, typeToSave);

    // Auto Play attempt
    video.play().then(() => {
      setIsPlaying(true);
      autoSwitchCountRef.current = 0;
      setAutoSwitchingMsg(null);
    }).catch(() => setIsPlaying(false));

    return () => {
      if (hlsInstance) hlsInstance.destroy();
      if (dashInstance) dashInstance.reset();
    };
  }, [actualSrc, url, isProxy]);

  // Handle Resume Playback from localStorage
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    autoSwitchCountRef.current = 0;
    setAutoSwitchingMsg(null);

    const storageKey = `linkstream_time_${url}`;
    const savedTime = localStorage.getItem(storageKey);

    if (savedTime && !isNaN(savedTime)) {
      const time = parseFloat(savedTime);
      if (time > 5 && time < video.duration - 5) {
        video.currentTime = time;
        setResumedTime(formatTime(time));
        setTimeout(() => setResumedTime(null), 6000);
      }
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.currentTime || video.duration < 10) return;

    const storageKey = `linkstream_time_${url}`;
    localStorage.setItem(storageKey, video.currentTime.toString());
    updateHistoryTime(url, video.currentTime, video.duration);
  };

  const handleError = () => {
    triggerAutoSwitch('Failed to load video stream directly. This is usually caused by strict browser CORS restrictions on external cloud URLs.');
  };

  const seekRelative = (seconds) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(video.duration || 0, video.currentTime + seconds));
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const changeSpeed = () => {
    const video = videoRef.current;
    if (!video) return;
    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const nextIndex = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    const newSpeed = speeds[nextIndex];
    video.playbackRate = newSpeed;
    setPlaybackRate(newSpeed);
  };

  const togglePiP = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch (err) {
      console.error('PiP Error:', err);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className={`transition-all duration-300 ${isTheater ? 'max-w-none w-full' : 'max-w-5xl mx-auto'}`}>
      
      {/* Auto-switching notification badge */}
      {autoSwitchingMsg && (
        <div className="mb-3 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 animate-pulse shadow-[0_0_20px_rgba(245,158,11,0.2)]">
          <Zap className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
          <span>{autoSwitchingMsg}</span>
        </div>
      )}

      {/* Stream Info Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse"></span>
            {streamType}
          </span>
          {resumedTime && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-xs font-medium animate-fadeIn">
              <Clock className="w-3.5 h-3.5 text-purple-400" />
              Resumed from {resumedTime}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleProxy}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              isProxy 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
            }`}
            title="Toggle server proxy to bypass strict CORS restrictions"
          >
            <Zap className={`w-3.5 h-3.5 ${isProxy ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
            <span>{isProxy ? 'Proxy Active (CORS Bypassed)' : 'Try Proxy Stream'}</span>
          </button>

          <button
            onClick={() => setIsTheater(!isTheater)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors hidden sm:flex items-center gap-1.5"
          >
            <Film className="w-3.5 h-3.5 text-neon-blue" />
            <span>{isTheater ? 'Normal View' : 'Theater Mode'}</span>
          </button>
        </div>
      </div>

      {/* Video Container */}
      <div 
        ref={containerRef}
        className="relative group rounded-2xl overflow-hidden bg-black shadow-[0_0_40px_rgba(0,0,0,0.8)] border border-white/15 aspect-video flex items-center justify-center"
      >
        <video
          ref={videoRef}
          controls
          playsInline
          disablePictureInPicture={false}
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          onError={handleError}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="w-full h-full object-contain"
        />

        {/* Error Overlay */}
        {error && (
          <div className="absolute inset-0 bg-dark-900/95 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Stream Playback Failed</h3>
            <p className="text-sm text-slate-400 max-w-md mb-6">{error}</p>
            
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onToggleProxy}
                className="btn-primary py-3 px-6 text-sm bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold shadow-[0_0_20px_rgba(245,158,11,0.4)]"
              >
                <Zap className="w-4 h-4 fill-black" />
                <span>{isProxy ? 'Switch to Direct Stream' : 'Try Proxy Stream (Bypass CORS)'}</span>
              </button>

              <button
                onClick={() => {
                  setError(null);
                  if (videoRef.current) {
                    videoRef.current.load();
                    videoRef.current.play();
                  }
                }}
                className="btn-secondary py-3 px-5 text-sm"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry Loading</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Touch-Friendly Mobile Extra Controls Bar (Speed, Quick Seek & PiP helper) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => seekRelative(-10)}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 text-slate-300 hover:text-white border border-white/10 font-medium transition-all flex items-center gap-1.5 shadow-sm"
            title="Rewind 10 seconds"
          >
            <RotateCcw className="w-3.5 h-3.5 text-neon-blue" />
            <span>-10s</span>
          </button>

          <button
            onClick={() => seekRelative(10)}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 text-slate-300 hover:text-white border border-white/10 font-medium transition-all flex items-center gap-1.5 shadow-sm"
            title="Forward 10 seconds"
          >
            <RotateCw className="w-3.5 h-3.5 text-neon-cyan" />
            <span>+10s</span>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={changeSpeed}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 text-white border border-white/10 font-mono transition-all flex items-center gap-1 shadow-sm"
            title="Change Playback Speed"
          >
            <FastForward className="w-3.5 h-3.5 text-neon-cyan" />
            <span>{playbackRate}x</span>
          </button>

          <button
            onClick={togglePiP}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 active:scale-95 text-white border border-white/10 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <span>PiP Mode</span>
          </button>
        </div>
      </div>
    </div>
  );
}
