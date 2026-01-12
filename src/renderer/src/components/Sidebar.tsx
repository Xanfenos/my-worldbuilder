import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  Book, Map as MapIcon, Swords, Settings, Home, Edit3, Dices, 
  ChevronRight, ChevronLeft, ChevronDown, Plus, FileText, 
  LayoutDashboard, FileSpreadsheet, File, GripVertical, Smile, Trash2, PenLine
} from 'lucide-react';
import { useWorld } from '../context/WorldContext';
import { useTheme } from '../context/ThemeContext';
import { useSystem } from '../context/SystemContext';
import { useModal } from '../context/ModalContext';
import SidebarEditModal from './modals/SidebarEditModal';
import InputModal from './modals/InputModal';
import IconPickerModal from './modals/IconPickerModal';
import * as LucideIcons from 'lucide-react';

const getIcon = (name: string, size = 16) => {
  if (!name) return <File size={size} />;
  const pascalCase = name.charAt(0).toUpperCase() + name.slice(1);
  // @ts-ignore
  const IconComp = LucideIcons[pascalCase] || LucideIcons.File;
  return <IconComp size={size} />;
};

export default function Sidebar({ collapsed, setCollapsed }: { collapsed: boolean, setCollapsed: (val: boolean) => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentWorld, updateWorld } = useWorld();
  const { theme } = useTheme();
  const { showConfirm } = useModal();
  
  const { 
    system, activeBlockId, setActiveBlockId, activeSheetPageId, setActiveSheetPageId,
    addBlock, addCategory, removeCategory, updateCategory, saveSystem 
  } = useSystem();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  
  const [expandedSections, setExpandedSections] = useState({ character: true, docs: true });
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [draggedPageIdx, setDraggedPageIdx] = useState<number | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, targetId: string, type: 'category' | 'page' } | null>(null);
  const [inputModal, setInputModal] = useState<{ isOpen: boolean, title: string, defaultValue: string, onConfirm: (val: string) => void }>({ isOpen: false, title: '', defaultValue: '', onConfirm: () => {} });
  const [iconModal, setIconModal] = useState<{ isOpen: boolean, targetId: string, type: 'category' | 'page' }>({ isOpen: false, targetId: '', type: 'category' });

  useEffect(() => { const handleClick = () => setContextMenu(null); window.addEventListener('click', handleClick); return () => window.removeEventListener('click', handleClick); }, []);
  useEffect(() => { if (system.categories.length > 0 && expandedCategories.length === 0) setExpandedCategories(system.categories.map(c => c.id)); }, [system.categories]);
  
  const startResizing = (e: React.MouseEvent) => { setIsResizing(true); e.preventDefault(); };
  useEffect(() => { const handleMouseMove = (e: MouseEvent) => { if (isResizing) { let w = e.clientX; if (w < 200) w = 200; if (w > 600) w = 600; setSidebarWidth(w); } }; const handleMouseUp = () => setIsResizing(false); if (isResizing) { window.addEventListener('mousemove', handleMouseMove); window.addEventListener('mouseup', handleMouseUp); } return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); }; }, [isResizing]);

  const handleContextMenu = (e: React.MouseEvent, targetId: string, type: 'category' | 'page') => { e.preventDefault(); e.stopPropagation(); setContextMenu({ x: e.clientX, y: e.clientY, targetId, type }); };
  const handleRenamePage = (pid: string, old: string) => { setInputModal({ isOpen: true, title: 'Adlandır', defaultValue: old, onConfirm: (v) => { if(!v) return; system.sheetPages = system.sheetPages.map(p=>p.id===pid?{...p, name:v}:p); saveSystem(); } }); };
  const handleDeletePage = (pid: string) => { showConfirm('Sil?', 'Sayfa silinecek.', () => { system.sheetPages = system.sheetPages.filter(p=>p.id!==pid); saveSystem(); }); };
  const handleChangeIcon = (tid: string, type: 'category'|'page') => { setIconModal({ isOpen: true, targetId: tid, type }); };
  const handlePageDrop = () => { setDraggedPageIdx(null); saveSystem(); };
  const handlePageDragOver = (e: React.DragEvent, idx: number) => { e.preventDefault(); if (draggedPageIdx === null || draggedPageIdx === idx) return; const items = [...(system.sheetPages||[])]; const item = items[draggedPageIdx]; items.splice(draggedPageIdx, 1); items.splice(idx, 0, item); system.sheetPages = items; setDraggedPageIdx(idx); };
  const handleNewDoc = (e: React.MouseEvent, cid: string) => { e.stopPropagation(); e.preventDefault(); if(!location.pathname.includes('/system')) navigate('/app/system'); addBlock({ category: cid, type: 'text', title: 'Yeni Belge', content: '', data: {} }); };
  const handleAddCategory = () => setInputModal({ isOpen: true, title: 'Yeni Klasör', defaultValue: '', onConfirm: (v) => v && addCategory(v) });
  const handleRenameCategory = (id: string, old: string) => setInputModal({ isOpen: true, title: 'Adlandır', defaultValue: old, onConfirm: (v) => v && updateCategory(id, v) });
  const handleDeleteCategory = (id: string) => showConfirm('Sil?', 'Klasör silinecek.', () => removeCategory(id));
  const toggleCategory = (id: string, e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); setExpandedCategories(p => p.includes(id) ? p.filter(c=>c!==id) : [...p, id]); };
  
  const isSystemPage = location.pathname.includes('/app/system');

  return (
    <aside ref={sidebarRef} style={{ width: collapsed ? '70px' : `${sidebarWidth}px`, height: '100%', display: 'flex', flexDirection: 'column', flexShrink: 0, background: theme.colors.card, borderRight: `1px solid ${theme.colors.border}`, position: 'relative', userSelect: 'none', transition: isResizing ? 'none' : 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 100 }}>
      <button onClick={() => setCollapsed(!collapsed)} style={{ position: 'absolute', top: '50px', right: collapsed ? '0' : '-12px', left: collapsed ? '0' : 'auto', margin: collapsed ? '0 auto' : '0', width: '24px', height: '24px', borderRadius: '50%', background: theme.colors.border, color: theme.colors.text, border: `1px solid ${theme.colors.card}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', zIndex: 10 }}>{collapsed ? <ChevronRight size={14}/> : <ChevronLeft size={14}/>}</button>
      <div style={{display: 'flex', alignItems: 'center', borderBottom: `1px solid ${theme.colors.border}`, padding: collapsed ? '20px 0' : '20px', justifyContent: collapsed ? 'center' : 'flex-start', flexShrink: 0}}>
        <div style={{width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', background: theme.colors.background, border: `1px solid ${theme.colors.border}`, cursor:'pointer'}} onClick={() => navigate('/app/lore')}> {currentWorld?.icon || '🪐'} </div>
        {!collapsed && ( <div style={{marginLeft:'10px', overflow:'hidden'}}><div style={{fontWeight:'600', fontSize:'14px', color:theme.colors.text}}>{currentWorld?.name}</div><span style={{fontSize:'11px', opacity:0.5}}>{currentWorld?.type}</span></div> )}
      </div>

      <nav style={{padding: '10px', flex: 1, display: 'flex', flexDirection: 'column', alignItems: collapsed ? 'center' : 'stretch', overflowY: 'auto', overflowX: 'hidden'}}>
        <SidebarItem collapsed={collapsed} to="/app/lore" icon={<Book size={18} />} label="Lore & Wiki" theme={theme} />
        <SidebarItem collapsed={collapsed} to="/app/map" icon={<MapIcon size={18} />} label="Harita" theme={theme} />
        <SidebarItem collapsed={collapsed} to="/app/battle" icon={<Swords size={18} />} label="Savaşlar" theme={theme} />
        
        {/* ANA SİSTEM BUTONU (ID: main-dashboard) */}
        <div onClick={() => { navigate('/app/system'); setActiveBlockId('main-dashboard'); }} style={{cursor:'pointer'}}>
            <SidebarItem collapsed={collapsed} to="/app/system" icon={<Dices size={18} />} label="Sistem Mimarı" theme={theme} isActive={location.pathname.includes('/app/system') && activeBlockId === 'main-dashboard'} />
        </div>

        {!collapsed && isSystemPage && (
          <div style={{ paddingLeft: '10px', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', animation: 'fadeIn 0.3s' }}>
             
             {/* KARAKTER KAĞIDI BAŞLIĞI (ID: character-dashboard) */}
             <div style={{ background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius: '8px', overflow:'hidden', borderColor: activeBlockId === 'character-dashboard' ? theme.colors.accent : theme.colors.border }}>
                 <div onClick={() => { setActiveBlockId('character-dashboard'); setExpandedSections(prev => ({...prev, character: !prev.character})); }} style={{ background: activeBlockId === 'character-dashboard' ? `linear-gradient(90deg, ${theme.colors.accent}40, transparent)` : 'rgba(255,255,255,0.03)', padding: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', borderLeft: `3px solid ${activeBlockId === 'character-dashboard' ? theme.colors.accent : 'transparent'}` }}>
                    <div style={{ width:'24px', height:'24px', background: theme.colors.accent, borderRadius:'4px', display:'flex', alignItems:'center', justifyContent:'center', color: theme.colors.accentText }}><FileSpreadsheet size={14} /></div>
                    <div style={{flex:1}}><span style={{fontSize:'13px', fontWeight:'bold', color: theme.colors.text}}>Karakter Kağıdı</span></div>
                    {expandedSections.character ? <ChevronDown size={14} opacity={0.5}/> : <ChevronRight size={14} opacity={0.5}/>}
                 </div>
                 {expandedSections.character && (
                    <div style={{padding:'5px', borderTop:`1px solid ${theme.colors.border}50`}}>
                        {system.sheetPages?.map((page, idx) => (
                            <div key={page.id} draggable onDragStart={(e) => { setDraggedPageIdx(idx); e.dataTransfer.effectAllowed = 'move'; }} onDragOver={(e) => handlePageDragOver(e, idx)} onDragEnd={handlePageDrop} onClick={() => { setActiveBlockId('character-sheet'); setActiveSheetPageId(page.id); }} onContextMenu={(e) => handleContextMenu(e, page.id, 'page')} className="sidebar-folder" style={{ display:'flex', alignItems:'center', gap:'8px', padding:'6px 8px', borderRadius:'4px', cursor:'pointer', fontSize:'12px', color: theme.colors.text, opacity: 0.9, background: activeSheetPageId === page.id && activeBlockId === 'character-sheet' ? theme.colors.accent + '20' : (draggedPageIdx === idx ? theme.colors.card : 'transparent'), border: activeSheetPageId === page.id && activeBlockId === 'character-sheet' ? `1px solid ${theme.colors.accent}40` : '1px solid transparent' }}>
                                <GripVertical size={12} opacity={0.3}/> {getIcon(page.icon, 13)} <span style={{flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{page.name}</span>
                            </div>
                        ))}
                    </div>
                 )}
             </div>

             {/* SİSTEM BELGELERİ BAŞLIĞI (ID: docs-dashboard) */}
             <div style={{ background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius: '8px', overflow:'hidden', marginTop:'5px', borderColor: activeBlockId === 'docs-dashboard' ? theme.colors.accent : theme.colors.border }}>
                 <div onClick={() => { setActiveBlockId('docs-dashboard'); setExpandedSections(prev => ({...prev, docs: !prev.docs})); }} style={{ background: activeBlockId === 'docs-dashboard' ? `linear-gradient(90deg, ${theme.colors.accent}40, transparent)` : 'rgba(255,255,255,0.03)', padding: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', borderLeft: `3px solid ${activeBlockId === 'docs-dashboard' ? theme.colors.accent : 'transparent'}` }}>
                    <div style={{ width:'24px', height:'24px', background: theme.colors.accent, borderRadius:'4px', display:'flex', alignItems:'center', justifyContent:'center', color: theme.colors.accentText }}><Book size={14} /></div>
                    <div style={{display:'flex', alignItems:'center', flex:1, justifyContent:'space-between'}}>
                        <span style={{fontSize:'13px', fontWeight:'bold', color: theme.colors.text}}>SİSTEM BELGELERİ</span>
                        <button onClick={(e) => {e.stopPropagation(); handleAddCategory()}} style={{background:'transparent', border:'none', cursor:'pointer', opacity:0.7, padding:'2px'}}><Plus size={16} color={theme.colors.text}/></button>
                    </div>
                 </div>
                 {expandedSections.docs && (
                     <div style={{padding:'5px', borderTop:`1px solid ${theme.colors.border}50`}}>
                         {system.categories.map(cat => {
                            const docs = system.blocks.filter(b => b.category === cat.id);
                            const isExpanded = expandedCategories.includes(cat.id);
                            return (
                              <div key={cat.id} className="category-group" style={{ marginBottom:'2px' }}>
                                <div className="sidebar-folder" onClick={(e) => toggleCategory(cat.id, e)} onContextMenu={(e) => handleContextMenu(e, cat.id, 'category')} style={{ display: 'flex', alignItems: 'center', padding: '6px 8px', borderRadius: '6px', cursor: 'pointer', color: theme.colors.text, fontSize: '13px', opacity: 0.9 }}>
                                   <span style={{marginRight:'5px', opacity:0.6}}>{isExpanded ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}</span>
                                   <span style={{marginRight:'5px', opacity:0.8}}>{getIcon(cat.icon, 14)}</span>
                                   <span style={{flex:1, fontWeight:'500'}}>{cat.label}</span>
                                   <div className="folder-actions" style={{display:'none', gap:'4px'}}><button onClick={(e) => {e.stopPropagation(); handleNewDoc(e, cat.id)}}><Plus size={14} color={theme.colors.text}/></button></div>
                                </div>
                                {isExpanded && (
                                  <div style={{ marginLeft: '10px', borderLeft: `1px solid ${theme.colors.border}`, paddingLeft: '10px', display:'flex', flexDirection:'column', gap:'2px', marginTop:'2px' }}>
                                     {docs.map(doc => (
                                       <div key={doc.id} onClick={() => setActiveBlockId(doc.id)} style={{ padding: '5px 8px', borderRadius: '4px', cursor: 'pointer', color: activeBlockId === doc.id ? theme.colors.accent : theme.colors.text, background: activeBlockId === doc.id ? theme.colors.accent + '15' : 'transparent', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                          <FileText size={12} opacity={0.7}/> <span style={{whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{doc.title}</span>
                                       </div>
                                     ))}
                                  </div>
                                )}
                              </div>
                            );
                         })}
                     </div>
                 )}
             </div>
          </div>
        )}
      </nav>

      {contextMenu && (
          <div style={{ position: 'fixed', top: contextMenu.y, left: contextMenu.x, background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius: '6px', padding: '5px', zIndex: 9999, boxShadow: '0 5px 15px rgba(0,0,0,0.3)', minWidth: '120px' }}>
              <button onClick={() => { if(contextMenu.type === 'category') handleRenameCategory(contextMenu.targetId, system.categories.find(c=>c.id===contextMenu.targetId)?.label || ''); else handleRenamePage(contextMenu.targetId, system.sheetPages.find(p=>p.id===contextMenu.targetId)?.name || ''); setContextMenu(null); }} style={ctxBtnStyle(theme)} onMouseEnter={hoverCtx} onMouseLeave={leaveCtx}><Edit3 size={12}/> Düzenle</button>
              <button onClick={() => { handleChangeIcon(contextMenu.targetId, contextMenu.type); setContextMenu(null); }} style={ctxBtnStyle(theme)} onMouseEnter={hoverCtx} onMouseLeave={leaveCtx}><Smile size={12}/> İkon</button>
              <button onClick={() => { if(contextMenu.type === 'category') handleDeleteCategory(contextMenu.targetId); else handleDeletePage(contextMenu.targetId); setContextMenu(null); }} style={{...ctxBtnStyle(theme), color:'#ef4444'}} onMouseEnter={hoverCtxRed} onMouseLeave={leaveCtx}><Trash2 size={12}/> Sil</button>
              {contextMenu.type === 'category' && <button onClick={(e) => { handleNewDoc(e, contextMenu.targetId); setContextMenu(null); }} style={ctxBtnStyle(theme)} onMouseEnter={hoverCtx} onMouseLeave={leaveCtx}><Plus size={12}/> Yeni Belge</button>}
          </div>
      )}
      <div style={{padding: '15px', display:'flex', borderTop: `1px solid ${theme.colors.border}`, flexDirection:'column', gap:'5px', alignItems: collapsed ? 'center' : 'stretch', flexShrink: 0}}>
        <NavLink to="/select-world" style={navLinkStyle(theme, collapsed)}> <Home size={18} style={{opacity: 0.7}} /> {!collapsed && <span style={{ marginLeft: '10px', opacity: 0.8 }}>Tüm Dünyalar</span>} </NavLink>
        <NavLink to="/app/settings" style={navLinkStyle(theme, collapsed)}> <Settings size={18} style={{opacity: 0.7}} /> {!collapsed && <span style={{ marginLeft: '10px', opacity: 0.8 }}>Ayarlar</span>} </NavLink>
      </div>
      {!collapsed && ( <div onMouseDown={startResizing} style={{ position: 'absolute', top: 0, right: 0, width: '4px', height: '100%', cursor: 'col-resize', background: 'transparent', zIndex: 20 }} /> )}
      {currentWorld && ( <SidebarEditModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} onSave={(d) => updateWorld(currentWorld.id, d)} initialData={currentWorld} /> )}
      <InputModal isOpen={inputModal.isOpen} title={inputModal.title} defaultValue={inputModal.defaultValue} onConfirm={inputModal.onConfirm} onClose={() => setInputModal({ ...inputModal, isOpen: false })} />
      <IconPickerModal isOpen={iconModal.isOpen} onClose={() => setIconModal({ ...iconModal, isOpen: false })} onSelect={(iconName) => { if (iconModal.type === 'category') { updateCategory(iconModal.targetId, undefined, iconName); } else { const newPages = system.sheetPages.map(p => p.id === iconModal.targetId ? { ...p, icon: iconName } : p); system.sheetPages = newPages; saveSystem(); } }} />
    </aside>
  );
}

const SidebarItem = ({ to, icon, label, theme, collapsed, isActive: forceActive }: any) => ( <NavLink to={to} style={({ isActive }) => ({ display: 'flex', alignItems: 'center', padding: '0 12px', textDecoration: 'none', fontSize: '14px', borderRadius: '8px', transition: 'all 0.2s ease', justifyContent: collapsed ? 'center' : 'flex-start', background: (forceActive || isActive) ? theme.colors.accent : 'transparent', color: (forceActive || isActive) ? theme.colors.accentText : theme.colors.text, opacity: (forceActive || isActive) ? 1 : 0.7, fontWeight: (forceActive || isActive) ? '600' : 'normal', width: collapsed ? '40px' : 'auto', height: '40px', marginBottom: '2px', flexShrink: 0 })}> {icon} {!collapsed && <span style={{ marginLeft: '10px', whiteSpace:'nowrap' }}>{label}</span>} </NavLink> );
const navLinkStyle = (theme: any, collapsed: boolean) => ({ display: 'flex', alignItems: 'center', padding: '0 12px', textDecoration: 'none', fontSize: '14px', borderRadius: '8px', transition: 'all 0.2s ease', justifyContent: collapsed ? 'center' : 'flex-start', color: theme.colors.text, opacity: 0.7, width: collapsed ? '40px' : 'auto', height: '40px', marginBottom: '2px', flexShrink: 0 });
const ctxBtnStyle = (theme: any) => ({ textAlign: 'left' as const, padding: '6px 10px', background: 'transparent', border: 'none', color: theme.colors.text, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '4px', width: '100%' });
const hoverCtx = (e: any) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
const hoverCtxRed = (e: any) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
const leaveCtx = (e: any) => e.currentTarget.style.background = 'transparent';