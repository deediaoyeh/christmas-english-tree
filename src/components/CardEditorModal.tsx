import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Volume2,
  Palette,
  Image as ImageIcon,
  Mic,
  Square,
  Video,
  Trash2,
  Eraser,
  Sparkles,
  Check,
  Upload,
} from 'lucide-react';
import { CardData, CardShape } from '../types';
import {
  CARD_COLOR_PALETTES,
  CARD_TEMPLATES,
  ENGLISH_PHRASES,
} from '../data/englishPhrases';
import { speakEnglish } from '../utils/speech';
import { CardShapeFrame } from './CardShapeFrame';

interface CardEditorModalProps {
  initialCard?: CardData | null;
  onSave: (card: Omit<CardData, 'id' | 'x' | 'y' | 'createdAt'>, existingId?: string) => void;
  onClose: () => void;
}

type EditorTab = 'text' | 'draw' | 'image' | 'media';

const BRUSH_COLORS = ['#dc2626', '#16a34a', '#d97706', '#2563eb', '#9333ea', '#1e293b'];
const STICKERS = ['🎄', '⭐', '❄️', '🎅', '🎁', '🔔', '❤️'];

function pickSupportedMimeType(candidates: string[]): string | undefined {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) {
    return undefined;
  }
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

export const CardEditorModal: React.FC<CardEditorModalProps> = ({
  initialCard,
  onSave,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('text');
  const [author, setAuthor] = useState(initialCard?.author ?? '');
  const [englishText, setEnglishText] = useState(
    initialCard?.englishText ?? 'Merry Christmas and Happy New Year!',
  );
  const [chineseNote, setChineseNote] = useState(initialCard?.chineseNote ?? '');
  const [shape, setShape] = useState<CardShape>(initialCard?.shape ?? 'classic');
  const [bgColor, setBgColor] = useState(initialCard?.bgColor ?? '#FFFDF5');
  const [accentColor, setAccentColor] = useState(
    initialCard?.accentColor ?? '#D9383A',
  );
  const [drawingDataUrl, setDrawingDataUrl] = useState<string | undefined>(
    initialCard?.drawingDataUrl,
  );
  const [imageUrl, setImageUrl] = useState<string>(initialCard?.imageUrl ?? '');
  const [audioDataUrl, setAudioDataUrl] = useState<string | undefined>(
    initialCard?.audioDataUrl,
  );
  const [videoUrl, setVideoUrl] = useState<string>(initialCard?.videoUrl ?? '');

  // Drawing Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#dc2626');
  const [brushSize, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);

  // Audio Recorder state
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioSeconds, setAudioSeconds] = useState(0);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioTimerRef = useRef<number | null>(null);

  // Video Recorder state
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const videoRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const videoStreamRef = useRef<MediaStream | null>(null);

  const [mediaError, setMediaError] = useState<string | null>(null);

  // Initialize Canvas when opening Draw tab
  useEffect(() => {
    if (activeTab !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (drawingDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = drawingDataUrl;
    }
  }, [activeTab]);

  // Cleanup active streams on unmount
  useEffect(() => {
    return () => {
      if (audioTimerRef.current) window.clearInterval(audioTimerRef.current);
      if (videoStreamRef.current) {
        videoStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = isEraser ? '#ffffff' : brushColor;
    ctx.lineWidth = isEraser ? brushSize * 2.5 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const drawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (canvasRef.current) {
      setDrawingDataUrl(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setDrawingDataUrl(undefined);
  };

  const stampSticker = (emoji: string) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.font = '36px sans-serif';
    const x = 40 + Math.random() * (canvas.width - 100);
    const y = 50 + Math.random() * (canvas.height - 90);
    ctx.fillText(emoji, x, y);
    setDrawingDataUrl(canvas.toDataURL('image/png'));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAudioDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setMediaError('影片檔案太大囉（超過 25MB），建議錄製或上傳 20 秒內的短片。');
      return;
    }
    setMediaError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setVideoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const startAudioRecording = async () => {
    setMediaError(null);
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMediaError('此平板瀏覽器不支援直接錄音，請改用「上傳音訊」功能。');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickSupportedMimeType([
        'audio/mp4',
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/aac',
      ]);
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const actualType = recorder.mimeType || mimeType || 'audio/mp4';
        const blob = new Blob(audioChunksRef.current, { type: actualType });
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') setAudioDataUrl(reader.result);
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      audioRecorderRef.current = recorder;
      setIsRecordingAudio(true);
      setAudioSeconds(0);
      audioTimerRef.current = window.setInterval(() => {
        setAudioSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMediaError('無法存取麥克風，請確認平板瀏覽器的麥克風權限設定。');
    }
  };

  const stopAudioRecording = () => {
    if (audioTimerRef.current) {
      window.clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    audioRecorderRef.current?.stop();
    setIsRecordingAudio(false);
  };

  const startVideoRecording = async () => {
    setMediaError(null);
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMediaError('此平板瀏覽器不支援直接錄影，請改用「上傳影片檔」或貼上影片網址。');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } },
        audio: true,
      });
      videoStreamRef.current = stream;
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
        videoPreviewRef.current.play().catch(() => {});
      }
      const mimeType = pickSupportedMimeType([
        'video/mp4',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ]);
      const options: MediaRecorderOptions = { videoBitsPerSecond: 800000 };
      if (mimeType) options.mimeType = mimeType;
      const recorder = new MediaRecorder(stream, options);
      videoChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) videoChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        videoStreamRef.current = null;
        const actualType = recorder.mimeType || mimeType || 'video/mp4';
        const blob = new Blob(videoChunksRef.current, { type: actualType });
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') setVideoUrl(reader.result);
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      videoRecorderRef.current = recorder;
      setIsRecordingVideo(true);
    } catch {
      setMediaError('無法存取攝影機或麥克風，也可改用上傳短片檔或貼上影片網址。');
    }
  };

  const stopVideoRecording = () => {
    videoRecorderRef.current?.stop();
    setIsRecordingVideo(false);
  };

  const handleSubmit = () => {
    const cleanEnglish = englishText.trim() || 'Merry Christmas!';
    const cleanAuthor = author.trim() || 'Little Elf';
    onSave(
      {
        author: cleanAuthor,
        englishText: cleanEnglish,
        chineseNote: chineseNote.trim() || undefined,
        shape,
        bgColor,
        accentColor,
        drawingDataUrl,
        imageUrl: imageUrl.trim() || undefined,
        audioDataUrl,
        videoUrl: videoUrl.trim() || undefined,
      },
      initialCard?.id,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2 backdrop-blur-sm sm:p-3">
      <div className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-rose-600 to-emerald-700 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-300" />
            <h2 className="font-display text-lg font-bold sm:text-xl">
              {initialCard ? '編輯聖誕小卡片' : '製作專屬聖誕英語小卡片'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 transition hover:bg-white/20"
            aria-label="關閉"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 sm:p-5 md:grid-cols-12">
          {/* Left Column: Shape & Preview */}
          <div className="flex flex-col gap-3 md:col-span-4">
            <div className="rounded-2xl bg-slate-50 p-3 text-center">
              <p className="mb-2 text-xs font-bold text-slate-500">卡片外型預覽</p>
              <div className="flex justify-center py-2">
                <CardShapeFrame
                  shape={shape}
                  bgColor={bgColor}
                  accentColor={accentColor}
                  size="md"
                >
                  {(drawingDataUrl || imageUrl) && (
                    <img
                      src={drawingDataUrl || imageUrl}
                      alt="preview"
                      className="mb-1 h-14 w-14 rounded-lg object-cover"
                    />
                  )}
                  <p className="line-clamp-2 max-w-[110px] break-words text-[11px] font-bold leading-tight text-slate-800">
                    {englishText || 'Merry Christmas!'}
                  </p>
                  <span className="mt-1 text-[10px] font-semibold text-slate-500">
                    From: {author || 'Little Elf'}
                  </span>
                </CardShapeFrame>
              </div>
            </div>

            {/* Shape Picker */}
            <div>
              <p className="mb-1.5 text-xs font-bold text-slate-700">1. 選擇卡片版型</p>
              <div className="grid grid-cols-3 gap-1.5">
                {CARD_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setShape(tpl.id);
                      if (!initialCard) {
                        setBgColor(tpl.defaultBg);
                        setAccentColor(tpl.defaultAccent);
                      }
                    }}
                    className={`flex flex-col items-center rounded-xl border-2 px-1 py-2 text-xs font-bold transition ${
                      shape === tpl.id
                        ? 'border-rose-500 bg-rose-50 text-rose-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-lg">{tpl.emoji}</span>
                    <span className="mt-0.5 text-[11px]">{tpl.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Color Palette */}
            <div>
              <p className="mb-1.5 text-xs font-bold text-slate-700">2. 卡片配色</p>
              <div className="flex flex-wrap gap-2">
                {CARD_COLOR_PALETTES.map((pal) => (
                  <button
                    key={pal.name}
                    type="button"
                    onClick={() => {
                      setBgColor(pal.bg);
                      setAccentColor(pal.accent);
                    }}
                    title={pal.name}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      bgColor === pal.bg && accentColor === pal.accent
                        ? 'scale-110 ring-2 ring-slate-900'
                        : ''
                    }`}
                    style={{ backgroundColor: pal.bg, borderColor: pal.accent }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Tabs for Text / Draw / Image / Audio & Video */}
          <div className="flex flex-col gap-3 md:col-span-8">
            <div className="flex flex-wrap gap-1.5 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('text')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'text'
                    ? 'bg-white text-rose-600 shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ✍️ 英文祝福
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('draw')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'draw'
                    ? 'bg-white text-emerald-700 shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palette className="h-3.5 w-3.5" />
                畫圖板
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('image')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'image'
                    ? 'bg-white text-sky-700 shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                放圖片
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('media')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === 'media'
                    ? 'bg-white text-purple-700 shadow'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                語音與影片
              </button>
            </div>

            {/* Tab 1: English Text & Phrases */}
            {activeTab === 'text' && (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    小朋友名字 (From)
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="例如：Amy, 小明"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-rose-500 focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      耶誕英文祝福語 (English Blessing)
                    </label>
                    <button
                      type="button"
                      onClick={() => speakEnglish(englishText)}
                      className="flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 transition hover:bg-amber-200"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      試聽發音
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={englishText}
                    onChange={(e) => setEnglishText(e.target.value)}
                    placeholder="Write your Christmas blessing in English..."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base font-semibold focus:border-rose-500 focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    中文小筆記（選填）
                  </label>
                  <input
                    type="text"
                    value={chineseNote}
                    onChange={(e) => setChineseNote(e.target.value)}
                    placeholder="寫下中文意思或給大家的悄悄話"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-rose-500 focus:outline-none sm:text-sm"
                  />
                </div>

                {/* Preset English Sentences */}
                <div>
                  <p className="mb-1.5 text-xs font-bold text-slate-600">
                    💡 點選快速套用耶誕英文例句（練習唸唸看）：
                  </p>
                  <div className="grid max-h-40 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                    {ENGLISH_PHRASES.map((phrase, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setEnglishText(phrase.english);
                          setChineseNote(phrase.chinese);
                          speakEnglish(phrase.english);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-left transition hover:border-emerald-400 hover:bg-emerald-50"
                      >
                        <p className="text-xs font-bold text-slate-800">{phrase.english}</p>
                        <p className="text-[11px] text-slate-500">{phrase.chinese}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Drawing Canvas */}
            {activeTab === 'draw' && (
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {BRUSH_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setIsEraser(false);
                          setBrushColor(c);
                        }}
                        className={`h-6 w-6 rounded-full border-2 ${
                          !isEraser && brushColor === c
                            ? 'scale-110 border-slate-900'
                            : 'border-white shadow'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setIsEraser(!isEraser)}
                      className={`ml-1 flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${
                        isEraser
                          ? 'bg-slate-800 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      <Eraser className="h-3.5 w-3.5" />
                      橡皮擦
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={2}
                      max={16}
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="w-20"
                      title="筆刷粗細"
                    />
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      重畫
                    </button>
                  </div>
                </div>

                {/* Stickers */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-bold text-slate-500">蓋貼紙：</span>
                  {STICKERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => stampSticker(st)}
                      className="rounded-lg bg-slate-100 px-2 py-1 text-base transition hover:scale-110 hover:bg-amber-100"
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <canvas
                  ref={canvasRef}
                  width={420}
                  height={260}
                  onPointerDown={startDraw}
                  onPointerMove={drawMove}
                  onPointerUp={endDraw}
                  onPointerCancel={endDraw}
                  onPointerLeave={endDraw}
                  className="w-full touch-none rounded-2xl border-2 border-dashed border-slate-300 bg-white shadow-inner"
                />
              </div>
            )}

            {/* Tab 3: External Image / Upload */}
            {activeTab === 'image' && (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    貼上外部圖片網址 (Image URL)
                  </label>
                  <input
                    type="url"
                    value={imageUrl.startsWith('data:') ? '' : imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/christmas-picture.jpg"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base focus:border-sky-500 focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-sky-700">
                    <Upload className="h-4 w-4" />
                    從電腦/平板選取圖片
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-300"
                    >
                      移除圖片
                    </button>
                  )}
                </div>

                {imageUrl && (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2 text-center">
                    <img
                      src={imageUrl}
                      alt="Uploaded preview"
                      className="mx-auto max-h-48 rounded-xl object-contain"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Audio & Video */}
            {activeTab === 'media' && (
              <div className="flex flex-col gap-4">
                {mediaError && (
                  <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                    {mediaError}
                  </div>
                )}

                {/* Audio Section */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-2 text-xs font-bold text-slate-800">
                    🎤 錄製英文祝福語音（或上傳音訊檔）
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {!isRecordingAudio ? (
                      <button
                        type="button"
                        onClick={startAudioRecording}
                        className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        <Mic className="h-4 w-4" />
                        開始錄音
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopAudioRecording}
                        className="flex animate-pulse items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" />
                        停止錄音 ({audioSeconds}s)
                      </button>
                    )}

                    <label className="flex cursor-pointer items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      上傳音訊
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="hidden"
                      />
                    </label>

                    {audioDataUrl && (
                      <button
                        type="button"
                        onClick={() => setAudioDataUrl(undefined)}
                        className="rounded-xl bg-slate-200 px-2.5 py-2 text-xs font-bold text-slate-700"
                      >
                        刪除語音
                      </button>
                    )}
                  </div>

                  {audioDataUrl && (
                    <audio controls src={audioDataUrl} className="mt-2.5 h-9 w-full" />
                  )}
                </div>

                {/* Video Section */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-2 text-xs font-bold text-slate-800">
                    🎬 錄製祝福短片、上傳影片或貼上影片網址
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {!isRecordingVideo ? (
                      <button
                        type="button"
                        onClick={startVideoRecording}
                        className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        <Video className="h-4 w-4" />
                        開啟攝影機錄影
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopVideoRecording}
                        className="flex animate-pulse items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" />
                        停止錄影
                      </button>
                    )}

                    <label className="flex cursor-pointer items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      上傳影片檔
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        className="hidden"
                      />
                    </label>

                    {videoUrl && (
                      <button
                        type="button"
                        onClick={() => setVideoUrl('')}
                        className="rounded-xl bg-slate-200 px-2.5 py-2 text-xs font-bold text-slate-700"
                      >
                        移除影片
                      </button>
                    )}
                  </div>

                  <input
                    type="url"
                    value={videoUrl.startsWith('data:') ? '' : videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="或貼上 MP4 / YouTube 影片網址..."
                    className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-base focus:border-indigo-500 focus:outline-none sm:text-xs"
                  />

                  {isRecordingVideo && (
                    <video
                      ref={videoPreviewRef}
                      autoPlay
                      muted
                      playsInline
                      className="mt-2 max-h-40 w-full rounded-xl bg-black object-contain"
                    />
                  )}

                  {!isRecordingVideo && videoUrl && (
                    <video
                      controls
                      playsInline
                      src={videoUrl}
                      className="mt-2 max-h-44 w-full rounded-xl bg-black object-contain"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
          >
            <Check className="h-4 w-4" />
            掛上聖誕樹！
          </button>
        </div>
      </div>
    </div>
  );
};
