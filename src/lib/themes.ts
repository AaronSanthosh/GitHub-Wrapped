import type { CSSProperties } from 'react';

export interface Theme {
  bg: string;
  fg: string;
  accent: string;
  aura: [string, string, string];
}

export const THEMES = {
  night: { bg: '#0B0B0F', fg: '#FFFFFF', accent: '#C6F432', aura: ['#5B2BFF', '#FF4FB4', '#1ED760'] },
  cream: { bg: '#FFF1DA', fg: '#141414', accent: '#FF5A36', aura: ['#FFB36B', '#FF8AD8', '#FFE15C'] },
  lime: { bg: '#C6F432', fg: '#0E0E0E', accent: '#2D1BFF', aura: ['#7CE85C', '#F6FF7A', '#00D1B2'] },
  violet: { bg: '#3A12C9', fg: '#FFFFFF', accent: '#FF8AD8', aura: ['#7A4DFF', '#FF4FB4', '#1F0A7A'] },
  blue: { bg: '#1C3BFF', fg: '#FFFFFF', accent: '#C6F432', aura: ['#00C2FF', '#6B4DFF', '#0A1A8C'] },
  coral: { bg: '#FF5A36', fg: '#1A0905', accent: '#FFE15C', aura: ['#FF9A3C', '#FF2D6B', '#FFD0A8'] },
  forest: { bg: '#0D4A33', fg: '#EFFFE6', accent: '#C6F432', aura: ['#1ED760', '#05261A', '#7CF0B5'] },
  pink: { bg: '#FF8AD8', fg: '#1B0A2E', accent: '#3A12C9', aura: ['#FF4FB4', '#FFC2EC', '#B05CFF'] },
  teal: { bg: '#00BFA6', fg: '#04211D', accent: '#FFF1DA', aura: ['#00E5C0', '#067A6C', '#C6F432'] },
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof THEMES;

export function themeVars(t: Theme): CSSProperties {
  return {
    '--bg': t.bg,
    '--fg': t.fg,
    '--accent': t.accent,
    '--a1': t.aura[0],
    '--a2': t.aura[1],
    '--a3': t.aura[2],
  } as CSSProperties;
}

export const PERSONALITY_THEME: Record<string, ThemeName> = {
  streak: 'lime',
  reviewer: 'teal',
  shipper: 'coral',
  'night-owl': 'blue',
  'early-bird': 'cream',
  weekend: 'pink',
  polyglot: 'teal',
  daily: 'forest',
  builder: 'coral',
};
