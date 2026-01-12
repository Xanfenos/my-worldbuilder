import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useWorld } from '../context/WorldContext';

export default function BackgroundEffects() {
  const { theme, bgMode } = useTheme();
  const { currentWorld } = useWorld();

  if (bgMode === 'image' && currentWorld?.image) {
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        backgroundImage: `url(${currentWorld.image})`,
        backgroundSize: 'cover', backgroundPosition: 'center',
        filter: 'blur(20px) brightness(0.4)',
        zIndex: -1, pointerEvents: 'none', transition: 'background-image 0.5s'
      }} />
    );
  }

  if (bgMode === 'solid') {
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        backgroundColor: theme.colors.background,
        zIndex: -1, pointerEvents: 'none', transition: 'background-color 0.5s'
      }} />
    );
  }

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      backgroundColor: theme.colors.background,
      zIndex: -1, pointerEvents: 'none', overflow: 'hidden'
    }}>
      {bgMode === 'leaves' && <FallingLeaves />}
      {bgMode === 'stars' && <TwinklingStars />}
      {bgMode === 'rain' && <DigitalRain color={theme.colors.accent} />}
      {bgMode === 'snow' && <SnowFall />}       {/* YENİ */}
      {bgMode === 'fireflies' && <Fireflies />} {/* YENİ */}
    </div>
  );
}

// --- EFEKTLER ---

// Yaprak Dökümü
const FallingLeaves = () => {
  // Rastgele yapraklar oluştur
  const leaves = Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDuration: `${10 + Math.random() * 10}s`,
    animationDelay: `${Math.random() * 5}s`,
    fontSize: `${10 + Math.random() * 20}px`
  }));

  return (
    <>
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          20% { opacity: 1; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
      {leaves.map(leaf => (
        <div key={leaf.id} style={{
          position: 'absolute', top: '-10%', left: leaf.left,
          fontSize: leaf.fontSize, opacity: 0.7,
          animation: `fall ${leaf.animationDuration} linear infinite`,
          animationDelay: leaf.animationDelay,
          color: 'rgba(255,255,255,0.2)' // Hafif beyaz yapraklar
        }}>
          🍂
        </div>
      ))}
    </>
  );
};

// Yıldızlar
const TwinklingStars = () => {
  const stars = Array.from({ length: 50 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    animationDuration: `${2 + Math.random() * 3}s`,
    size: `${1 + Math.random() * 3}px`
  }));

  return (
    <>
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
      {stars.map(star => (
        <div key={star.id} style={{
          position: 'absolute', left: star.left, top: star.top,
          width: star.size, height: star.size, borderRadius: '50%',
          backgroundColor: 'white',
          animation: `twinkle ${star.animationDuration} ease-in-out infinite`
        }} />
      ))}
    </>
  );
};

// Dijital Yağmur (Matrix/Cyberpunk tarzı basit çizgi)
const DigitalRain = ({ color }: { color: string }) => {
   const drops = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    duration: `${1 + Math.random()}s`,
    delay: `${Math.random() * 2}s`
  }));

  return (
      <>
        <style>{`
          @keyframes rain {
            0% { transform: translateY(-100%); opacity: 0; }
            50% { opacity: 0.5; }
            100% { transform: translateY(100vh); opacity: 0; }
          }
        `}</style>
        {drops.map(d => (
            <div key={d.id} style={{
                position: 'absolute', top: 0, left: d.left,
                width: '1px', height: '50px',
                background: `linear-gradient(to bottom, transparent, ${color})`,
                animation: `rain ${d.duration} linear infinite`,
                animationDelay: d.delay
            }}/>
        ))}
      </>
  )
}

// --- YENİ EFEKTLER ---

// Kar Yağışı (Kış temaları için)
const SnowFall = () => {
  const flakes = Array.from({ length: 40 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    duration: `${5 + Math.random() * 5}s`,
    delay: `${Math.random() * 5}s`,
    opacity: Math.random()
  }));

  return (
    <>
      <style>{`
        @keyframes snow {
          0% { transform: translateY(-10px); }
          100% { transform: translateY(100vh); }
        }
      `}</style>
      {flakes.map(f => (
        <div key={f.id} style={{
          position: 'absolute', top: '-10px', left: f.left,
          width: '4px', height: '4px', borderRadius: '50%',
          backgroundColor: 'white', opacity: f.opacity,
          animation: `snow ${f.duration} linear infinite`,
          animationDelay: f.delay
        }} />
      ))}
    </>
  );
};

// Ateş Böcekleri (Orman/Büyü temaları için)
const Fireflies = () => {
  const flies = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    duration: `${4 + Math.random() * 4}s`
  }));

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0); opacity: 0; }
          25% { opacity: 1; }
          50% { transform: translate(20px, -20px); }
          75% { opacity: 0.5; }
        }
      `}</style>
      {flies.map(f => (
        <div key={f.id} style={{
          position: 'absolute', left: f.left, top: f.top,
          width: '6px', height: '6px', borderRadius: '50%',
          backgroundColor: '#bef264', // Lime rengi
          boxShadow: '0 0 10px #bef264',
          animation: `float ${f.duration} ease-in-out infinite`
        }} />
      ))}
    </>
  );
};