import React, { useState } from 'react'; // <-- useState BURAYA EKLENDİ
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import BackgroundEffects from './BackgroundEffects';

export default function AppLayout() {
  // Sidebar'ın açık/kapalı durumunu burada yönetiyoruz
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={styles.wrapper}>
      
      {/* 1. KATMAN: Arkaplan Efektleri */}
      <BackgroundEffects />

      {/* 2. KATMAN: Ana İçerik */}
      <div style={styles.mainContainer}>
        {/* Sidebar'a state'i gönderiyoruz */}
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        
        <main style={styles.contentWrapper}>
          <div style={styles.scrollableArea}>
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  wrapper: {
    height: '100vh', 
    width: '100vw',
    overflow: 'hidden', 
    position: 'relative'
  },
  mainContainer: {
    display: 'flex', 
    width: '100%',
    // TitleBar (40px) için üstten boşluk bırakıyoruz
    marginTop: '40px', 
    height: 'calc(100vh - 40px)', // Kalan yükseklik
    position: 'relative',
    zIndex: 1 // Efektlerin üstünde durması için
  },
  contentWrapper: { 
    flex: 1, 
    display: 'flex', 
    flexDirection: 'column', 
    position: 'relative',
    overflow: 'hidden'
  },
  scrollableArea: {
    flex: 1,
    overflowY: 'auto',
    // İçerik kenarlara yapışmasın diye padding
    padding: '0' 
  }
};