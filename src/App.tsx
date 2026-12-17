import React, { useEffect, useState } from 'react';
import {
  Plus,
  Sun,
  Moon,
  Clock,
  Download,
  Upload,
  Sparkles,
  Lock,
  Unlock,
  Music,
  VolumeX,
} from 'lucide-react';
import { CardData, DayNightMode } from './types';
import {
  deleteCard,
  loadCards,
  pickTreeSpot,
  replaceAllCards,
  saveCard,
} from './utils/storage';
import { christmasMusic } from './utils/music';
import { SceneDecorations } from './components/SceneDecorations';
import { CardEditorModal } from './components/CardEditorModal';
import { CardViewerModal } from './components/CardViewerModal';
import { AdminLoginModal } from './components/AdminLoginModal';

const ADMIN_SESSION_KEY = 'christmas_tree_admin_v1';

function checkIsEveningNow(): boolean {
  const hour = new Date().getHours();
  return hour >= 18 || hour < 6;
}

export default function App() {
  const [cards, setCards] = useState<CardData[]>([]);
  const [mode, setMode] = useState<DayNightMode>('auto');
  const [autoIsNight, setAutoIsNight] = useState<boolean>(checkIsEveningNow);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CardData | null>(null);
  const [viewingCard, setViewingCard] = useState<CardData | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(
    () => sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true',
  );
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  useEffect(() => {
    return () => {
      christmasMusic.stop();
    };
  }, []);

  useEffect(() => {
    loadCards().then(setCards);
  }, []);

  // Re-check local clock every minute in auto mode
  useEffect(() => {
    const timer = window.setInterval(() => {
      setAutoIsNight(checkIsEveningNow());
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const isNight = mode === 'auto' ? autoIsNight : mode === 'night';

  const handleToggleDayNight = () => {
    // Quick toggle between day and night; if auto, switch to opposite of current state
    setMode(isNight ? 'day' : 'night');
  };

  const handleSaveCard = async (
    payload: Omit<CardData, 'id' | 'x' | 'y' | 'createdAt'>,
    existingId?: string,
  ) => {
    if (existingId) {
      if (!isAdmin) return;
      const target = cards.find((c) => c.id === existingId);
      if (!target) return;
      const updated: CardData = { ...target, ...payload };
      await saveCard(updated);
      setCards((prev) => prev.map((c) => (c.id === existingId ? updated : c)));
      setViewingCard(updated);
    } else {
      const spot = pickTreeSpot(cards);
      const created: CardData = {
        ...payload,
        id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        x: spot.x,
        y: spot.y,
        createdAt: Date.now(),
      };
      await saveCard(created);
      setCards((prev) => [...prev, created]);
    }
    setEditorOpen(false);
    setEditingCard(null);
  };

  const handleMoveCard = (id: string, x: number, y: number) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const moved = { ...c, x, y };
        saveCard(moved).catch(() => {});
        return moved;
      }),
    );
  };

  const handleDeleteCard = async (id: string) => {
    if (!isAdmin) return;
    await deleteCard(id);
    setCards((prev) => prev.filter((c) => c.id !== id));
    setViewingCard(null);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(cards, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `christmas-tree-cards-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          await replaceAllCards(parsed);
          setCards(parsed);
        }
      } catch {
        alert('匯入檔案格式不正確，請選擇本網站匯出的 JSON 檔案。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {/* Floating Control Header */}
      <header className="fixed left-0 right-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2 bg-slate-950/35 px-4 py-2.5 text-white backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎄</span>
          <div>
            <h1 className="font-display text-base font-bold leading-tight sm:text-lg">
              Merry English Christmas Tree
            </h1>
            <p className="text-[11px] text-white/80">
              點點卡片聽英文祝福，晚上會自動點燈喔！（共 {cards.length} 張卡片）
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Christmas Music Toggle */}
          <button
            onClick={() => setMusicPlaying(christmasMusic.toggle())}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
              musicPlaying
                ? 'bg-emerald-500 text-white shadow'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
            title={musicPlaying ? '關閉聖誕背景音樂' : '播放聖誕背景音樂'}
          >
            {musicPlaying ? (
              <>
                <Music className="h-3.5 w-3.5 animate-pulse" />
                <span>音樂開</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>聖誕音樂</span>
              </>
            )}
          </button>

          {/* Day / Night Switch */}
          <div className="flex items-center rounded-full bg-white/15 p-1 backdrop-blur">
            <button
              onClick={handleToggleDayNight}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                isNight
                  ? 'bg-amber-400 text-slate-900 shadow'
                  : 'bg-sky-100 text-sky-900 shadow'
              }`}
              title="切換白天或夜景燈光"
            >
              {isNight ? (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  夜景已點燈
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  白天模式
                </>
              )}
            </button>
            <button
              onClick={() => setMode('auto')}
              className={`ml-1 flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
                mode === 'auto'
                  ? 'bg-white/30 text-white'
                  : 'text-white/70 hover:text-white'
              }`}
              title="依當地時間自動切換（18:00 後自動點燈）"
            >
              <Clock className="h-3 w-3" />
              自動
            </button>
          </div>

          {/* Add Card Button */}
          <button
            onClick={() => {
              setEditingCard(null);
              setEditorOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:scale-105 hover:bg-rose-500 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            製作祝福卡片
          </button>

          {/* Export / Import (Import Admin Only) */}
          <button
            onClick={handleExportJson}
            className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/25"
            title="匯出所有卡片分享檔"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">匯出</span>
          </button>
          {isAdmin && (
            <label
              className="flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/25"
              title="匯入卡片分享檔"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">匯入</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />
            </label>
          )}

          {/* Admin Login / Logout */}
          {isAdmin ? (
            <button
              onClick={() => {
                sessionStorage.removeItem(ADMIN_SESSION_KEY);
                setIsAdmin(false);
              }}
              className="flex items-center gap-1 rounded-full bg-emerald-500/85 px-3 py-2 text-xs font-bold text-white shadow transition hover:bg-emerald-500"
              title="點擊登出管理者模式"
            >
              <Unlock className="h-3.5 w-3.5" />
              <span>管理者（登出）</span>
            </button>
          ) : (
            <button
              onClick={() => setAdminLoginOpen(true)}
              className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/25"
              title="管理者登入"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>管理者</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Christmas Scene */}
      <SceneDecorations
        isNight={isNight}
        cards={cards}
        onSelectCard={(card) => setViewingCard(card)}
        onMoveCard={handleMoveCard}
        onOpenEditor={() => {
          setEditingCard(null);
          setEditorOpen(true);
        }}
      />

      {/* Helpful Bottom Tip */}
      <div className="pointer-events-none fixed bottom-3 left-1/2 z-30 -translate-x-1/2 rounded-full bg-slate-900/70 px-4 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur">
        <Sparkles className="mr-1 inline h-3 w-3 text-amber-300" />
        小提示：點擊卡片聽英文發音、按住卡片可拖曳位置，點點聖誕老公公與禮物有驚喜！
      </div>

      {/* Card Editor Modal */}
      {editorOpen && (
        <CardEditorModal
          initialCard={editingCard}
          onSave={handleSaveCard}
          onClose={() => {
            setEditorOpen(false);
            setEditingCard(null);
          }}
        />
      )}

      {/* Card Viewer Modal */}
      {viewingCard && (
        <CardViewerModal
          card={viewingCard}
          isAdmin={isAdmin}
          onClose={() => setViewingCard(null)}
          onEdit={(card) => {
            if (!isAdmin) return;
            setViewingCard(null);
            setEditingCard(card);
            setEditorOpen(true);
          }}
          onDelete={handleDeleteCard}
        />
      )}

      {/* Admin Login Modal */}
      {adminLoginOpen && (
        <AdminLoginModal
          onSuccess={() => {
            sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
            setIsAdmin(true);
            setAdminLoginOpen(false);
          }}
          onClose={() => setAdminLoginOpen(false)}
        />
      )}
    </div>
  );
}
