const HISTORY_KEY = 'linkstream_history';
const MAX_HISTORY = 25;

export const getHistory = () => {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Failed to read history from localStorage:', err);
    return [];
  }
};

export const addToHistory = (url, streamType = 'Video Stream') => {
  if (!url) return;
  try {
    const history = getHistory();
    const existingIndex = history.findIndex((item) => item.url === url);
    
    let existingItem = {};
    if (existingIndex !== -1) {
      existingItem = history[existingIndex];
      history.splice(existingIndex, 1); // Remove so we can put at top
    }

    let domain = 'External Stream';
    try {
      domain = new URL(url).hostname;
    } catch {}

    const newItem = {
      url,
      domain,
      streamType: streamType !== 'Proxy Stream' ? streamType : (existingItem.streamType || 'MP4 / Direct'),
      timestamp: Date.now(),
      currentTime: existingItem.currentTime || 0,
      duration: existingItem.duration || 0,
    };

    const updated = [newItem, ...history].slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to add to history:', err);
  }
};

export const updateHistoryTime = (url, currentTime, duration) => {
  if (!url || !currentTime) return;
  try {
    const history = getHistory();
    const index = history.findIndex((item) => item.url === url);
    if (index !== -1) {
      history[index].currentTime = currentTime;
      if (duration && !isNaN(duration) && duration > 0) {
        history[index].duration = duration;
      }
      history[index].timestamp = Date.now();
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }
  } catch (err) {
    console.error('Failed to update history time:', err);
  }
};

export const removeFromHistory = (url) => {
  try {
    const history = getHistory();
    const updated = history.filter((item) => item.url !== url);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Failed to remove from history:', err);
    return [];
  }
};

export const clearHistory = () => {
  try {
    localStorage.removeItem(HISTORY_KEY);
    return [];
  } catch (err) {
    console.error('Failed to clear history:', err);
    return [];
  }
};
