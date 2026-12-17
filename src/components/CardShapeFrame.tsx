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
  bell: 'polygon(35% 4%, 65% 4%, 76% 28%, 89% 66%, 96% 84%, 4% 84%, 11% 66%, 24% 28%)',
  stocking: 'polygon(26% 4%, 76% 4%, 76% 54%, 95% 70%, 90% 95%, 32% 95%, 20% 78%, 26% 52%)',
  gingerbread: 'polygon(35% 6%, 65% 6%, 72% 28%, 96% 36%, 92% 54%, 73% 56%, 83% 94%, 58% 94%, 50% 74%, 42% 94%, 17% 94%, 27% 56%, 8% 54%, 4% 36%, 28% 28%)',
  snowflake: 'polygon(50% 2%, 60% 22%, 82% 14%, 74% 36%, 96% 46%, 78% 58%, 90% 78%, 68% 76%, 62% 98%, 50% 82%, 38% 98%, 32% 76%, 10% 78%, 22% 58%, 4% 46%, 26% 36%, 18% 14%, 40% 22%)',
};

/** Safe inner padding per shape so text/images never get clipped by polygon edges */
const SHAPE_SAFE_PADDING: Record<CardShape, string> = {
  classic: 'px-2 py-1.5',
  star: 'px-5 pt-6 pb-5',
  bell: 'px-4 pt-6 pb-5',
  stocking: 'px-6 pt-3 pb-5',
  gingerbread: 'px-6 pt-5 pb-6',
  snowflake: 'px-5 py-5',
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
      ? 'w-24 h-24 sm:w-28 sm:h-28'
      : size === 'md'
        ? 'w-48 h-48'
        : 'w-full min-h-[260px]';

  const glow = isNight
    ? `0 0 16px ${accentColor}99, 0 4px 12px rgba(0,0,0,0.45)`
    : '0 4px 12px rgba(0,0,0,0.22)';

  if (shape === 'classic') {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-[3px] transition-all ${dimensions} ${SHAPE_SAFE_PADDING.classic}`}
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
        <div className="relative z-10 flex w-full flex-col items-center justify-center text-center">
          {children}
        </div>
      </div>
    );
  }

  // Shaped cards: outer accent border + inner clipped card + safe-zone centered text pill
  return (
    <div
      className={`relative flex items-center justify-center transition-all ${dimensions}`}
      style={{
        filter: isNight
          ? `drop-shadow(0 0 10px ${accentColor}bb) drop-shadow(0 3px 6px rgba(0,0,0,0.5))`
          : 'drop-shadow(0 3px 7px rgba(0,0,0,0.25))',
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
        className={`relative flex h-[92%] w-[92%] flex-col items-center justify-center text-center ${SHAPE_SAFE_PADDING[shape]}`}
        style={{
          backgroundColor: bgColor,
          clipPath: SHAPE_CLIP_PATHS[shape],
        }}
      >
        <div className="flex max-w-full flex-col items-center justify-center rounded-xl bg-white/80 px-1.5 py-1 shadow-sm backdrop-blur-[1px]">
          {children}
        </div>
      </div>
    </div>
  );
};
