import React, { createContext, useContext, useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useTheme } from './ThemeContext';

interface TooltipState {
  show: boolean;
  text: string;
  x: number;
  y: number;
  position: 'top' | 'bottom'; // Yön bilgisi eklendi
}

interface TooltipContextType {
  showTooltip: (text: string, e: React.MouseEvent) => void;
  hideTooltip: () => void;
}

const TooltipContext = createContext<TooltipContextType | undefined>(undefined);

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const [tooltip, setTooltip] = useState<TooltipState>({ show: false, text: '', x: 0, y: 0, position: 'bottom' });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showTooltip = (text: string, e: React.MouseEvent) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    const target = e.currentTarget.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    
    // Eğer butonun altında 50px'ten az yer varsa, tooltip'i yukarı al
    const isTooLow = target.bottom > windowHeight - 50;
    
    setTooltip({ 
        show: true, 
        text, 
        x: target.left + target.width / 2, 
        // Eğer aşağıdaysa (isTooLow), butonun tepesine koy; değilse altına koy
        y: isTooLow ? target.top - 8 : target.bottom + 8,
        position: isTooLow ? 'top' : 'bottom'
    });
  };

  const hideTooltip = () => {
    timeoutRef.current = setTimeout(() => {
        setTooltip(prev => ({ ...prev, show: false }));
    }, 100);
  };

  return (
    <TooltipContext.Provider value={{ showTooltip, hideTooltip }}>
      {children}
      {tooltip.show && ReactDOM.createPortal(
        <div style={{
            position: 'fixed', 
            top: tooltip.y, 
            left: tooltip.x,
            // Eğer 'top' ise Y ekseninde -%100 yukarı çek (kutunun boyu kadar)
            transform: `translateX(-50%) ${tooltip.position === 'top' ? 'translateY(-100%)' : ''}`, 
            background: theme.colors.card, 
            color: theme.colors.text,
            border: `1px solid ${theme.colors.border}`,
            padding: '6px 12px', borderRadius: '6px', fontSize: '12px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.5)', zIndex: 999999,
            pointerEvents: 'none',
            whiteSpace: 'nowrap', 
            animation: 'fadeIn 0.1s ease-out'
        }}>
          {tooltip.text}
          
          {/* Ok İşareti (Konuma göre yön değiştirir) */}
          <div style={{
            position:'absolute', 
            left:'50%', 
            // Eğer kutu yukarıdaysa ok aşağıda olmalı, aşağıdaysa yukarıda
            top: tooltip.position === 'top' ? '100%' : '-5px', 
            transform: `translateX(-50%) ${tooltip.position === 'top' ? 'rotate(225deg)' : 'rotate(45deg)'}`, 
            width:'8px', height:'8px', 
            background: theme.colors.card, 
            borderTop:`1px solid ${theme.colors.border}`, 
            borderLeft:`1px solid ${theme.colors.border}`
          }}/>
        </div>,
        document.body
      )}
    </TooltipContext.Provider>
  );
}

export function useTooltip(text: string) {
  const context = useContext(TooltipContext);
  if (!context) throw new Error('useTooltip must be used within a TooltipProvider');
  const { showTooltip, hideTooltip } = context;

  return {
    onMouseEnter: (e: React.MouseEvent) => showTooltip(text, e),
    onMouseLeave: hideTooltip,
    onMouseDown: hideTooltip, // Tıklayınca gizle
    title: "" // Tarayıcı tooltipini engelle
  };
}