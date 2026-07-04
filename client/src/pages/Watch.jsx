import React, { useState } from 'react';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import VideoPlayer from '../components/VideoPlayer';
import ShareButton from '../components/ShareButton';
import { ArrowLeft, Film, ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react';

export default function Watch() {
  const [searchParams] = useSearchParams();
  const { encodedUrl } = useParams();
  // Extract video URL either from Base64 path (/watch/:encodedUrl) or query param (/watch?url=...)
  let videoUrl = null;
  let decodeError = null;

  if (encodedUrl) {
    try {
      videoUrl = atob(encodedUrl);
    } catch (err) {
      decodeError = 'Failed to decode Base64 URL parameter. The link might be malformed.';
    }
  } else {
    videoUrl = searchParams.get('url');
  }

  const getInitialProxyState = (url) => {
    if (!url) return false;
    const lower = url.toLowerCase();
    return lower.includes('.m3u8') || lower.includes('m3u8') || lower.includes('shegu.net') || lower.includes('cineby') || lower.includes('febbox');
  };

  const [isProxy, setIsProxy] = useState(() => getInitialProxyState(videoUrl));

  React.useEffect(() => {
    if (videoUrl) {
      setIsProxy(getInitialProxyState(videoUrl));
    }
  }, [videoUrl]);

  // Extract domain name for display
  const getDomain = (url) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname;
    } catch {
      return 'External Stream';
    }
  };

  if (decodeError || !videoUrl) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full glass-panel rounded-2xl p-8 text-center border border-white/15 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4 text-red-400">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">No Video URL Found</h2>
          <p className="text-sm text-slate-400 mb-6">
            {decodeError || "We couldn't find a video URL to stream. Please paste a valid link on the home page."}
          </p>
          <Link
            to="/"
            className="btn-primary py-3.5 w-full font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back Home</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-5xl mx-auto mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
        
        {/* Navigation & Title */}
        <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
          <Link
            to="/"
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors shrink-0"
            title="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-neon-cyan shrink-0">
                Now Streaming
              </span>
              <span className="text-slate-600">&bull;</span>
              <span className="text-[10px] sm:text-xs font-semibold text-slate-400 truncate">
                {getDomain(videoUrl)}
              </span>
            </div>
            <h1 className="text-sm sm:text-xl font-bold text-white truncate w-full" title={videoUrl}>
              {videoUrl}
            </h1>
          </div>
        </div>

        {/* Open Raw Source Link */}
        <a
          href={videoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-medium transition-colors w-full sm:w-auto shrink-0"
          title="Open direct media link in new tab"
        >
          <span>Open Raw Source</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      </div>

      {/* Video Player Component */}
      <VideoPlayer
        url={videoUrl}
        isProxy={isProxy}
        onToggleProxy={() => setIsProxy(!isProxy)}
      />

      {/* Share Section */}
      <ShareButton videoUrl={videoUrl} />
    </div>
  );
}
