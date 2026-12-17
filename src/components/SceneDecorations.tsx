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
  { x: 50, y: 19, color: '#FF4D4D', delay: '0s' },
  { x: 45, y: 24, color: '#FFD93D', delay: '0.4s' },
  { x: 55, y: 26, color: '#4ADE80', delay: '0.8s' },
  { x: 41, y: 32, color: '#38BDF8', delay: '0.2s' },
  { x: 50, y: 33, color: '#F472B6', delay: '1.1s' },
  { x: 59, y: 34, color: '#FFD93D', delay: '0.6s' },
  { x: 36, y: 42, color: '#FF4D4D', delay: '0.9s' },
  { x: 45, y: 44, color: '#4ADE80', delay: '0.3s' },
  { x: 55, y: 43, color: '#38BDF8', delay: '1.3s' },
  { x: 64, y: 45, color: '#F472B6', delay: '0.5s' },
  { x: 31, y: 54, color: '#FFD93D', delay: '0.7s' },
  { x: 41, y: 56, color: '#FF4D4D', delay: '1.2s' },
  { x: 51, y: 57, color: '#38BDF8', delay: '0.1s' },
  { x: 61, y: 55, color: '#4ADE80', delay: '0.8s' },
  { x: 69, y: 56, color: '#F472B6', delay: '0.4s' },
  { x: 25, y: 67, color: '#4ADE80', delay: '1.0s' },
  { x: 35, y: 68, color: '#FFD93D', delay: '0.2s' },
  { x: 46, y: 69, color: '#FF4D4D', delay: '0.6s' },
  { x: 57, y: 69, color: '#38BDF8', delay: '1.4s' },
  { x: 67, y: 68, color: '#F472B6', delay: '0.5s' },
  { x: 75, y: 67, color: '#FFD93D', delay: '0.9s' },
];

const GIFT_MESSAGES = [
  '🎁 Joy & Happiness!',
  '🎁 Peace & Love!',
  '🎁 Merry Christmas!',
  '🎁 Best Wishes!',
  '🎁 Warm Hugs & Cheer!',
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
  const [snowmanBubble, setSnowmanBubble] = useState<string | null>(null);
  const [giftBubble, setGiftBubble] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    startX: number;
    startY: number;
    hasMoved: boolean;
  } | null>(null);
  const suppressClickRef = React.useRef(false);

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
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
      Array.from({ length: 42 }, (_, i) => ({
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

  const handleSnowmanClick = () => {
    setSnowmanBubble('Let it snow! Happy Holidays! ⛄');
    speakEnglish('Let it snow! Happy Holidays!');
    setTimeout(() => setSnowmanBubble(null), 3000);
  };

  const handleGiftClick = (idx: number) => {
    const msg = GIFT_MESSAGES[idx % GIFT_MESSAGES.length];
    setGiftBubble(msg);
    speakEnglish(msg.replace('🎁 ', ''));
    setTimeout(() => setGiftBubble(null), 2600);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return;
    const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    if (!dragState.hasMoved && dist < 8) return;

    if (!dragState.hasMoved) {
      setDragState({ ...dragState, hasMoved: true });
      suppressClickRef.current = true;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onMoveCard(
      dragState.id,
      Math.max(15, Math.min(85, x)),
      Math.max(15, Math.min(78, y)),
    );
  };

  const endDrag = () => {
    if (dragState?.hasMoved) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
    }
    setDragState(null);
  };

  return (
    <div
      className={`relative min-h-[100dvh] w-full overflow-hidden pt-16 transition-colors duration-1000 sm:pt-12 ${
        isNight
          ? 'bg-gradient-to-b from-[#060f26] via-[#0d2148] to-[#1c3866]'
          : 'bg-gradient-to-b from-[#65bef2] via-[#a2daf8] to-[#e7f6ff]'
      }`}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
    >
      {/* Night Aurora + Stars + Moon + Sleigh / Day Sun + Clouds */}
      {isNight ? (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-r from-emerald-500/10 via-sky-400/10 to-purple-500/15 blur-3xl" />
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
                boxShadow: '0 0 8px rgba(254, 249, 195, 0.95)',
              }}
            />
          ))}
          {/* Crescent Moon */}
          <div className="pointer-events-none absolute right-10 top-16 sm:right-20 sm:top-20">
            <div className="relative h-16 w-16 rounded-full bg-amber-200 shadow-[0_0_45px_rgba(253,230,138,0.75)]">
              <div className="absolute -right-2 -top-1 h-14 w-14 rounded-full bg-[#091839]" />
            </div>
          </div>
          {/* Flying Santa Sleigh Silhouette in Night Sky */}
          <div className="animate-sleigh pointer-events-none absolute left-0 top-24 z-10">
            <svg width="160" height="44" viewBox="0 0 160 44" opacity="0.85">
              <path
                d="M10 30 Q22 36 38 30 L42 22 L18 22 Z"
                fill="#fde68a"
              />
              <circle cx="26" cy="18" r="5" fill="#fde68a" />
              <line x1="42" y1="26" x2="72" y2="24" stroke="#fde68a" strokeWidth="1.5" />
              {/* Reindeer 1 */}
              <ellipse cx="86" cy="24" rx="9" ry="5" fill="#fde68a" />
              <circle cx="95" cy="18" r="3.5" fill="#fde68a" />
              <circle cx="98" cy="18" r="1.5" fill="#ef4444" />
              {/* Reindeer 2 */}
              <ellipse cx="118" cy="22" rx="9" ry="5" fill="#fde68a" />
              <circle cx="127" cy="16" r="3.5" fill="#fde68a" />
              <circle cx="130" cy="16" r="1.8" fill="#ef4444" />
            </svg>
          </div>
        </>
      ) : (
        <>
          <div className="pointer-events-none absolute right-10 top-14 h-20 w-20 rounded-full bg-amber-300 shadow-[0_0_55px_rgba(252,211,77,0.9)] sm:right-20" />
          <div className="pointer-events-none absolute left-[8%] top-20 h-10 w-28 rounded-full bg-white/85 blur-[1px]" />
          <div className="pointer-events-none absolute left-[12%] top-16 h-10 w-16 rounded-full bg-white/90" />
          <div className="pointer-events-none absolute right-[25%] top-28 h-8 w-24 rounded-full bg-white/75" />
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

      {/* Distant Pine Forest Silhouettes */}
      <div className="pointer-events-none absolute bottom-24 left-0 right-0 flex justify-between px-4 opacity-45">
        <svg width="160" height="90" viewBox="0 0 160 90">
          <polygon points="30,10 5,85 55,85" fill={isNight ? '#0f2942' : '#5b9aa9'} />
          <polygon points="75,20 45,85 105,85" fill={isNight ? '#133352' : '#69a8b8'} />
          <polygon points="125,14 98,85 152,85" fill={isNight ? '#0f2942' : '#5b9aa9'} />
        </svg>
        <svg width="160" height="90" viewBox="0 0 160 90">
          <polygon points="35,14 8,85 62,85" fill={isNight ? '#0f2942' : '#5b9aa9'} />
          <polygon points="90,8 58,85 122,85" fill={isNight ? '#133352' : '#69a8b8'} />
          <polygon points="135,24 112,85 158,85" fill={isNight ? '#0f2942' : '#5b9aa9'} />
        </svg>
      </div>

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
      <div className="pointer-events-none absolute bottom-20 left-4 hidden sm:block lg:left-10">
        <svg width="130" height="106" viewBox="0 0 130 106">
          <rect x="88" y="14" width="14" height="26" fill="#7c2d12" />
          <circle cx="95" cy="8" r="5" fill="#ffffff" opacity="0.7" />
          <circle cx="101" cy="2" r="4" fill="#ffffff" opacity="0.5" />
          <polygon points="65,10 10,50 120,50" fill="#991b1b" />
          <polygon points="65,10 8,50 22,50 65,18 108,50 122,50" fill="#ffffff" />
          <rect x="24" y="50" width="82" height="48" rx="4" fill="#d9b38c" />
          <rect x="56" y="66" width="18" height="32" rx="2" fill="#6b4423" />
          <circle cx="65" cy="58" r="5" fill="#15803d" stroke="#dc2626" strokeWidth="2" />
          <rect
            x="32"
            y="60"
            width="16"
            height="16"
            rx="2"
            fill={isNight ? '#fde047' : '#bae6fd'}
            stroke="#5c3a21"
            strokeWidth="2"
          />
          <rect
            x="82"
            y="60"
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
      <div className="relative mx-auto mt-16 h-[680px] w-full max-w-[960px] select-none sm:mt-12">
        {/* Big Splendid Christmas Tree SVG */}
        <svg
          viewBox="0 0 600 620"
          className="pointer-events-none mx-auto h-full w-full drop-shadow-2xl"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <radialGradient id="nightTreeGlow" cx="50%" cy="45%" r="52%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.35" />
              <stop offset="65%" stopColor="#fbbf24" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pineTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNight ? '#1d6b41' : '#31965f'} />
              <stop offset="100%" stopColor={isNight ? '#114228' : '#1f6b41'} />
            </linearGradient>
            <linearGradient id="pineMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNight ? '#175a36' : '#298250'} />
              <stop offset="100%" stopColor={isNight ? '#0e3a23' : '#185935'} />
            </linearGradient>
            <linearGradient id="pineBot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNight ? '#134d2e' : '#227245'} />
              <stop offset="100%" stopColor={isNight ? '#0a2d1b' : '#134729'} />
            </linearGradient>
          </defs>

          {isNight && <circle cx="300" cy="290" r="275" fill="url(#nightTreeGlow)" />}

          {/* Red & Gold Tree Skirt */}
          <ellipse cx="300" cy="552" rx="135" ry="26" fill="#b91c1c" />
          <ellipse
            cx="300"
            cy="552"
            rx="125"
            ry="20"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="3"
            strokeDasharray="8 6"
          />

          {/* Trunk */}
          <rect x="270" y="485" width="60" height="72" rx="8" fill="#6b3e26" />

          {/* Bottom Tier + Snow Tips */}
          <path d="M300 260 L105 495 Q300 525 495 495 Z" fill="url(#pineBot)" />
          <path
            d="M105 495 Q135 504 165 495 Q200 506 235 497 Q270 507 300 499 Q335 507 370 497 Q405 506 440 496 Q470 503 495 495"
            fill="none"
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Middle-Bottom Tier + Snow Tips */}
          <path d="M300 188 L138 395 Q300 422 462 395 Z" fill="url(#pineMid)" />
          <path
            d="M138 395 Q172 405 210 396 Q255 408 300 400 Q345 408 390 396 Q428 405 462 395"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Middle-Top Tier + Snow Tips */}
          <path d="M300 118 L172 295 Q300 318 428 295 Z" fill="url(#pineTop)" />
          <path
            d="M172 295 Q215 304 255 297 Q300 306 345 297 Q388 304 428 295"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Top Tier */}
          <path d="M300 66 L212 195 Q300 214 388 195 Z" fill="url(#pineTop)" />

          {/* Sparkling Golden & Red Beaded Garlands */}
          <path
            d="M232 168 Q300 206 368 168"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="2 10"
          />
          <path
            d="M232 174 Q300 212 368 174"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.85"
          />

          <path
            d="M192 266 Q300 318 408 266"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="2 11"
          />
          <path
            d="M192 273 Q300 325 408 273"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
          />

          <path
            d="M154 374 Q300 434 446 374"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="2 12"
          />
          <path
            d="M154 382 Q300 442 446 382"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
          />

          <path
            d="M126 472 Q300 526 474 472"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="2 13"
          />

          {/* Shiny Baubles & Ornaments Built Onto Tree */}
          <circle cx="272" cy="155" r="8" fill="#ef4444" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="332" cy="162" r="8" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="242" cy="245" r="9" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="305" cy="238" r="9" fill="#ef4444" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="362" cy="252" r="9" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="205" cy="348" r="10" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="280" cy="340" r="10" fill="#f43f5e" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="348" cy="352" r="10" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="408" cy="345" r="10" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="170" cy="455" r="11" fill="#ef4444" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="248" cy="462" r="11" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="338" cy="460" r="11" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="425" cy="452" r="11" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />

          {/* Red Velvet Bows on Tree */}
          <g transform="translate(300, 128)">
            <path d="M0,0 Q-14,-10 -14,2 Q-14,10 0,3 Q14,10 14,2 Q14,-10 0,0 Z" fill="#dc2626" />
            <circle cx="0" cy="1" r="3.5" fill="#fbbf24" />
          </g>
          <g transform="translate(222, 315)">
            <path d="M0,0 Q-14,-10 -14,2 Q-14,10 0,3 Q14,10 14,2 Q14,-10 0,0 Z" fill="#dc2626" />
            <circle cx="0" cy="1" r="3.5" fill="#fbbf24" />
          </g>
          <g transform="translate(382, 312)">
            <path d="M0,0 Q-14,-10 -14,2 Q-14,10 0,3 Q14,10 14,2 Q14,-10 0,0 Z" fill="#dc2626" />
            <circle cx="0" cy="1" r="3.5" fill="#fbbf24" />
          </g>

          {/* Radiant Starburst Topper */}
          <g transform="translate(300, 52)">
            {isNight && (
              <>
                <circle cx="0" cy="0" r="46" fill="#fde047" opacity="0.28" />
                <g className="animate-star-spin" opacity="0.65">
                  <line x1="-42" y1="0" x2="42" y2="0" stroke="#fef08a" strokeWidth="2" />
                  <line x1="0" y1="-42" x2="0" y2="42" stroke="#fef08a" strokeWidth="2" />
                  <line x1="-28" y1="-28" x2="28" y2="28" stroke="#fef08a" strokeWidth="1.5" />
                  <line x1="28" y1="-28" x2="-28" y2="28" stroke="#fef08a" strokeWidth="1.5" />
                </g>
              </>
            )}
            <polygon
              points="0,-32 9,-10 32,-9 14,6 20,28 0,15 -20,28 -14,6 -32,-9 -9,-10"
              fill="#fbbf24"
              stroke="#fef08a"
              strokeWidth="2.5"
            />
          </g>
        </svg>

        {/* Fairy Lights (Extra Glowing at Night!) */}
        {TREE_LIGHTS.map((light, idx) => (
          <div
            key={idx}
            className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-700 ${
              isNight ? 'animate-light-pulse h-4 w-4' : 'h-2.5 w-2.5 opacity-85'
            }`}
            style={{
              left: `${light.x}%`,
              top: `${light.y}%`,
              backgroundColor: light.color,
              animationDelay: light.delay,
              boxShadow: isNight
                ? `0 0 14px 5px ${light.color}, 0 0 26px 8px ${light.color}88`
                : '0 1px 2px rgba(0,0,0,0.2)',
            }}
          />
        ))}

        {/* Hanging Blessing Cards on the Tree */}
        {cards.map((card) => (
          <div
            key={card.id}
            style={{ left: `${card.x}%`, top: `${card.y}%` }}
            className="animate-sway group absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer touch-none"
            onPointerDown={(e) => {
              e.stopPropagation();
              suppressClickRef.current = false;
              setDragState({
                id: card.id,
                startX: e.clientX,
                startY: e.clientY,
                hasMoved: false,
              });
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (suppressClickRef.current) return;
              onSelectCard(card);
            }}
            title={`${card.englishText} — 點擊查看或按住拖曳`}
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
                    className="h-9 w-9 rounded-md object-cover sm:h-10 sm:w-10"
                    draggable={false}
                  />
                ) : (
                  <p className="line-clamp-2 max-w-[66px] break-words text-[9px] font-bold leading-tight text-slate-800 sm:max-w-[74px] sm:text-[10px]">
                    {card.englishText}
                  </p>
                )}
                <span className="mt-0.5 max-w-[60px] truncate text-[8px] font-semibold text-slate-600">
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

        {/* Empty State Prompt */}
        {cards.length === 0 && (
          <button
            onClick={onOpenEditor}
            className="absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-amber-400 px-5 py-3 font-bold text-slate-900 shadow-xl transition hover:scale-105"
          >
            <Sparkles className="h-5 w-5" />
            掛上第一張英文祝福卡片！
          </button>
        )}

        {/* Cheerful Snowman Decoration (Left of Tree) */}
        <div
          onClick={handleSnowmanClick}
          className="group absolute bottom-12 left-[6%] z-20 cursor-pointer sm:left-[12%]"
          title="點點雪人！"
        >
          {snowmanBubble && (
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 text-xs font-bold text-sky-700 shadow-lg">
              {snowmanBubble}
            </div>
          )}
          <svg
            width="95"
            height="120"
            viewBox="0 0 100 125"
            className="animate-snowman-wobble transition-transform group-hover:scale-105"
          >
            <circle cx="50" cy="92" r="26" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="50" cy="54" r="19" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            {/* Buttons */}
            <circle cx="50" cy="84" r="2.5" fill="#1e293b" />
            <circle cx="50" cy="94" r="2.5" fill="#1e293b" />
            {/* Red Scarf + Fluttering Tail */}
            <rect x="33" y="68" width="34" height="8" rx="4" fill="#dc2626" />
            <path d="M56 72 L66 90 L58 92 L50 74 Z" fill="#dc2626" className="animate-scarf" />
            {/* Blinking Eyes & Carrot Nose */}
            <circle cx="43" cy="50" r="2.3" fill="#1e293b" className="animate-blink" />
            <circle cx="57" cy="50" r="2.3" fill="#1e293b" className="animate-blink" />
            <polygon points="50,53 66,57 50,59" fill="#f97316" />
            {/* Top Hat */}
            <rect x="30" y="34" width="40" height="5" rx="2" fill="#1e293b" />
            <rect x="36" y="16" width="28" height="19" rx="3" fill="#1e293b" />
            <rect x="36" y="30" width="28" height="4" fill="#dc2626" />
            {/* Waving Stick Arms */}
            <line
              x1="32"
              y1="78"
              x2="12"
              y2="66"
              stroke="#78350f"
              strokeWidth="3"
              strokeLinecap="round"
              className="animate-snowman-arm-left"
            />
            <line
              x1="68"
              y1="78"
              x2="88"
              y2="64"
              stroke="#78350f"
              strokeWidth="3"
              strokeLinecap="round"
              className="animate-snowman-arm-right"
            />
          </svg>
        </div>

        {/* Santa Claus Decoration (Right side of tree) */}
        <div
          onClick={handleSantaClick}
          className="group absolute bottom-10 right-[5%] z-20 cursor-pointer sm:right-[12%]"
          title="點點聖誕老公公！"
        >
          {santaBubble && (
            <div className="absolute -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 text-xs font-bold text-rose-700 shadow-lg">
              {santaBubble}
            </div>
          )}
          <svg
            width="130"
            height="150"
            viewBox="0 0 130 150"
            className={`animate-santa-bounce transition-transform group-hover:scale-105 ${
              santaWaving ? 'animate-santa-wave' : ''
            }`}
          >
            <ellipse cx="98" cy="108" rx="22" ry="28" fill="#8b4513" />
            <path d="M88 84 L108 84 L104 94 L92 94 Z" fill="#a0522d" />
            <ellipse cx="60" cy="105" rx="34" ry="34" fill="#dc2626" />
            <rect x="27" y="103" width="66" height="9" fill="#1e293b" />
            <rect x="52" y="101" width="16" height="13" rx="2" fill="#fbbf24" />
            <ellipse cx="45" cy="138" rx="12" ry="7" fill="#1e293b" />
            <ellipse cx="75" cy="138" rx="12" ry="7" fill="#1e293b" />
            <circle cx="60" cy="56" r="22" fill="#fed7aa" />
            <path
              d="M38 58 Q60 95 82 58 Q75 74 60 76 Q45 74 38 58 Z"
              fill="#ffffff"
            />
            <ellipse cx="60" cy="66" rx="18" ry="14" fill="#ffffff" />
            <circle cx="52" cy="52" r="2.6" fill="#1e293b" className="animate-blink" />
            <circle cx="68" cy="52" r="2.6" fill="#1e293b" className="animate-blink" />
            <circle cx="60" cy="57" r="4" fill="#ef4444" />
            <path d="M36 44 Q60 10 86 44 Z" fill="#dc2626" />
            <rect x="34" y="40" width="52" height="10" rx="5" fill="#ffffff" />
            <circle cx="88" cy="30" r="7" fill="#ffffff" />
            <g className="animate-santa-arm">
              <path
                d="M28 96 Q12 78 20 64"
                fill="none"
                stroke="#dc2626"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle cx="20" cy="63" r="6" fill="#ffffff" />
            </g>
          </svg>
        </div>

        {/* Richer Stack of Christmas Presents at Base of Tree */}
        <div className="absolute bottom-7 left-[18%] z-20 flex items-end gap-2 sm:left-[28%]">
          {giftBubble && (
            <div className="absolute -top-12 left-6 whitespace-nowrap rounded-xl bg-white px-3 py-1 text-xs font-bold text-emerald-700 shadow-lg">
              {giftBubble}
            </div>
          )}
          <button
            onClick={() => handleGiftClick(0)}
            className="transition hover:-translate-y-1"
            title="點開禮物驚喜"
          >
            <svg width="54" height="50" viewBox="0 0 54 50">
              <rect x="4" y="14" width="46" height="34" rx="4" fill="#ef4444" />
              <rect x="2" y="10" width="50" height="8" rx="3" fill="#dc2626" />
              <rect x="23" y="10" width="8" height="38" fill="#fbbf24" />
              <path d="M27 10 Q16 0 18 10 Q22 12 27 10 Z" fill="#fbbf24" />
              <path d="M27 10 Q38 0 36 10 Q31 12 27 10 Z" fill="#fbbf24" />
            </svg>
          </button>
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
          <button
            onClick={() => handleGiftClick(2)}
            className="transition hover:-translate-y-1"
            title="點開禮物驚喜"
          >
            <svg width="50" height="46" viewBox="0 0 50 46">
              <rect x="4" y="12" width="42" height="32" rx="4" fill="#10b981" />
              <rect x="2" y="8" width="46" height="7" rx="3" fill="#059669" />
              <rect x="21" y="8" width="8" height="36" fill="#f43f5e" />
              <circle cx="12" cy="28" r="2.5" fill="#a7f3d0" />
              <circle cx="38" cy="24" r="2.5" fill="#a7f3d0" />
            </svg>
          </button>
          <button
            onClick={() => handleGiftClick(3)}
            className="hidden transition hover:-translate-y-1 sm:block"
            title="點開禮物驚喜"
          >
            <svg width="42" height="38" viewBox="0 0 42 38">
              <rect x="3" y="10" width="36" height="26" rx="4" fill="#a855f7" />
              <rect x="1" y="6" width="40" height="7" rx="3" fill="#9333ea" />
              <rect x="17" y="6" width="8" height="30" fill="#fde047" />
            </svg>
          </button>
          <button
            onClick={() => handleGiftClick(4)}
            className="hidden transition hover:-translate-y-1 md:block"
            title="點開禮物驚喜"
          >
            <svg width="46" height="42" viewBox="0 0 46 42">
              <rect x="3" y="12" width="40" height="28" rx="4" fill="#f59e0b" />
              <rect x="1" y="8" width="44" height="7" rx="3" fill="#d97706" />
              <rect x="19" y="8" width="8" height="32" fill="#dc2626" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
