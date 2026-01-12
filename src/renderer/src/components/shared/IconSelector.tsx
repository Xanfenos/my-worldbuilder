import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { WORLD_ICONS } from '../../constants/worldIcons';

interface IconSelectorProps {
  selectedIcon: string;
  onSelect: (icon: string) => void;
  direction?: 'bottom' | 'right'; 
}

export default function IconSelector({ selectedIcon, onSelect, direction = 'bottom' }: IconSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ position: 'relative' }} ref={containerRef}>
      {/* İKON BUTONU */}
      <button 
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }} 
        style={{
          width: '50px', height: '42px', background: '#0f172a', 
          border: `1px solid ${isOpen ? '#4ade80' : '#334155'}`,
          borderRadius: '8px', fontSize: '24px', cursor: 'pointer', 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s', color: 'white'
        }}
      >
        {selectedIcon} <ChevronDown size={10} color="#94a3b8" style={{ marginLeft: 4 }} />
      </button>

      {/* AÇILIR MENÜ */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: direction === 'bottom' ? '110%' : '0',
          left: direction === 'right' ? '110%' : '0',
          // GÜNCELLEME 1: Genişlik 340px -> 360px yapıldı (Dikey scrollbar payı için)
          width: '360px', 
          maxHeight: '300px', 
          overflowY: 'auto', // Dikey kaydırma açık
          // GÜNCELLEME 2: Yatay kaydırma KESİNLİKLE kapalı
          overflowX: 'hidden', 
          background: '#1e293b', border: '1px solid #334155', borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.8)', zIndex: 9999, padding: '10px',
          display: 'flex', flexDirection: 'column', gap: '10px'
        }}>
          {WORLD_ICONS.map((cat) => (
            <div key={cat.category}>
              <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: '5px', paddingLeft: '4px' }}>
                {cat.category}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '4px' }}>
                {cat.items.map((item) => (
                  <button 
                    key={item} 
                    onClick={(e) => { e.stopPropagation(); onSelect(item); setIsOpen(false); }}
                    style={{
                      background: 'rgba(255,255,255,0.02)', border: 'none', fontSize: '20px', cursor: 'pointer',
                      padding: '6px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'transform 0.1s'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}