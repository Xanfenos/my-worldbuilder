import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Minus, Square, X } from 'lucide-react';
import { useTooltip } from '../context/TooltipContext';
// LOGO IMPORT (Yolu kontrol et: src/renderer/src/assets/logo.png)
import appLogo from '../assets/logo.png'; 

export default function TitleBar() {
  const navigate = useNavigate();

  // TypeScript hatası almamak için basit cast işlemi
  const handleMinimize = () => (window as any).electron.ipcRenderer.send('minimize-window');
  const handleMaximize = () => (window as any).electron.ipcRenderer.send('maximize-window');
  const handleClose = () => (window as any).electron.ipcRenderer.send('close-window');

  // Not: Eğer preload.js'de API ismini 'api' olarak ayarladıysan (window as any).api.minimize() kullan.
  // Genelde electron-vite şablonlarında varsayılan 'electron' veya 'api' olabilir.
  // Senin kodunda 'api' idi, eğer çalışmazsa yukarıdaki 'electron' kısmını 'api' yap.

  return (
    <div style={styles.container}>
      {/* SOL: Logo ve Navigasyon */}
      <div style={styles.leftSection}>
        <div style={styles.dragRegion}>
           {/* EMOJI YERİNE LOGO GELDİ */}
           <img 
             src={appLogo} 
             alt="Logo" 
             style={{ width: '18px', height: '18px', marginRight: '10px', objectFit: 'contain' }} 
           />
           <span style={styles.appTitle}>Capybara Builder</span>
        </div>

        {/* Navigasyon Butonları */}
        <div style={styles.navButtons}>
          <NavBtn 
            onClick={() => navigate(-1)} 
            icon={<ChevronLeft size={16} color="#94a3b8" />} 
            label="Geri" 
          />
          <NavBtn 
            onClick={() => navigate(1)} 
            icon={<ChevronRight size={16} color="#94a3b8" />} 
            label="İleri" 
          />
        </div>
      </div>

      <div style={styles.spacer}></div>

      {/* SAĞ: Pencere Kontrolleri */}
      <div style={styles.windowControls}>
        <WindowControlBtn onClick={handleMinimize} icon={<Minus size={16} />} label="Küçült" />
        <WindowControlBtn onClick={handleMaximize} icon={<Square size={14} />} label="Büyüt" />
        <WindowControlBtn onClick={handleClose} icon={<X size={16} />} label="Kapat" isCloseBtn={true} />
      </div>
    </div>
  );
}

// --- YARDIMCI BİLEŞENLER ---

const NavBtn = ({ onClick, icon, label }: { onClick: () => void, icon: React.ReactNode, label: string }) => {
  const [isHovered, setIsHovered] = useState(false);
  const tooltipEvents = useTooltip(label);

  return (
    <button
      onClick={onClick}
      {...tooltipEvents}
      onMouseEnter={(e) => { setIsHovered(true); tooltipEvents.onMouseEnter(e); }}
      onMouseLeave={() => { setIsHovered(false); tooltipEvents.onMouseLeave(); }}
      title=""
      style={{
        ...styles.navBtn,
        background: isHovered ? 'rgba(255,255,255,0.1)' : 'transparent'
      }}
    >
      {icon}
    </button>
  );
};

const WindowControlBtn = ({ onClick, icon, label, isCloseBtn = false }: { onClick: () => void, icon: React.ReactNode, label: string, isCloseBtn?: boolean }) => {
  const [isHovered, setIsHovered] = useState(false);
  const tooltipEvents = useTooltip(label);

  const bg = isHovered 
    ? (isCloseBtn ? '#ef4444' : 'rgba(255, 255, 255, 0.1)') 
    : 'transparent';
  
  const iconColor = (isCloseBtn && isHovered) ? 'white' : '#94a3b8';

  return (
    <button
      onClick={onClick}
      {...tooltipEvents}
      onMouseEnter={(e) => { setIsHovered(true); tooltipEvents.onMouseEnter(e); }}
      onMouseLeave={() => { setIsHovered(false); tooltipEvents.onMouseLeave(); }}
      title=""
      style={{
        ...styles.controlBtn,
        background: bg,
        color: iconColor
      }}
    >
      {React.cloneElement(icon as React.ReactElement, { color: iconColor })}
    </button>
  );
};

// --- STİLLER ---
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    height: '40px',
    background: '#020617', 
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    userSelect: 'none',
    borderBottom: '1px solid #1e293b',
    position: 'fixed', 
    top: 0, left: 0, right: 0,
    zIndex: 9999
  },
  leftSection: { display: 'flex', alignItems: 'center', paddingLeft: '15px', height: '100%' },
  dragRegion: {
    display: 'flex', alignItems: 'center', WebkitAppRegion: 'drag', height: '100%', paddingRight: '20px'
  } as React.CSSProperties, 
  appTitle: { fontWeight: '600', fontSize: '13px', color: '#e2e8f0', letterSpacing: '0.5px' },
  navButtons: { display: 'flex', gap: '5px', WebkitAppRegion: 'no-drag' } as React.CSSProperties,
  navBtn: { border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center', transition: 'background 0.2s' },
  spacer: { flex: 1, height: '100%', WebkitAppRegion: 'drag' } as React.CSSProperties,
  windowControls: { display: 'flex', height: '100%', WebkitAppRegion: 'no-drag' } as React.CSSProperties,
  controlBtn: { border: 'none', width: '45px', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' },
};