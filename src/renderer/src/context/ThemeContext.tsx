import React, { createContext, useContext, useState, useEffect } from 'react';

// 1. VURGU VE METİN İÇİN (Canlı ve Açık Renkler)
export const ACCENT_COLORS = [
  '#ef4444', // Red
  '#f97316', // Orange
  '#f59e0b', // Amber
  '#84cc16', // Lime
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#d946ef', // Fuchsia
  '#ec4899', // Pink
  '#f43f5e', // Rose
  '#e2e8f0', // Slate 200 (Metin için ideal)
  '#94a3b8', // Slate 400
  '#ffffff', // Beyaz
];

// 2. ARKAPLAN VE KARTLAR İÇİN (Koyu, Mat, Göz Yormayan)
export const DARK_COLORS = [
  '#000000', // Tam Siyah (OLED)
  '#020617', // Slate 950 (Varsayılan Koyu Mavi-Siyah)
  '#09090b', // Zinc 950 (Nötr Koyu Gri)
  '#0f172a', // Slate 900 (Klasik Dark Mode)
  '#1e1b4b', // Indigo 950 (Derin Uzay)
  '#172554', // Blue 950 (Okyanus)
  '#172617', // Emerald 950 (Karanlık Orman)
  '#240f0f', // Red 950 (Kızıl Oda)
  '#2d2620', // Amber 950 (Eski Ahşap/Deri)
  '#262626', // Neutral 800 (Mat Gri)
  '#1c1917', // Stone 900 (Sıcak Gri)
  '#312e81', // Indigo 900
];

// Arkaplan Modları (Snow ve Fireflies eklendi)
export type BackgroundMode = 'solid' | 'image' | 'leaves' | 'stars' | 'rain' | 'snow' | 'fireflies';

export interface Theme {
  id: string;
  name: string;
  colors: {
    background: string; card: string; text: string; subText: string; accent: string; accentText: string; border: string;
  };
}

// --- YUMUŞATILMIŞ (PASTEL/MAT) TEMALAR ---
const defaultThemes: { [key: string]: Theme } = {
  dark: {
    id: 'dark', name: 'Gece (Soft)',
    colors: { background: '#0f172a', card: '#1e293b', text: '#cbd5e1', subText: '#64748b', accent: '#38bdf8', accentText: '#0f172a', border: '#334155' }
  },
  light: {
    id: 'light', name: 'Kağıt (Soft)',
    colors: { background: '#f8fafc', card: '#ffffff', text: '#475569', subText: '#94a3b8', accent: '#d97706', accentText: '#ffffff', border: '#e2e8f0' }
  },
  forest: {
    id: 'forest', name: 'Mistik Orman',
    colors: { background: '#1a2e1a', card: '#263c26', text: '#d1fae5', subText: '#6ee7b7', accent: '#4ade80', accentText: '#064e3b', border: '#355035' }
  },
  space: {
    id: 'space', name: 'Derin Uzay',
    colors: { background: '#0f1016', card: '#1a1d2d', text: '#c7d2fe', subText: '#6366f1', accent: '#818cf8', accentText: '#ffffff', border: '#2e325a' }
  },
  royal: {
    id: 'royal', name: 'Asil Soylu',
    colors: { background: '#1e1b4b', card: '#312e81', text: '#e9d5ff', subText: '#a78bfa', accent: '#fbbf24', accentText: '#422006', border: '#4338ca' }
  },
  crimson: {
    id: 'crimson', name: 'Kızıl Kan',
    colors: { background: '#240f0f', card: '#2a0404', text: '#ffdbdb', subText: '#f87171', accent: '#ef4444', accentText: '#ffffff', border: '#7f1d1d' }
  },
  sunset: {
    id: 'sunset', name: 'Retro Sunset',
    colors: { background: '#261e17', card: '#2d2620', text: '#e2e8f0', subText: '#f472b6', accent: '#fb923c', accentText: '#ffffff', border: '#8b6f5b' }
  }
};

interface ThemeContextType {
  theme: Theme;
  availableThemes: Theme[];
  bgMode: BackgroundMode;
  setThemeMode: (mode: string) => void;
  setBgMode: (mode: BackgroundMode) => void;
  updateColor: (key: keyof Theme['colors'], value: string) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(defaultThemes.dark);
  const [bgMode, setBgMode] = useState<BackgroundMode>('image');

  // Not: Artık LocalStorage'dan yükleme yapmıyoruz çünkü veriyi WorldContext yönetecek.
  // Varsayılan olarak Dark ve Image ile başlıyoruz.

  const setThemeMode = (mode: string) => {
    if (defaultThemes[mode]) setTheme(defaultThemes[mode]);
  };

  const updateColor = (key: keyof Theme['colors'], value: string) => {
    setTheme(prev => ({ ...prev, colors: { ...prev.colors, [key]: value } }));
  };

  const resetTheme = () => setTheme(defaultThemes.dark);

  return (
    <ThemeContext.Provider value={{ theme, bgMode, setThemeMode, setBgMode, updateColor, resetTheme, availableThemes: Object.values(defaultThemes) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}