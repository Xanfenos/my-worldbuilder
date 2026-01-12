import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { X } from 'lucide-react';
import * as Icons from 'lucide-react';

// Kullanılabilir İkon Listesi (String olarak adları)
const AVAILABLE_ICONS = [
  'Folder', 'LayoutDashboard', 'Activity', 'Sword', 'Scroll', 'Coins', 
  'Map', 'Tent', 'Ghost', 'Skull', 'Crown', 'Gem', 'Feather', 'BookOpen',
  'Shield', 'Zap', 'Flame', 'Droplets', 'Snowflake', 'Wind', 'Anchor',
  'Compass', 'Key', 'Lock', 'Unlock', 'Backpack', 'Box', 'Hammer', 'Axe'
];

interface IconPickerModalProps {
  isOpen: boolean;
  onSelect: (iconName: string) => void;
  onClose: () => void;
}

export default function IconPickerModal({ isOpen, onSelect, onClose }: IconPickerModalProps) {
  const { theme } = useTheme();

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000
    }} onClick={onClose}>
      
      <div style={{
        background: theme.colors.card, border: `1px solid ${theme.colors.border}`,
        borderRadius: '12px', padding: '20px', width: '340px', maxHeight: '500px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column'
      }} onClick={e => e.stopPropagation()}>
        
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'15px'}}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: theme.colors.text }}>İkon Seç</h3>
            <button onClick={onClose} style={{background:'transparent', border:'none', cursor:'pointer', color: theme.colors.text}}><X size={18}/></button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', overflowY: 'auto', paddingRight:'5px' }}>
          {AVAILABLE_ICONS.map(iconName => {
            // @ts-ignore - Dinamik ikon çağırma
            const IconComponent = Icons[iconName] || Icons.HelpCircle;
            return (
              <button 
                key={iconName}
                onClick={() => { onSelect(iconName.toLowerCase()); onClose(); }}
                style={{
                  background: theme.colors.background, border: `1px solid ${theme.colors.border}`,
                  borderRadius: '8px', width: '50px', height: '50px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: theme.colors.text, transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = theme.colors.accent; e.currentTarget.style.transform = 'scale(1.1)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = theme.colors.border; e.currentTarget.style.transform = 'scale(1)'; }}
                title={iconName}
              >
                <IconComponent size={24} strokeWidth={1.5} />
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
}