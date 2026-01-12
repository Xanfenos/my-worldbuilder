import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { X, Check } from 'lucide-react';

interface InputModalProps {
  isOpen: boolean;
  title: string;
  defaultValue?: string;
  onConfirm: (value: string) => void;
  onClose: () => void;
}

export default function InputModal({ isOpen, title, defaultValue = '', onConfirm, onClose }: InputModalProps) {
  const { theme } = useTheme();
  const [value, setValue] = useState(defaultValue);

  useEffect(() => {
    if (isOpen) setValue(defaultValue);
  }, [isOpen, defaultValue]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
    }} onClick={onClose}>
      
      <div style={{
        background: theme.colors.card, border: `1px solid ${theme.colors.border}`,
        borderRadius: '12px', padding: '25px', width: '400px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: '15px'
      }} onClick={e => e.stopPropagation()}>
        
        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: theme.colors.text }}>{title}</h3>
        
        <input 
          autoFocus
          type="text" 
          value={value} 
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { onConfirm(value); onClose(); } }}
          style={{
            padding: '12px', borderRadius: '8px', border: `1px solid ${theme.colors.border}`,
            background: theme.colors.background, color: theme.colors.text, outline: 'none', width: '100%'
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', background: 'transparent', border: `1px solid ${theme.colors.border}`, color: theme.colors.text, borderRadius: '6px', cursor: 'pointer' }}>İptal</button>
          <button onClick={() => { onConfirm(value); onClose(); }} style={{ padding: '8px 16px', background: theme.colors.accent, border: 'none', color: theme.colors.accentText, borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Kaydet</button>
        </div>

      </div>
    </div>
  );
}