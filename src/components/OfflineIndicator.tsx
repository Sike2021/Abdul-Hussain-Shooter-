import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-[#14182B] px-3.5 py-2 text-xs font-medium text-white shadow-lg border border-white/10"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#F59E0B]" />
      <span>Offline Mode — All lessons, word helper &amp; tests available</span>
    </div>
  );
};
