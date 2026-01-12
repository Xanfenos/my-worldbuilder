import React, { useState, useEffect } from 'react';
import { useSystem } from '../../../context/SystemContext';
import { useTheme } from '../../../context/ThemeContext';
import { useModal } from '../../../context/ModalContext';
import InputModal from '../../../components/modals/InputModal';
import * as LucideIcons from 'lucide-react';
import { FileText, Plus, FileSpreadsheet, ArrowRight, HelpCircle, MousePointer2, Move, Layout, Edit3, Trash2 } from 'lucide-react';

export default function SystemDashboard({ view }: { view: 'all' | 'main' | 'sheets' | 'docs' }) {
  const { system, setActiveBlockId, setActiveSheetPageId, addBlock, updateCategory, removeCategory, saveSystem } = useSystem();
  const { theme } = useTheme();
  const { showConfirm } = useModal();

  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, targetId: string, type: 'doc' | 'page' | 'category' } | null>(null);
  const [renameModal, setRenameModal] = useState<{ isOpen: boolean, id: string, name: string, type: 'category' | 'page' }>({ isOpen: false, id:'', name:'', type:'category' });

  useEffect(() => { const handleClick = () => setContextMenu(null); window.addEventListener('click', handleClick); return () => window.removeEventListener('click', handleClick); }, []);

  const getIcon = (name: string, size = 24) => {
    const pascalCase = name.charAt(0).toUpperCase() + name.slice(1);
    // @ts-ignore
    const IconComp = LucideIcons[pascalCase] || LucideIcons.Folder;
    return <IconComp size={size} />;
  };

  const handleContextMenu = (e: React.MouseEvent, targetId: string, type: 'doc' | 'page' | 'category') => { e.preventDefault(); e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, targetId, type }); };
  const handleDelete = () => {
      if (!contextMenu) return;
      const { targetId, type } = contextMenu;
      if (type === 'page') showConfirm('Sayfayı Sil', 'Silinsin mi?', () => { system.sheetPages = system.sheetPages.filter(p => p.id !== targetId); saveSystem(); });
      else if (type === 'category') showConfirm('Kategoriyi Sil', 'Silinsin mi?', () => removeCategory(targetId));
      setContextMenu(null);
  };
  const handleRename = (val: string) => {
      if (renameModal.type === 'page') { system.sheetPages = system.sheetPages.map(p => p.id === renameModal.id ? { ...p, name: val } : p); saveSystem(); }
      else updateCategory(renameModal.id, val);
      setRenameModal({ ...renameModal, isOpen: false });
  };

  const MiniSheetPreview = ({ page }: any) => {
      const scale = 0.35;
      return (
          <div style={{ width: '100%', height: '220px', background: theme.colors.background, borderBottom: `1px solid ${theme.colors.border}`, position:'relative', overflow:'hidden' }}>
              <div style={{ width: '794px', height: '1123px', transform: `scale(${scale})`, transformOrigin: 'top left', position: 'absolute', top: 10, left: 10, background: 'white', color: 'black', boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}>
                  {page.widgets.map((w: any) => (
                      <div key={w.id} style={{ position:'absolute', left: w.x, top: w.y, width: w.w, height: w.h, border: w.type === 'text' ? 'none' : '1px solid #ccc', background: w.type === 'stat-box' ? '#f3f4f6' : 'transparent', overflow: 'hidden', display:'flex', alignItems:'center', justifyContent:'center', padding: '5px' }}>
                          {w.type === 'text' && <div style={{fontSize:`${(w.fontSize || 12)}px`, width:'100%', height:'100%', overflow:'hidden'}} dangerouslySetInnerHTML={{__html: w.value || ''}} />}
                          {w.type === 'stat-box' && <div style={{textAlign:'center'}}><div style={{fontSize:'10px', fontWeight:'bold'}}>{w.label}</div><div style={{fontSize:'20px', fontWeight:'bold'}}>{w.value}</div></div>}
                          {w.type === 'image' && w.value && <img src={w.value} style={{width:'100%', height:'100%', objectFit:'cover'}} />}
                      </div>
                  ))}
              </div>
          </div>
      );
  };

  if (view === 'main') {
      return (
        <div style={{ padding: '40px', height: '100%', overflowY: 'auto', background: `radial-gradient(circle at top right, ${theme.colors.accent}10, transparent 40%), ${theme.colors.background}` }}>
            <div style={{marginBottom: '40px', textAlign:'center'}}><h1 style={{fontSize:'36px', fontWeight:'800', color: theme.colors.text, marginBottom:'10px'}}>Sistem Mimarı</h1><p style={{color: theme.colors.text, opacity:0.6, fontSize:'16px'}}>Oyununuzun kalbini buradan yönetin.</p></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', maxWidth:'900px', margin:'0 auto' }}>
                {/* Karakter Kağıdı Kartı */}
                <div onClick={() => setActiveBlockId('character-dashboard')} style={{ background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius: '20px', padding: '30px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '20px', transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = `0 15px 30px ${theme.colors.accent}20`; e.currentTarget.style.borderColor = theme.colors.accent; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = theme.colors.border; }}>
                    <div style={{width:'60px', height:'60px', borderRadius:'15px', background: theme.colors.accent, color: theme.colors.accentText, display:'flex', alignItems:'center', justifyContent:'center', boxShadow: `0 10px 20px ${theme.colors.accent}40`}}><FileSpreadsheet size={32} /></div>
                    <div><h2 style={{fontSize:'24px', fontWeight:'bold', color: theme.colors.text, marginBottom:'5px'}}>Karakter Kağıdı</h2><p style={{fontSize:'14px', opacity:0.6, lineHeight:1.5}}>Görsel karakter kağıtları tasarlayın.</p></div>
                    <div style={{marginTop:'auto', padding:'10px', background: theme.colors.background, borderRadius:'10px', fontSize:'13px', fontWeight:'600', color: theme.colors.text, display:'flex', justifyContent:'space-between'}}><span>{system.sheetPages?.length || 0} Sayfa Tasarımı</span><ArrowRight size={16} /></div>
                </div>
                {/* Sistem Belgeleri Kartı */}
                <div onClick={() => setActiveBlockId('docs-dashboard')} style={{ background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius: '20px', padding: '30px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '20px', transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = `0 15px 30px rgba(0,0,0,0.2)`; e.currentTarget.style.borderColor = theme.colors.text+'40'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = theme.colors.border; }}>
                    <div style={{width:'60px', height:'60px', borderRadius:'15px', background: theme.colors.background, border:`1px solid ${theme.colors.border}`, color: theme.colors.text, display:'flex', alignItems:'center', justifyContent:'center'}}><LucideIcons.Book size={32} /></div>
                    <div><h2 style={{fontSize:'24px', fontWeight:'bold', color: theme.colors.text, marginBottom:'5px'}}>Sistem Belgeleri</h2><p style={{fontSize:'14px', opacity:0.6, lineHeight:1.5}}>Oyun kuralları ve mekanikleri.</p></div>
                    <div style={{marginTop:'auto', padding:'10px', background: theme.colors.background, borderRadius:'10px', fontSize:'13px', fontWeight:'600', color: theme.colors.text, display:'flex', justifyContent:'space-between'}}><span>{system.categories.length} Kategori</span><ArrowRight size={16} /></div>
                </div>
            </div>
            {/* Yardım Kartı */}
            <div style={{maxWidth:'900px', margin:'40px auto 0 auto', padding:'25px', background: theme.colors.card, border:`1px solid ${theme.colors.border}`, borderRadius:'16px', display:'flex', gap:'20px', alignItems:'center'}}>
                <div style={{padding:'15px', background: theme.colors.background, borderRadius:'50%', border:`1px solid ${theme.colors.border}`}}><HelpCircle size={24} color={theme.colors.text} opacity={0.7}/></div>
                <div style={{flex:1}}><h3 style={{fontSize:'16px', fontWeight:'bold', marginBottom:'5px', color: theme.colors.text}}>Nasıl Kullanılır?</h3><div style={{display:'flex', gap:'30px', fontSize:'13px', opacity:0.7, marginTop:'10px'}}><div style={{display:'flex', gap:'8px', alignItems:'center'}}><MousePointer2 size={14}/> <span>Sağ tık ile menüleri açın.</span></div><div style={{display:'flex', gap:'8px', alignItems:'center'}}><Move size={14}/> <span>Ögeleri sürükleyerek sıralayın.</span></div><div style={{display:'flex', gap:'8px', alignItems:'center'}}><Layout size={14}/> <span>Izgara sistemi hizalamayı kolaylaştırır.</span></div></div></div>
            </div>
        </div>
      );
  }

  // Karakter Kağıtları Listesi
  if (view === 'sheets') {
      return (
          <div style={{ padding: '40px', height: '100%', overflowY: 'auto', background: theme.colors.background }}>
              <div style={{maxWidth:'1200px', margin:'0 auto'}}>
                  <button onClick={() => setActiveBlockId('main-dashboard')} style={{background:'transparent', border:'none', color:theme.colors.text, cursor:'pointer', display:'flex', alignItems:'center', gap:'5px', marginBottom:'20px', opacity:0.6}}><ArrowRight size={16} style={{transform:'rotate(180deg)'}}/> Geri Dön</button>
                  <h1 style={{fontSize:'28px', fontWeight:'bold', marginBottom:'30px', color: theme.colors.text}}>Karakter Kağıdı Sayfaları</h1>
                  <div style={{display:'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap:'25px'}}>
                      {system.sheetPages?.map((page, idx) => (
                          <div key={page.id} onClick={() => { setActiveBlockId('character-sheet'); setActiveSheetPageId(page.id); }} onContextMenu={(e) => handleContextMenu(e, page.id, 'page')} style={{ background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius: '12px', overflow:'hidden', cursor:'pointer', transition: 'transform 0.2s, box-shadow 0.2s', display:'flex', flexDirection:'column' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = `0 10px 20px rgba(0,0,0,0.2)`; e.currentTarget.style.borderColor = theme.colors.accent; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = theme.colors.border; }}>
                              <MiniSheetPreview page={page} />
                              <div style={{padding:'15px', borderTop:`1px solid ${theme.colors.border}`, background: theme.colors.card, flex:1}}><div style={{fontSize:'16px', fontWeight:'bold', color: theme.colors.text}}>{page.name}</div><div style={{fontSize:'12px', opacity:0.5, marginTop:'5px'}}>{page.widgets.length} Bileşen</div></div>
                          </div>
                      ))}
                  </div>
              </div>
              {contextMenu && (
                <div style={{ position: 'fixed', top: contextMenu.y, left: contextMenu.x, background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius: '6px', padding: '5px', zIndex: 9999, boxShadow: '0 5px 15px rgba(0,0,0,0.3)', minWidth: '120px' }}>
                    <button onClick={() => { setRenameModal({isOpen:true, id:contextMenu.targetId, name: system.sheetPages.find(p=>p.id===contextMenu.targetId)?.name || '', type:'page'}); setContextMenu(null); }} style={{textAlign:'left', padding:'8px 10px', background:'transparent', border:'none', color:theme.colors.text, cursor:'pointer', fontSize:'13px', display:'flex', alignItems:'center', gap:'8px', width:'100%', borderRadius:'4px'}} onMouseEnter={(e)=>e.currentTarget.style.background=theme.colors.accent+'20'} onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}><Edit3 size={14}/> Düzenle</button>
                    <button onClick={handleDelete} style={{textAlign:'left', padding:'8px 10px', background:'transparent', border:'none', color:'#ef4444', cursor:'pointer', fontSize:'13px', display:'flex', alignItems:'center', gap:'8px', width:'100%', borderRadius:'4px'}} onMouseEnter={(e)=>e.currentTarget.style.background='#ef444420'} onMouseLeave={(e)=>e.currentTarget.style.background='transparent'}><Trash2 size={14}/> Sil</button>
                </div>
              )}
              <InputModal isOpen={renameModal.isOpen} title="Yeniden Adlandır" defaultValue={renameModal.name} onConfirm={handleRename} onClose={() => setRenameModal({...renameModal, isOpen:false})} />
          </div>
      );
  }

  // Sistem Belgeleri Listesi
  if (view === 'docs') {
      return (
        <div style={{ padding: '40px', height: '100%', overflowY: 'auto', background: theme.colors.background }}>
            <div style={{maxWidth:'1200px', margin:'0 auto'}}>
                <button onClick={() => setActiveBlockId('main-dashboard')} style={{background:'transparent', border:'none', color:theme.colors.text, cursor:'pointer', display:'flex', alignItems:'center', gap:'5px', marginBottom:'20px', opacity:0.6}}><ArrowRight size={16} style={{transform:'rotate(180deg)'}}/> Geri Dön</button>
                <h1 style={{fontSize:'28px', fontWeight:'bold', marginBottom:'30px', color: theme.colors.text}}>Sistem Belgeleri</h1>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {system.categories.map(cat => (
                        <div key={cat.id} onContextMenu={(e) => handleContextMenu(e, cat.id, 'category')} style={{ background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius: '12px', padding:'20px', cursor:'default', transition: 'box-shadow 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.boxShadow = `0 5px 15px rgba(0,0,0,0.1)`} onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}>
                            <div style={{display:'flex', alignItems:'center', gap:'10px', marginBottom:'15px'}}><div style={{padding:'8px', borderRadius:'8px', background: theme.colors.background, border:`1px solid ${theme.colors.border}`}}>{getIcon(cat.icon)}</div><h3 style={{fontSize:'16px', fontWeight:'bold', margin:0, color: theme.colors.text}}>{cat.label}</h3></div>
                            <div style={{display:'flex', flexDirection:'column', gap:'5px'}}>
                                {system.blocks.filter(b => b.category === cat.id).map(doc => ( <div key={doc.id} onClick={() => setActiveBlockId(doc.id)} style={{padding:'6px 8px', borderRadius:'6px', background: theme.colors.background, fontSize:'12px', cursor:'pointer', display:'flex', gap:'5px', alignItems:'center', color: theme.colors.text}}><FileText size={12} opacity={0.5}/> {doc.title}</div> ))}
                                <button onClick={() => addBlock(cat.id)} style={{marginTop:'5px', padding:'8px', background:'transparent', border:`1px dashed ${theme.colors.border}`, borderRadius:'6px', fontSize:'12px', cursor:'pointer', color: theme.colors.accent, display:'flex', justifyContent:'center', alignItems:'center', gap:'5px'}}><Plus size={12}/> Belge Ekle</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {/* Modallar aynı state kullanır, yukarıda render edildi */}
        </div>
      );
  }

  return null;
}