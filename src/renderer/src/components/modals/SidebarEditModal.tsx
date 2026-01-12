import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom'; // Portal için gerekli
import { X, Check, Upload, Image as ImageIcon } from 'lucide-react';
import IconSelector from '../shared/IconSelector';

interface SidebarEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  initialData: any;
}

export default function SidebarEditModal({ isOpen, onClose, onSave, initialData }: SidebarEditModalProps) {
  const [name, setName] = useState(initialData.name);
  const [type, setType] = useState(initialData.type);
  const [icon, setIcon] = useState(initialData.icon);
  const [image, setImage] = useState(initialData.image);

  useEffect(() => {
    if (isOpen) {
      setName(initialData.name);
      setType(initialData.type);
      setIcon(initialData.icon);
      setImage(initialData.image);
    }
  }, [isOpen, initialData]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  // React Portal: Modalı DOM'un en tepesine taşır (Sidebar kısıtlamasından kurtarır)
  return ReactDOM.createPortal(
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div style={styles.header}>
          <span style={styles.headerTitle}>Evren Düzenleme</span>
          <button onClick={onClose} style={styles.closeBtn}><X size={16} /></button>
        </div>

        {/* Body */}
        <div style={styles.body}>
          {/* İsim ve İkon */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <IconSelector selectedIcon={icon} onSelect={setIcon} direction="bottom" />
            <input 
              style={styles.input} 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="Evren Adı"
            />
          </div>

          {/* Tür Seçimi */}
          <select style={styles.select} value={type} onChange={(e) => setType(e.target.value)}>
            {['Fantasy', 'Sci-Fi', 'Cyberpunk', 'Modern', 'Horror', 'Post-Apocalyptic'].map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>

          {/* Görsel Alanı */}
          <div style={styles.imageRow}>
            <div style={{...styles.miniPreview, backgroundImage: image ? `url(${image})` : 'none'}}>
               {!image && <ImageIcon size={16} color="#64748b"/>}
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '2px' }}>Arkaplan Görseli</span>
                <label style={styles.uploadBtn}>
                    <Upload size={12} /> Değiştir
                    <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <button onClick={() => { onSave({ name, type, icon, image }); onClose(); }} style={styles.saveBtn}>
            <Check size={14} /> Kaydet
          </button>
        </div>
      </div>
    </div>,
    document.body // Modalı doğrudan body elementine render et
  );
}

// Stiller
const styles: { [key: string]: React.CSSProperties } = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0,0,0,0.6)', // Hafif karartma
    backdropFilter: 'blur(4px)', // Arkaplanı bulanıklaştır
    zIndex: 99999, // En üstte durması için
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modal: {
    width: '320px',
    background: '#1e293b',
    borderRadius: '12px',
    border: '1px solid #334155',
    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
    display: 'flex',
    flexDirection: 'column',
    animation: 'fadeIn 0.2s ease-out'
  },
  header: {
    padding: '12px 15px',
    borderBottom: '1px solid #334155',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  headerTitle: {
    fontWeight: '600',
    color: '#e2e8f0',
    fontSize: '13px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center'
  },
  body: {
    padding: '15px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  input: {
    flex: 1,
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '6px',
    padding: '0 10px',
    color: 'white',
    outline: 'none',
    height: '42px',
    fontSize: '14px'
  },
  select: {
    width: '100%',
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '6px',
    padding: '0 10px',
    color: '#cbd5e1',
    outline: 'none',
    height: '36px',
    fontSize: '13px',
    cursor: 'pointer'
  },
  imageRow: {
    display: 'flex',
    gap: '10px',
    background: 'rgba(255,255,255,0.02)',
    padding: '8px',
    borderRadius: '6px',
    border: '1px solid #334155',
    alignItems: 'center'
  },
  miniPreview: {
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    background: '#0f172a',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid #334155'
  },
  uploadBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '11px',
    color: '#4ade80',
    cursor: 'pointer',
    fontWeight: '600'
  },
  footer: {
    padding: '10px 15px',
    borderTop: '1px solid #334155',
    display: 'flex',
    justifyContent: 'flex-end'
  },
  saveBtn: {
    background: '#4ade80',
    color: '#064e3b',
    border: 'none',
    borderRadius: '6px',
    padding: '6px 20px',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  }
};