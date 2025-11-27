'use client';

import { useGameStore } from '../../store';
import { useEffect, useRef } from 'react';

export default function LogPanel() {
  const { log } = useGameStore((state) => ({ log: state.log }));
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [log.length]);

  return (
    <div className="overflow-y-auto h-full p-4 space-y-2 bg-gray-950 font-mono text-sm">
      {log?.map((entry, idx) => (
        <div
          key={idx}
          className="p-2 bg-gray-800 border-l-2 border-blue-600 rounded text-gray-200"
        >
          {entry}
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
}
