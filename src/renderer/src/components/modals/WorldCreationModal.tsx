import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom'; // PORTAL EKLENDİ
import { Upload, X, Check, Image as ImageIcon } from 'lucide-react';
import IconSelector from '../shared/IconSelector';

interface WorldCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; type: string; icon: string; image: string }) => void;
  initialData?: { name: string; type: string; icon: string; image: string };
  title: string;
  typeOptions?: string[];
}

export default function WorldCreationModal({ 
  isOpen, onClose, onSave, initialData, title, typeOptions = ['General'] 
}: WorldCreationModalProps) {
  
  const [name, setName] = useState('');
  const [type, setType] = useState(typeOptions[0]);
  const [image, setImage] = useState('');
  const [icon, setIcon] = useState('🪐');

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name);
        setType(initialData.type);
        setImage(initialData.image);
        setIcon(initialData.icon);
      } else {
        setName('');
        setType(typeOptions[0]);
        setImage('');
        setIcon('🪐');
      }
    }
  }, [isOpen, initialData, typeOptions]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  // PORTAL İLE RENDER
  return ReactDOM.createPortal(
    <div style={styles.overlay} onClick={onClose}>
       {/* onClick={onClose} sayesinde arkaya tıklayınca kapanır */}
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
         {/* Modal içeriğine tıklayınca kapanmayı engelle */}
        
        <div style={styles.header}>
          <h2 style={{fontSize: '18px', fontWeight: '600', color: '#f8fafc'}}>{title}</h2>
          <button onClick={onClose} style={styles.closeBtn}><X size={20} /></button>
        </div>

        <div style={{...styles.previewArea, backgroundImage: image ? `url(${image})` : 'none'}}>
          {!image && (
            <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'10px', color:'#64748b'}}>
              <ImageIcon size={32} />
              <span style={{fontSize:'12px'}}>Görsel Yok</span>
            </div>
          )}
          <label style={styles.uploadOverlay}>
            <Upload size={14} /> Değiştir
            <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
          </label>
        </div>

        <div style={styles.formContent}>
           <div style={{display: 'flex', gap: '10px', alignItems: 'flex-start'}}>
             <IconSelector selectedIcon={icon} onSelect={setIcon} direction="bottom" />

             <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: '10px'}}>
               <input 
                 style={styles.input} 
                 placeholder="Evren Adı (Örn: Orta Dünya)" 
                 value={name} onChange={(e) => setName(e.target.value)} autoFocus 
               />
               <select style={styles.select} value={type} onChange={(e) => setType(e.target.value)}>
                {typeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
               </select>
             </div>
           </div>
        </div>

        <div style={styles.footer}>
          <button onClick={onClose} style={styles.cancelBtn}>İptal</button>
          <button onClick={() => { if(name) { onSave({name, type, icon, image}); onClose(); } }} style={styles.saveBtn}>
            <Check size={16} /> Kaydet
          </button>
        </div>
      </div>
    </div>,
    document.body // Body'ye ışınla
  );
}

// ... styles objesi AYNI kalabilir, zIndex 200 yeterlidir çünkü portal zaten en dışta.
// Sadece customPicker stillerini eklediğinden emin ol.
const styles: { [key: string]: React.CSSProperties } = {
  overlay: { position: 'fixed', top:0, left:0, width:'100%', height:'100%', background:'rgba(0,0,0,0.8)', backdropFilter:'blur(5px)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center'},
  modal: { background: '#1e293b', width: '450px', borderRadius: '16px', border: '1px solid #334155', display:'flex', flexDirection:'column', boxShadow:'0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'visible' },
  header: { padding: '20px', display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #334155' },
  closeBtn: { background:'transparent', border:'none', color:'#94a3b8', cursor:'pointer' },
  previewArea: { height: '150px', background: '#0f172a', position: 'relative', display:'flex', alignItems:'center', justifyContent:'center', backgroundSize:'cover', backgroundPosition:'center', borderBottom: '1px solid #334155' },
  uploadOverlay: { position: 'absolute', bottom: '10px', right: '10px', background: 'rgba(15, 23, 42, 0.8)', padding: '6px 12px', borderRadius: '20px', color: 'white', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.1)', transition: 'all 0.2s' },
  formContent: { padding: '20px' },
  input: { width: '100%', height: '42px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '0 15px', color: 'white', outline: 'none', fontSize: '15px', fontWeight: '500' },
  select: { width: '100%', height: '42px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '0 10px', color: '#cbd5e1', outline: 'none', cursor: 'pointer' },
  footer: { padding: '20px', borderTop: '1px solid #334155', display: 'flex', gap: '10px' },
  cancelBtn: { flex: 1, padding: '12px', background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: 'background 0.2s' },
  saveBtn: { flex: 2, padding: '12px', background: '#4ade80', border: 'none', color: '#064e3b', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'transform 0.1s', boxShadow: '0 4px 10px rgba(74, 222, 128, 0.2)' },
  
  // Custom Picker Stilleri (WorldCreationModal için önemli)
  emojiBtn: { width: '60px', height: '50px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' },
  customPicker: { position: 'absolute', top: '110%', left: '-10px', width: '480px', maxHeight: '300px', overflowY: 'auto', overflowX: 'hidden', background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)', zIndex: 210, padding: '15px', display: 'flex', flexDirection: 'column', gap: '15px' },
  categorySection: { display: 'flex', flexDirection: 'column', gap: '8px' },
  categoryTitle: { fontSize: '10px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', paddingLeft: '2px' },
  emojiGrid: { display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '5px' },
  gridItem: { background: 'rgba(255,255,255,0.02)', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '6px', borderRadius: '6px', transition: 'all 0.1s', display: 'flex', alignItems: 'center', justifyContent: 'center' }
};