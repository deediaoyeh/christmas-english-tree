export type CardShape =
  | 'classic'
  | 'star'
  | 'bell'
  | 'stocking'
  | 'gingerbread'
  | 'snowflake';

export type DayNightMode = 'auto' | 'day' | 'night';

export interface CardData {
  id: string;
  author: string;
  englishText: string;
  chineseNote?: string;
  shape: CardShape;
  bgColor: string;
  accentColor: string;
  /** Drawing canvas exported as PNG data URL */
  drawingDataUrl?: string;
  /** External image URL or uploaded image data URL */
  imageUrl?: string;
  /** Recorded audio data URL or uploaded audio data URL */
  audioDataUrl?: string;
  /** Recorded/uploaded video data URL or external video URL */
  videoUrl?: string;
  /** Position on tree in percentage (x: 15-85, y: 15-82) */
  x: number;
  y: number;
  createdAt: number;
}

export interface CardTemplateMeta {
  id: CardShape;
  name: string;
  emoji: string;
  defaultBg: string;
  defaultAccent: string;
  description: string;
}

export interface EnglishPhrase {
  english: string;
  chinese: string;
  level: 'Easy' | 'Fun' | 'Warm';
}
