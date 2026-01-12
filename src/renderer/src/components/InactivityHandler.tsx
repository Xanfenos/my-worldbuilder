import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface InactivityHandlerProps {
  children: React.ReactNode;
}

export default function InactivityHandler({ children }: InactivityHandlerProps) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      // 5 Dakika (300000ms) süre
      timeoutId = setTimeout(() => {
        // Zaten Login ekranındaysak bir şey yapma
        if (location.pathname !== '/') {
          console.log("Kullanıcı hareketsiz kaldı, ana ekrana dönülüyor...");
          navigate('/');
        }
      }, 300000); 
    };

    // Dinleyicileri Ekle
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('click', resetTimer);

    resetTimer(); // Başlat

    // Temizlik
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('click', resetTimer);
    };
  }, [navigate, location]);

  return <>{children}</>;
}