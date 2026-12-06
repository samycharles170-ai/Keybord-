import {useEffect, useState} from 'react';
import {WifiOff} from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 bg-[#111111] text-white px-3.5 py-2 rounded-lg shadow-lg inline-flex items-center gap-2 text-xs font-medium whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#D4FF00]" />
      <span>Mode hors ligne · Keybord reste actif</span>
    </div>
  );
}
