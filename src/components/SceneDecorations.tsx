import React, { useMemo, useState } from 'react';
import { Mic, Video, Sparkles } from 'lucide-react';
import { CardData } from '../types';
import { CardShapeFrame } from './CardShapeFrame';
import { speakEnglish } from '../utils/speech';

interface SceneDecorationsProps {
  isNight: boolean;
  cards: CardData[];
  onSelectCard: (card: CardData) => void;
  onMoveCard: (id: string, x: number, y: number) => void;
  onOpenEditor: () => void;
}

const TREE_LIGHTS = [
  { x: 50, y: 21, color: '#FF4D4D', delay: '0s' },
  { x: 45, y: 27, color: '#FFD93D', delay: '0.4s' },
  { x: 55, y: 29, color: '#4ADE80', delay: '0.8s' },
  { x: 40, y: 36, color: '#38BDF8', delay: '0.2s' },
  { x: 50, y: 37, color: '#F472B6', delay: '1.1s' },
  { x: 60, y: 38, color: '#FFD93D', delay: '0.6s' },
  { x: 35, y: 46, color: '#FF4D4D', delay: '0.9s' },
  { x: 45, y: 48, color: '#4ADE80', delay: '0.3s' },
  { x: 56, y: 47, color: '#38BDF8', delay: '1.3s' },
  { x: 66, y: 49, color: '#F472B6', delay: '0.5s' },
  { x: 30, y: 58, color: '#FFD93D', delay: '0.7s' },
  { x: 41, y: 59, color: '#FF4D4D', delay: '1.2s' },
  { x: 52, y: 60, color: '#38BDF8', delay: '0.1s' },
  { x: 62, y: 59, color: '#4ADE80', delay: '0.8s' },
  { x: 71, y: 60, color: '#F472B6', delay: '0.4s' },
  { x: 25, y: 70, color: '#4ADE80', delay: '1.0s' },
  { x: 36, y: 71, color: '#FFD93D', delay: '0.2s' },
  { x: 48, y: 72, color: '#FF4D4D', delay: '0.6s' },
  { x: 60, y: 71, color: '#38BDF8', delay: '1.4s' },
  { x: 73, y: 70, color: '#FFD93D', delay: '0.5s' },
];

const GIFT_MESSAGES = [
  '🎁 Joy & Happiness!',
  '🎁 Peace & Love!',
  '🎁 Merry Christmas!',
  '🎁 Best Wishes!',
];

export const SceneDecorations: React.FC<SceneDecorationsProps> = ({
  isNight,
  cards,
  onSelectCard,
  onMoveCard,
  onOpenEditor,
}) => {
  const [santaWaving, setSantaWaving] = useState(false);
  const [santaBubble, setSantaBubble] = useState<string | null>(null);
  const [giftBubble, setGiftBubble] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        size: 4 + (i % 5) * 2,
        duration: `${7 + (i % 6) * 2}s`,
        delay: `${(i % 7) * -1.2}s`,
      })),
    [],
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: `${(i * 29 + 7) % 98}%`,
        top: `${(i * 19 + 4) % 52}%`,
        size: 2 + (i % 3),
        duration: `${2 + (i % 4) * 0.7}s`,
        delay: `${(i % 5) * 0.4}s`,
      })),
    [],
  );

  const handleSantaClick = () => {
    setSantaWaving(true);
    setSantaBubble('Ho Ho Ho! Merry Christmas! 🎅');
    speakEnglish('Ho Ho Ho! Merry Christmas!');
    setTimeout(() => setSantaWaving(false), 1800);
    setTimeout(() => setSantaBubble(null), 3200);
  };

  const handleGiftClick = (idx: number) => {
    const msg = GIFT_MESSAGES[idx % GIFT_MESSAGES.length];
    setGiftBubble(msg);
    speakEnglish(msg.replace('🎁 ', ''));
    setTimeout(() => setGiftBubble(null), 2600);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onMoveCard(
      draggingId,
      Math.max(15, Math.min(85, x)),
      Math.max(15, Math.min(78, y)),
    );
  };

  return (
    <div
      className={`relative min-h-[760px] w-full overflow-hidden transition-colors duration-1000 ${
        isNight
          ? 'bg-gradient-to-b from-[#07112b] via-[#0e2249] to-[#1a345c]'
          : 'bg-gradient-to-b from-[#6ec3f4] via-[#a7dcf9] to-[#e4f5ff]'
      }`}
      onPointerMove={handlePointerMove}
      onPointerUp={() => setDraggingId(null)}
      onPointerLeave={() => setDraggingId(null)}
    >
      {/* Night Stars & Moon / Day Sun & Clouds */}
      {isNight ? (
        <>
          {stars.map((s) => (
            <div
              key={s.id}
              className="animate-twinkle pointer-events-none absolute rounded-full bg-yellow-100"
              style={{
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
                animationDuration: s.duration,
                animationDelay: s.delay,
                boxShadow: '0 0 6px rgba(254, 249, 195, 0.9)',
              }}
            />
          ))}
          {/* Crescent Moon */}
          <div className="pointer-events-none absolute right-10 top-16 sm:right-20 sm:top-20">
            <div className="relative h-16 w-16 rounded-full bg-amber-200 shadow-[0_0_40px_rgba(253,230,138,0.65)]">
              <div className="absolute -right-2 -top-1 h-14 w-14 rounded-full bg-[#091736]" />
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Warm Winter Sun */}
          <div className="pointer-events-none absolute right-10 top-14 h-20 w-20 rounded-full bg-amber-300 shadow-[0_0_50px_rgba(252,211,77,0.85)] sm:right-20" />
          {/* Soft Clouds */}
          <div className="pointer-events-none absolute left-[8%] top-20 h-10 w-28 rounded-full bg-white/80 blur-[1px]" />
          <div className="pointer-events-none absolute left-[12%] top-16 h-10 w-16 rounded-full bg-white/85" />
          <div className="pointer-events-none absolute right-[25%] top-28 h-8 w-24 rounded-full bg-white/70" />
        </>
      )}

      {/* Falling Snow */}
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="animate-snow pointer-events-none absolute rounded-full bg-white/90"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}

      {/* Snowy Hills at Bottom */}
      <div
        className={`pointer-events-none absolute -bottom-12 -left-10 h-44 w-[65%] rounded-[100%] transition-colors duration-1000 ${
          isNight ? 'bg-[#cbd5e1]' : 'bg-white'
        }`}
      />
      <div
        className={`pointer-events-none absolute -bottom-14 -right-10 h-48 w-[65%] rounded-[100%] transition-colors duration-1000 ${
          isNight ? 'bg-[#dce6f2]' : 'bg-[#f8fafc]'
        }`}
      />

      {/* Cozy Background Cottage (Left) */}
      <div className="pointer-events-none absolute bottom-20 left-4 hidden sm:block lg:left-12">
        <svg width="120" height="100" viewBox="0 0 120 100">
          <polygon points="60,8 10,48 110,48" fill="#8b3a3a" />
          <polygon points="60,8 8,48 22,48 60,16 98,48 112,48" fill="#ffffff" />
          <rect x="22" y="48" width="76" height="46" rx="4" fill="#d9b38c" />
          <rect x="52" y="64" width="16" height="30" rx="2" fill="#6b4423" />
          <rect
            x="30"
            y="58"
            width="16"
            height="16"
            rx="2"
            fill={isNight ? '#fde047' : '#bae6fd'}
            stroke="#5c3a21"
            strokeWidth="2"
          />
          <rect
            x="74"
            y="58"
            width="16"
            height="16"
            rx="2"
            fill={isNight ? '#fde047' : '#bae6fd'}
            stroke="#5c3a21"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Main Interactive Tree Stage */}
      <div className="relative mx-auto mt-16 h-[660px] w-full max-w-[920px] select-none sm:mt-12">
        {/* Big Christmas Tree SVG */}
        <svg
          viewBox="0 0 600 620"
          className="pointer-events-none mx-auto h-full w-full drop-shadow-2xl"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <radialGradient id="nightTreeGlow" cx="50%" cy="45%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pineTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNight ? '#1b5e3a' : '#2e8b57'} />
              <stop offset="100%" stopColor={isNight ? '#114228' : '#1f6b41'} />
            </linearGradient>
            <linearGradient id="pineMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNight ? '#175433' : '#277a4b'} />
              <stop offset="100%" stopColor={isNight ? '#0e3a23' : '#185935'} />
            </linearGradient>
            <linearGradient id="pineBot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNight ? '#13492c' : '#216c42'} />
              <stop offset="100%" stopColor={isNight ? '#0b2f1c' : '#134729'} />
            </linearGradient>
          </defs>

          {isNight && <circle cx="300" cy="290" r="260" fill="url(#nightTreeGlow)" />}

          {/* Trunk */}
          <rect x="270" y="485" width="60" height="75" rx="8" fill="#6b3e26" />

          {/* Bottom Tier */}
          <path
            d="M300 260 L110 495 Q300 520 490 495 Z"
            fill="url(#pineBot)"
          />
          {/* Middle-Bottom Tier */}
          <path
            d="M300 190 L140 395 Q300 420 460 395 Z"
            fill="url(#pineMid)"
          />
          {/* Middle-Top Tier */}
          <path
            d="M300 120 L175 295 Q300 315 425 295 Z"
            fill="url(#pineTop)"
          />
          {/* Top Tier */}
          <path
            d="M300 68 L215 195 Q300 212 385 195 Z"
            fill="url(#pineTop)"
          />

          {/* Golden Garland Ribbons */}
          <path
            d="M235 170 Q300 205 365 170"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M195 268 Q300 315 405 268"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M160 375 Q300 430 440 375"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.85"
          />

          {/* Top Shining Star */}
          <g transform="translate(300, 56)">
            {isNight && (
              <circle cx="0" cy="0" r="34" fill="#fde047" opacity="0.35" />
            )}
            <polygon
              points="0,-28 8,-9 28,-8 12,5 18,24 0,13 -18,24 -12,5 -28,-8 -8,-9"
              fill="#fbbf24"
              stroke="#fef08a"
              strokeWidth="2"
            />
          </g>
        </svg>

        {/* Fairy Lights (Extra Glowing at Night!) */}
        {TREE_LIGHTS.map((light, idx) => (
          <div
            key={idx}
            className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700 ${
              isNight ? 'animate-light-pulse h-3.5 w-3.5' : 'h-2.5 w-2.5 opacity-80'
            }`}
            style={{
              left: `${light.x}%`,
              top: `${light.y}%`,
              backgroundColor: light.color,
              animationDelay: light.delay,
              boxShadow: isNight
                ? `0 0 12px 4px ${light.color}, 0 0 22px 6px ${light.color}88`
                : '0 1px 2px rgba(0,0,0,0.2)',
            }}
          />
        ))}

        {/* Hanging Blessing Cards on the Tree */}
        {cards.map((card) => (
          <div
            key={card.id}
            style={{ left: `${card.x}%`, top: `${card.y}%` }}
            className="animate-sway group absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            onPointerDown={(e) => {
              e.stopPropagation();
              setDraggingId(card.id);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectCard(card);
            }}
            title="點擊查看卡片，或按住拖曳移動位置"
          >
            {/* Golden Hanging String */}
            <div className="mx-auto h-3 w-0.5 bg-amber-300 shadow" />
            <div className="transition-transform duration-200 group-hover:scale-110">
              <CardShapeFrame
                shape={card.shape}
                bgColor={card.bgColor}
                accentColor={card.accentColor}
                isNight={isNight}
                size="sm"
              >
                {card.drawingDataUrl || card.imageUrl ? (
                  <img
                    src={card.drawingDataUrl || card.imageUrl}
                    alt={card.englishText}
                    className="h-10 w-10 rounded-md object-cover sm:h-11 sm:w-11"
                    draggable={false}
                  />
                ) : (
                  <p
                    className="line-clamp-3 px-1 text-[9px] font-bold leading-tight sm:text-[10px]"
                    style={{ color: '#1f2937' }}
                  >
                    {card.englishText}
                  </p>
                )}
                <span className="mt-0.5 max-w-[68px] truncate text-[8px] font-semibold text-slate-600">
                  {card.author}
                </span>
              </CardShapeFrame>
            </div>

            {/* Media Indicators */}
            <div className="pointer-events-none absolute -bottom-1 -right-1 flex gap-0.5">
              {card.audioDataUrl && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-white shadow">
                  <Mic className="h-2.5 w-2.5" />
                </span>
              )}
              {card.videoUrl && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-white shadow">
                  <Video className="h-2.5 w-2.5" />
                </span>
              )}
            </div>
          </div>
        ))}

        {/* Empty State Prompt if no cards */}
        {cards.length === 0 && (
          <button
            onClick={onOpenEditor}
            className="absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-amber-400 px-5 py-3 font-bold text-slate-900 shadow-xl transition hover:scale-105"
          >
            <Sparkles className="h-5 w-5" />
            掛上第一張英文祝福卡片！
          </button>
        )}

        {/* Santa Claus Decoration (Right side of tree) */}
        <div
          onClick={handleSantaClick}
          className="group absolute bottom-10 right-[6%] z-20 cursor-pointer sm:right-[14%]"
          title="點點聖誕老公公！"
        >
          {santaBubble && (
            <div className="absolute -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 text-xs font-bold text-rose-700 shadow-lg">
              {santaBubble}
            </div>
          )}
          <svg
            width="125"
            height="145"
            viewBox="0 0 130 150"
            className={`transition-transform group-hover:scale-105 ${
              santaWaving ? 'animate-santa-wave' : ''
            }`}
          >
            {/* Gift Sack */}
            <ellipse cx="98" cy="108" rx="22" ry="28" fill="#8b4513" />
            <path d="M88 84 L108 84 L104 94 L92 94 Z" fill="#a0522d" />
            {/* Body */}
            <ellipse cx="60" cy="105" rx="34" ry="34" fill="#dc2626" />
            {/* Belt */}
            <rect x="27" y="103" width="66" height="9" fill="#1e293b" />
            <rect x="52" y="101" width="16" height="13" rx="2" fill="#fbbf24" />
            {/* Boots */}
            <ellipse cx="45" cy="138" rx="12" ry="7" fill="#1e293b" />
            <ellipse cx="75" cy="138" rx="12" ry="7" fill="#1e293b" />
            {/* Head */}
            <circle cx="60" cy="56" r="22" fill="#fed7aa" />
            {/* Beard */}
            <path
              d="M38 58 Q60 95 82 58 Q75 74 60 76 Q45 74 38 58 Z"
              fill="#ffffff"
            />
            <ellipse cx="60" cy="66" rx="18" ry="14" fill="#ffffff" />
            {/* Eyes & Nose */}
            <circle cx="52" cy="52" r="2.6" fill="#1e293b" />
            <circle cx="68" cy="52" r="2.6" fill="#1e293b" />
            <circle cx="60" cy="57" r="4" fill="#ef4444" />
            {/* Santa Hat */}
            <path d="M36 44 Q60 10 86 44 Z" fill="#dc2626" />
            <rect x="34" y="40" width="52" height="10" rx="5" fill="#ffffff" />
            <circle cx="88" cy="30" r="7" fill="#ffffff" />
            {/* Waving Arm */}
            <path
              d="M28 96 Q12 78 20 64"
              fill="none"
              stroke="#dc2626"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <circle cx="20" cy="63" r="6" fill="#ffffff" />
          </svg>
        </div>

        {/* Christmas Presents at Base of Tree */}
        <div className="absolute bottom-8 left-[14%] z-20 flex items-end gap-2 sm:left-[26%]">
          {giftBubble && (
            <div className="absolute -top-12 left-4 whitespace-nowrap rounded-xl bg-white px-3 py-1 text-xs font-bold text-emerald-700 shadow-lg">
              {giftBubble}
            </div>
          )}
          {/* Gift 1 */}
          <button
            onClick={() => handleGiftClick(0)}
            className="transition hover:-translate-y-1"
            title="點開禮物驚喜"
          >
            <svg width="52" height="48" viewBox="0 0 52 48">
              <rect x="4" y="14" width="44" height="32" rx="4" fill="#ef4444" />
              <rect x="2" y="10" width="48" height="8" rx="3" fill="#dc2626" />
              <rect x="22" y="10" width="8" height="36" fill="#fbbf24" />
              <path d="M26 10 Q16 0 18 10 Q22 12 26 10 Z" fill="#fbbf24" />
              <path d="M26 10 Q36 0 34 10 Q30 12 26 10 Z" fill="#fbbf24" />
            </svg>
          </button>
          {/* Gift 2 */}
          <button
            onClick={() => handleGiftClick(1)}
            className="transition hover:-translate-y-1"
            title="點開禮物驚喜"
          >
            <svg width="44" height="40" viewBox="0 0 44 40">
              <rect x="4" y="12" width="36" height="26" rx="4" fill="#3b82f6" />
              <rect x="2" y="8" width="40" height="7" rx="3" fill="#2563eb" />
              <rect x="18" y="8" width="8" height="30" fill="#fde047" />
            </svg>
          </button>
          {/* Gift 3 */}
          <button
            onClick={() => handleGiftClick(2)}
            className="transition hover:-translate-y-1"
            title="點開禮物驚喜"
          >
            <svg width="48" height="44" viewBox="0 0 48 44">
              <rect x="4" y="12" width="40" height="30" rx="4" fill="#10b981" />
              <rect x="2" y="8" width="44" height="7" rx="3" fill="#059669" />
              <rect x="20" y="8" width="8" height="34" fill="#f43f5e" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
