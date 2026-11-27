import React from 'react';
import { useCollabStore } from '../../store/useCollabStore';
import { useAuthStore } from '../../store/useAuthStore';

export const CursorCanvas: React.FC = () => {
  const { collaborators } = useCollabStore();
  const { user: currentUser } = useAuthStore();

  const remoteCursors = collaborators.filter(
    (c) => c.id !== currentUser?.id && c.cursor && c.cursor.x !== undefined && c.cursor.y !== undefined
  );

  if (remoteCursors.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {remoteCursors.map((collab) => {
        const x = collab.cursor!.x;
        const y = collab.cursor!.y;
        const color = collab.color || '#364BEB';

        return (
          <div
            key={collab.id}
            className="absolute transition-all duration-75 ease-out"
            style={{
              transform: `translate3d(${x}px, ${y}px, 0)`,
            }}
          >
            {/* Figma-style SVG Cursor Arrow */}
            <svg
              className="h-4 w-4 drop-shadow-xs"
              viewBox="0 0 24 24"
              fill="none"
              style={{ color }}
            >
              <path
                d="M5.65 12.36H5.46L5.31 12.5L0.5 16.88V1.2L11.78 12.36H5.65Z"
                fill={color}
                stroke="white"
                strokeWidth="1.5"
              />
            </svg>

            {/* Subtle Name Pill */}
            <div
              className="mt-0.5 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-white shadow-xs whitespace-nowrap"
              style={{ backgroundColor: color }}
            >
              <span>{collab.name}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
