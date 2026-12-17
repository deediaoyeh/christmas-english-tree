import { CardTemplateMeta, EnglishPhrase } from '../types';

export const CARD_TEMPLATES: CardTemplateMeta[] = [
  {
    id: 'classic',
    name: '經典賀卡',
    emoji: '🎄',
    defaultBg: '#FFFDF5',
    defaultAccent: '#D9383A',
    description: '紅綠金邊框小卡片',
  },
  {
    id: 'star',
    name: '許願星星',
    emoji: '⭐',
    defaultBg: '#FFF7CC',
    defaultAccent: '#F59E0B',
    description: '閃耀金色星形卡片',
  },
  {
    id: 'bell',
    name: '叮噹鈴鐺',
    emoji: '🔔',
    defaultBg: '#FEF3C7',
    defaultAccent: '#B45309',
    description: '喜慶金色鈴鐺外型',
  },
  {
    id: 'stocking',
    name: '聖誕襪',
    emoji: '🧦',
    defaultBg: '#FEE2E2',
    defaultAccent: '#DC2626',
    description: '裝滿禮物的聖誕襪',
  },
  {
    id: 'gingerbread',
    name: '薑餅人',
    emoji: '🍪',
    defaultBg: '#FDE68A',
    defaultAccent: '#92400E',
    description: '香甜可愛薑餅人造型',
  },
  {
    id: 'snowflake',
    name: '冰晶雪花',
    emoji: '❄️',
    defaultBg: '#E0F2FE',
    defaultAccent: '#0284C7',
    description: '閃亮冬日雪花造型',
  },
];

export const CARD_COLOR_PALETTES = [
  { name: '雪白暖金', bg: '#FFFDF5', accent: '#D9383A' },
  { name: '聖誕正紅', bg: '#FEE2E2', accent: '#B91C1C' },
  { name: '森林松綠', bg: '#DCFCE7', accent: '#15803D' },
  { name: '星光金黃', bg: '#FEF9C3', accent: '#D97706' },
  { name: '冰雪粉藍', bg: '#E0F2FE', accent: '#0369A1' },
  { name: '糖果粉紫', bg: '#F3E8FF', accent: '#7E22CE' },
];

export const ENGLISH_PHRASES: EnglishPhrase[] = [
  {
    english: 'Merry Christmas and Happy New Year!',
    chinese: '聖誕快樂，新年快樂！',
    level: 'Easy',
  },
  {
    english: 'Wishing you peace, joy, and love!',
    chinese: '祝你擁有平安、喜樂與愛！',
    level: 'Warm',
  },
  {
    english: 'May your days be merry and bright!',
    chinese: '願你的每一天都歡樂又明亮！',
    level: 'Warm',
  },
  {
    english: 'Ho Ho Ho! Santa is coming to town!',
    chinese: '呵呵呵！聖誕老公公要來小鎮囉！',
    level: 'Fun',
  },
  {
    english: 'Have a holly, jolly Christmas!',
    chinese: '祝你有個超級開心快樂的聖誕節！',
    level: 'Fun',
  },
  {
    english: 'Sending warm hugs and Christmas cheer!',
    chinese: '送給你溫暖的擁抱和聖誕歡呼！',
    level: 'Warm',
  },
  {
    english: 'You are on Santa’s nice list!',
    chinese: '你在聖誕老公公的乖寶寶名單上喔！',
    level: 'Fun',
  },
  {
    english: 'Thank you for being a great friend!',
    chinese: '謝謝你當我的好朋友！',
    level: 'Easy',
  },
];
