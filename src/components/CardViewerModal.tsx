import React from 'react';
import { X, Volume2, Edit3, Trash2, Lock } from 'lucide-react';
import { CardData } from '../types';
import { speakEnglish } from '../utils/speech';

interface CardViewerModalProps {
  card: CardData;
  isAdmin: boolean;
  onClose: () => void;
  onEdit: (card: CardData) => void;
  onDelete: (id: string) => void;
}

function getYouTubeEmbed(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export const CardViewerModal: React.FC<CardViewerModalProps> = ({
  card,
  isAdmin,
  onClose,
  onEdit,
  onDelete,
}) => {
  const youtubeEmbed = card.videoUrl ? getYouTubeEmbed(card.videoUrl) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border-4 shadow-2xl"
        style={{
          backgroundColor: card.bgColor,
          borderColor: card.accentColor,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div
          className="flex items-center justify-between px-5 py-3 text-white"
          style={{ backgroundColor: card.accentColor }}
        >
          <span className="font-display text-base font-bold">
            🎄 From: {card.author}
          </span>
          <button
            onClick={onClose}
            className="rounded-full p-1 transition hover:bg-white/20"
            aria-label="關閉"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex max-h-[70dvh] flex-col gap-4 overflow-y-auto p-5">
          {/* English Blessing + Pronunciation */}
          <div className="rounded-2xl bg-white/85 p-4 text-center shadow-sm">
            <p className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              “{card.englishText}”
            </p>
            {card.chineseNote && (
              <p className="mt-1.5 text-sm font-medium text-slate-600">
                {card.chineseNote}
              </p>
            )}
            <button
              onClick={() => speakEnglish(card.englishText)}
              className="mx-auto mt-3 flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-1.5 text-xs font-bold text-slate-900 shadow transition hover:bg-amber-300"
            >
              <Volume2 className="h-4 w-4" />
              聽聽英文怎麼唸 (Listen)
            </button>
          </div>

          {/* Drawing & Image */}
          {card.drawingDataUrl && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2">
              <img
                src={card.drawingDataUrl}
                alt="Kid's drawing"
                className="mx-auto max-h-56 rounded-xl object-contain"
              />
            </div>
          )}

          {card.imageUrl && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2">
              <img
                src={card.imageUrl}
                alt="Card picture"
                className="mx-auto max-h-56 rounded-xl object-contain"
              />
            </div>
          )}

          {/* Recorded Voice */}
          {card.audioDataUrl && (
            <div className="rounded-2xl bg-white/90 p-3 shadow-sm">
              <p className="mb-1.5 text-xs font-bold text-rose-700">
                🎤 小朋友的語音祝福：
              </p>
              <audio controls src={card.audioDataUrl} className="h-9 w-full" />
            </div>
          )}

          {/* Video */}
          {card.videoUrl && (
            <div className="rounded-2xl bg-white/90 p-3 shadow-sm">
              <p className="mb-1.5 text-xs font-bold text-indigo-700">
                🎬 聖誕祝福影片：
              </p>
              {youtubeEmbed ? (
                <iframe
                  src={youtubeEmbed}
                  title="Christmas Video"
                  className="aspect-video w-full rounded-xl"
                  allowFullScreen
                />
              ) : (
                <video
                  controls
                  playsInline
                  src={card.videoUrl}
                  className="max-h-56 w-full rounded-xl bg-black object-contain"
                />
              )}
            </div>
          )}
        </div>

        {/* Footer Actions (Admin Only) */}
        <div className="flex items-center justify-between border-t border-black/10 bg-white/60 px-5 py-3">
          {isAdmin ? (
            <>
              <button
                onClick={() => onDelete(card.id)}
                className="flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
                取下卡片
              </button>
              <button
                onClick={() => onEdit(card)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                <Edit3 className="h-4 w-4" />
                編輯卡片
              </button>
            </>
          ) : (
            <div className="flex w-full items-center justify-between text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1">
                <Lock className="h-3.5 w-3.5" />
                僅管理者可編輯或取下卡片
              </span>
              <button
                onClick={onClose}
                className="rounded-xl bg-slate-900/10 px-3 py-1 font-bold text-slate-700 hover:bg-slate-900/20"
              >
                關閉
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
