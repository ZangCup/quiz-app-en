import { useSocketStore } from '../../store/socketStore';

export default function SocketStatus() {
  const connected = useSocketStore((s) => s.connected);

  if (connected) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-red-500 text-white px-4 py-2 rounded-full shadow-lg text-sm font-medium animate-pulse">
      ● Disconnected, reconnecting...
    </div>
  );
}
