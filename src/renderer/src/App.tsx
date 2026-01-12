import React, { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import WorldSelect from './pages/WorldSelect';
import Settings from './pages/Settings';
import AppLayout from './components/AppLayout';
import TitleBar from './components/TitleBar';
import { WorldProvider, useWorld } from './context/WorldContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ModalProvider } from './context/ModalContext';
import { TooltipProvider } from './context/TooltipContext';
import InactivityHandler from './components/InactivityHandler';
import { SystemProvider } from './context/SystemContext';
import SystemBuilder from './pages/SystemBuilder';

// AppContent Bileşeni
const AppContent = () => {
  const { currentWorld } = useWorld();
  const { theme, updateColor, setThemeMode, setBgMode } = useTheme();

  // 1. EVREN DEĞİŞTİĞİNDE TEMAYI YÜKLE
  useEffect(() => {
    if (currentWorld) {
      if (currentWorld.themeId) setThemeMode(currentWorld.themeId);
      if (currentWorld.bgMode) setBgMode(currentWorld.bgMode as any);

      if (currentWorld.themeConfig && currentWorld.themeConfig.colors) {
        const colors = currentWorld.themeConfig.colors;
        if (colors.accent) updateColor('accent', colors.accent);
        if (colors.text) updateColor('text', colors.text);
        if (colors.background) updateColor('background', colors.background);
        if (colors.card) updateColor('card', colors.card);
      }
    }
  }, [currentWorld]);

  // --- EKLENEN KISIM: TEMALARI AKTİF ETME ---
  // Bu parça olmadan temalar sadece state'te değişir ama ekrana yansımaz!
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-background', theme.colors.background);
    root.style.setProperty('--color-card', theme.colors.card);
    root.style.setProperty('--color-text', theme.colors.text);
    root.style.setProperty('--color-accent', theme.colors.accent);
    root.style.setProperty('--color-border', theme.colors.border);
  }, [theme]); 
  // ------------------------------------------

  return (
    <HashRouter>
        <InactivityHandler>
          <TitleBar />
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/select-world" element={<WorldSelect />} />
            <Route path="/app" element={<AppLayout />}>
              <Route path="lore" element={<div style={{padding:20}}>Lore Modülü (Yapılıyor)</div>} />
              <Route path="map" element={<div style={{padding:20}}>Harita Modülü (Yapılıyor)</div>} />
              <Route path="battle" element={<div style={{padding:20}}>Savaş Modülü (Yapılıyor)</div>} />
              <Route path="system" element={<SystemBuilder />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </InactivityHandler>
    </HashRouter>
  );
};

export default function App(): JSX.Element {
  return (
    <ThemeProvider>
      <ModalProvider>
        <TooltipProvider>
          <WorldProvider>
            <SystemProvider>
               <AppContent />
            </SystemProvider>
          </WorldProvider>
        </TooltipProvider>
      </ModalProvider>
    </ThemeProvider>
  );
}