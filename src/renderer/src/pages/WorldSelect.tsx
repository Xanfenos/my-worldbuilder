import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Plus, Edit3, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useWorld, World } from '../context/WorldContext';
// DÜZELTME BURADA: Artık UniversalModal yerine WorldCreationModal'ı çağırıyoruz
import WorldCreationModal from '../components/modals/WorldCreationModal'; 

export default function WorldSelect() {
  const navigate = useNavigate();
  const { worlds, selectWorld, updateWorld, deleteWorld, createWorld} = useWorld();
  
  // State'ler
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, worldId: string } | null>(null);
  
  // Modal Kontrolleri
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingWorld, setEditingWorld] = useState<World | undefined>(undefined);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Referanslar
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // --- Yardımcı Fonksiyonlar ---

  const handleCreate = (data: { name: string; type: string; icon: string; image: string }) => {
    // Artık tüm işlemi Context hallediyor (Config dahil)
    createWorld({
      name: data.name,
      type: data.type,
      icon: data.icon,
      image: data.image
    });
  };

  const handleUpdate = (data: { name: string; type: string; icon: string; image: string }) => {
    if (editingWorld) {
      updateWorld(editingWorld.id, {
        name: data.name,
        type: data.type,
        icon: data.icon,
        image: data.image
      });
    }
  };

  const openCreateModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setModalMode('create');
    setEditingWorld(undefined);
    setModalOpen(true);
  };

  const openEditModal = (world: World) => {
    setModalMode('edit');
    setEditingWorld(world);
    setModalOpen(true);
    setContextMenu(null);
  };

  // Karosel & Menü işlemleri
  const scrollCarousel = (dir: 'left' | 'right') => {
    if (carouselRef.current) {
      const amount = 240;
      carouselRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const clickOut = (e: any) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) setContextMenu(null);
    };
    document.addEventListener('mousedown', clickOut);
    return () => document.removeEventListener('mousedown', clickOut);
  }, []);

  return (
    <div style={styles.container} onClick={() => { setSelectedId(null); setContextMenu(null); }}>
      <h1 style={styles.title}>EVRENİNİ SEÇ</h1>

      {/* KAROSEL */}
      <div style={{position: 'relative', width: '100%', maxWidth: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {worlds.length > 0 && <button onClick={(e) => { e.stopPropagation(); scrollCarousel('left'); }} style={styles.navArrowLeft}><ChevronLeft size={32} /></button>}
        
        <div style={styles.carouselWrapper} ref={carouselRef}>
          {worlds.map(world => {
            const isSelected = selectedId === world.id;
            return (
              <div 
                key={world.id}
                onClick={(e) => { e.stopPropagation(); setSelectedId(world.id); setContextMenu(null); }}
                onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setSelectedId(world.id); setContextMenu({ x: e.clientX, y: e.clientY, worldId: world.id }); }}
                style={{
                  ...styles.card,
                  border: isSelected ? '2px solid #4ade80' : '2px solid rgba(255,255,255,0.1)',
                  transform: isSelected ? 'scale(1.05) translateY(-10px)' : 'scale(1)',
                  opacity: (selectedId && !isSelected) ? 0.5 : 1,
                  zIndex: isSelected ? 10 : 1
                }}
              >
                <div style={{...styles.cardBg, backgroundImage: `url(${world.image})`}} />
                <div style={styles.cardOverlay} />
                <div style={styles.cardContent}>
                  <div style={{fontSize: '32px', marginBottom: '10px'}}>{world.icon}</div>
                  <h3 style={styles.worldName}>{world.name}</h3>
                  <span style={styles.worldType}>{world.type}</span>
                </div>
              </div>
            );
          })}
        </div>
        
        {worlds.length > 0 && <button onClick={(e) => { e.stopPropagation(); scrollCarousel('right'); }} style={styles.navArrowRight}><ChevronRight size={32} /></button>}
      </div>

      {/* SAĞ TIK MENÜSÜ */}
      {contextMenu && (
        <div ref={contextMenuRef} style={{...styles.contextMenu, top: contextMenu.y, left: contextMenu.x}}>
          <button style={styles.contextMenuItem} onClick={(e) => { e.stopPropagation(); const w = worlds.find(x => x.id === contextMenu.worldId); if (w) openEditModal(w); }}>
            <Edit3 size={16} /> Düzenle
          </button>
          <button style={{...styles.contextMenuItem, color: '#ef4444'}} onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(contextMenu.worldId); setContextMenu(null); }}>
            <Trash2 size={16} /> Sil
          </button>
        </div>
      )}

      {/* ALT BUTONLAR */}
      <div style={styles.actionArea}>
        {!selectedId && <button onClick={openCreateModal} style={styles.createBtn}><Plus size={20} /> Yeni Evren Yarat</button>}
        {selectedId && (
          <button onClick={(e) => { e.stopPropagation(); selectWorld(selectedId); const w = worlds.find(x => x.id === selectedId); if (w) navigate(w.lastPath); }} style={styles.enterBtn}>
            Maceraya Başla <ArrowRight size={20} />
          </button>
        )}
      </div>

      {/* DÜZELTME BURADA: UniversalModal yerine WorldCreationModal kullanıyoruz */}
      <WorldCreationModal 
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={modalMode === 'create' ? handleCreate : handleUpdate}
        title={modalMode === 'create' ? 'Yeni Evren Yarat' : 'Evreni Düzenle'}
        initialData={editingWorld}
        typeOptions={['Fantasy', 'Sci-Fi', 'Cyberpunk', 'Modern', 'Horror', 'Post-Apocalyptic']}
      />

      {/* SİLME ONAYI */}
      {deleteConfirmId && (
        <div style={styles.modalOverlay} onClick={() => setDeleteConfirmId(null)}>
          <div style={styles.deleteModal} onClick={(e) => e.stopPropagation()}>
             <div style={styles.deleteIcon}><Trash2 size={24} color="#ef4444" /></div>
             <h3 style={{color:'#f8fafc', marginBottom:'10px'}}>Emin misin?</h3>
             <div style={{display:'flex', gap:'10px', width:'100%'}}>
               <button onClick={() => setDeleteConfirmId(null)} style={styles.cancelBtn}>İptal</button>
               <button onClick={() => { deleteWorld(deleteConfirmId); setDeleteConfirmId(null); setSelectedId(null); }} style={styles.deleteConfirmBtn}>Sil</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    height: '100vh',
    width: '100vw',
    background: '#020617',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: '40px'
  },
  title: {
    color: '#94a3b8',
    fontSize: '14px',
    letterSpacing: '4px',
    marginBottom: '40px'
  },
  
  // --- KAROSEL ALANI ---
  carouselWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    height: '400px',
    padding: '20px',
    maxWidth: 'calc(100vw - 100px)',
    overflowX: 'auto',
    scrollBehavior: 'smooth',
    scrollbarWidth: 'none' // Firefox için scrollbar gizleme
  },
  
  // --- OK BUTONLARI ---
  navArrowLeft: {
    position: 'absolute',
    left: '20px',
    zIndex: 20,
    background: 'rgba(15, 23, 42, 0.8)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    backdropFilter: 'blur(5px)',
    transition: 'all 0.2s'
  },
  navArrowRight: {
    position: 'absolute',
    right: '20px',
    zIndex: 20,
    background: 'rgba(15, 23, 42, 0.8)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    backdropFilter: 'blur(5px)',
    transition: 'all 0.2s'
  },

  // --- KART TASARIMI ---
  card: {
    width: '220px',
    height: '320px',
    borderRadius: '16px',
    position: 'relative',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.4s',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    flexShrink: 0,
    background: '#1e293b'
  },
  cardBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  },
  cardOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)'
  },
  cardContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    padding: '20px',
    zIndex: 2
  },
  worldName: {
    color: 'white',
    fontSize: '20px',
    margin: 0
  },
  worldType: {
    color: '#94a3b8',
    fontSize: '12px',
    textTransform: 'uppercase',
    marginTop: '5px',
    display: 'block'
  },

  // --- AKSİYON ALANI (ALT TARAFTAKİ BUTONLAR) ---
  actionArea: {
    marginTop: '50px',
    height: '60px',
    display: 'flex',
    justifyContent: 'center'
  },
  createBtn: {
    background: '#1e293b',
    color: '#fff',
    border: '1px solid #334155',
    padding: '12px 30px',
    borderRadius: '30px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '14px'
  },
  enterBtn: {
    background: '#4ade80',
    color: '#064e3b',
    border: 'none',
    padding: '12px 40px',
    borderRadius: '30px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontWeight: 'bold',
    fontSize: '16px',
    boxShadow: '0 0 20px rgba(74, 222, 128, 0.4)'
  },

  // --- SAĞ TIK MENÜSÜ ---
  contextMenu: {
    position: 'absolute',
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '8px',
    padding: '5px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
    zIndex: 100,
    minWidth: '150px'
  },
  contextMenuItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    padding: '10px',
    background: 'transparent',
    border: 'none',
    color: '#cbd5e1',
    cursor: 'pointer',
    borderRadius: '6px',
    textAlign: 'left',
    fontSize: '14px'
  },

  // --- SİLME ONAY MODALI ---
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,0.7)',
    backdropFilter: 'blur(5px)',
    zIndex: 99,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  deleteModal: {
    background: '#1e293b',
    padding: '30px',
    borderRadius: '16px',
    width: '300px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '15px',
    border: '1px solid #334155'
  },
  deleteIcon: {
    background: 'rgba(239,68,68,0.1)',
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelBtn: {
    flex: 1,
    padding: '10px',
    background: 'transparent',
    border: '1px solid #334155',
    color: '#cbd5e1',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  deleteConfirmBtn: {
    flex: 1,
    padding: '10px',
    background: '#ef4444',
    border: 'none',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold'
  }
};