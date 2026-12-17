import React from 'react';
import { CardShape } from '../types';

interface CardShapeFrameProps {
  shape: CardShape;
  bgColor: string;
  accentColor: string;
  isNight?: boolean;
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
}

const SHAPE_CLIP_PATHS: Record<CardShape, string> = {
  classic: 'inset(0 round 14px)',
  star: 'polygon(50% 2%, 63% 34%, 98% 36%, 70% 58%, 80% 94%, 50% 74%, 20% 94%, 30% 58%, 2% 36%, 37% 34%)',
  bell: 'polygon(35% 4%, 65% 4%, 74% 26%, 86% 64%, 94% 80%, 6% 80%, 14% 64%, 26% 26%)',
  stocking: 'polygon(28% 4%, 76% 4%, 76% 56%, 94% 72%, 88% 95%, 36% 95%, 24% 80%, 28% 54%)',
  gingerbread: 'polygon(36% 6%, 64% 6%, 70% 28%, 95% 36%, 92% 54%, 72% 56%, 82% 94%, 58% 94%, 50% 74%, 42% 94%, 18% 94%, 28% 56%, 8% 54%, 5% 36%, 30% 28%)',
  snowflake: 'polygon(50% 2%, 60% 22%, 82% 14%, 74% 36%, 96% 46%, 78% 58%, 90% 78%, 68% 76%, 62% 98%, 50% 82%, 38% 98%, 32% 76%, 10% 78%, 22% 58%, 4% 46%, 26% 36%, 18% 14%, 40% 22%)',
};

export const CardShapeFrame: React.FC<CardShapeFrameProps> = ({
  shape,
  bgColor,
  accentColor,
  isNight = false,
  size = 'sm',
  children,
}) => {
  const dimensions =
    size === 'sm'
      ? 'w-20 h-20 sm:w-24 sm:h-24'
      : size === 'md'
        ? 'w-44 h-44'
        : 'w-full min-h-[260px]';

  const glow = isNight
    ? `0 0 14px ${accentColor}88, 0 4px 12px rgba(0,0,0,0.45)`
    : '0 4px 10px rgba(0,0,0,0.2)';

  if (shape === 'classic') {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-[3px] transition-all ${dimensions}`}
        style={{
          backgroundColor: bgColor,
          borderColor: accentColor,
          boxShadow: glow,
        }}
      >
        <div
          className="pointer-events-none absolute inset-1 rounded-xl border border-dashed opacity-45"
          style={{ borderColor: accentColor }}
        />
        {children}
      </div>
    );
  }

  // Shaped cards: outer accent border + inner clipped card
  return (
    <div
      className={`relative flex items-center justify-center transition-all ${dimensions}`}
      style={{
        filter: isNight
          ? `drop-shadow(0 0 8px ${accentColor}aa) drop-shadow(0 3px 6px rgba(0,0,0,0.5))`
          : 'drop-shadow(0 3px 6px rgba(0,0,0,0.24))',
      }}
    >
      {/* Outer border layer */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: accentColor,
          clipPath: SHAPE_CLIP_PATHS[shape],
        }}
      />
      {/* Inner fill layer */}
      <div
        className="relative flex h-[90%] w-[90%] flex-col items-center justify-center overflow-hidden p-2 text-center"
        style={{
          backgroundColor: bgColor,
          clipPath: SHAPE_CLIP_PATHS[shape],
        }}
      >
        {children}
      </div>
    </div>
  );
};
