import React from 'react';
import ReactDOM from 'react-dom';
import { AlertTriangle, CheckCircle, Info, X, AlertOctagon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

// ModalContext'ten gelen konfigürasyon tipi
interface ModalConfig {
  isOpen: boolean;
  type: 'alert' | 'confirm' | 'success' | 'danger';
  title: string;
  message: string;
  onConfirm?: () => void;
}

interface AlertModalProps {
  config: ModalConfig;
  onClose: () => void;
}

export default function AlertModal({ config, onClose }: AlertModalProps) {
  const { theme } = useTheme();
  const { isOpen, type, title, message, onConfirm } = config;

  if (!isOpen) return null;

  // Tipine göre ikon ve renk belirle
  let Icon = Info;
  let headerColor = theme.colors.accent;

  if (type === 'success') { Icon = CheckCircle; headerColor = '#22c55e'; }
  if (type === 'danger') { Icon = AlertOctagon; headerColor = '#ef4444'; }
  if (type === 'confirm') { Icon = AlertTriangle; headerColor = '#f59e0b'; }

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    onClose();
  };

  return ReactDOM.createPortal(
    <div style={{...styles.overlay, backdropFilter: 'blur(5px)'}} onClick={type === 'confirm' ? undefined : onClose}>
      <div style={{...styles.modal, background: theme.colors.card, border: `1px solid ${theme.colors.border}`}} onClick={e => e.stopPropagation()}>
        
        <div style={{...styles.header, borderBottom: `1px solid ${theme.colors.border}`}}>
          <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
             <Icon color={headerColor} size={24} />
             <h3 style={{...styles.title, color: theme.colors.text}}>{title}</h3>
          </div>
          {type !== 'confirm' && <button onClick={onClose} style={{...styles.closeBtn, color: theme.colors.text}}><X size={20}/></button>}
        </div>

        <div style={{...styles.body, color: theme.colors.text, opacity: 0.9}}>
          {message}
        </div>

        <div style={{...styles.footer, borderTop: `1px solid ${theme.colors.border}`}}>
          {type === 'confirm' ? (
            <>
              <button onClick={onClose} style={{...styles.btn, background: 'transparent', border: `1px solid ${theme.colors.border}`, color: theme.colors.text}}>Vazgeç</button>
              <button onClick={handleConfirm} style={{...styles.btn, background: headerColor, color: '#fff', border: 'none', fontWeight:'bold'}}>Onayla</button>
            </>
          ) : (
             <button onClick={onClose} style={{...styles.btn, background: headerColor, color: '#fff', border: 'none', fontWeight:'bold', width:'100%'}}>Tamam</button>
          )}
        </div>

      </div>
    </div>,
    document.body
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  overlay: { position: 'fixed', top:0, left:0, width:'100%', height:'100%', background:'rgba(0,0,0,0.7)', zIndex: 99999, display:'flex', alignItems:'center', justifyContent:'center'},
  modal: { width: '400px', borderRadius: '16px', boxShadow: '0 25px 50px rgba(0,0,0,0.5)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' },
  header: { padding: '20px', display:'flex', justifyContent:'space-between', alignItems:'center' },
  title: { fontSize: '18px', fontWeight: '600', margin:0 },
  closeBtn: { background:'transparent', border:'none', cursor:'pointer' },
  body: { padding: '20px', fontSize: '15px', lineHeight: '1.5' },
  footer: { padding: '15px 20px', display:'flex', gap:'10px', justifyContent:'flex-end' },
  btn: { padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', transition: 'filter 0.2s', ':hover': { filter: 'brightness(1.1)' } }
};