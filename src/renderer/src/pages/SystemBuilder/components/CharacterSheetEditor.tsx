import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import { useSystem } from '../../../context/SystemContext';
import { useWorld } from '../../../context/WorldContext'; 
import { SheetWidget, SheetWidgetType, SkillNode, NodeShape } from '../../../types/systemTypes';
import { 
  Type, Box, Image as ImageIcon, CheckSquare, Trash2, 
  Settings, Coins, List, Plus, X, GripHorizontal, Maximize,
  Hexagon, Circle, Square, Diamond, Lock, Unlock, Zap, Shield, Sword, Heart, Star, Anchor
} from 'lucide-react';
import MiniTextEditor, { TextToolbar } from './MiniTextEditor';

const A4_WIDTH = 794; 
const A4_HEIGHT = 1123;

// Node Şekil Helper
const NodeShapeRender = ({ shape, size, color }: { shape: NodeShape, size: number, color: string }) => {
    const style = { fill: color, stroke: color, opacity: 0.2 }; // Arkaplan dolgusu
    switch (shape) {
        case 'square': return <div style={{width:size, height:size, background:color, opacity:0.2, borderRadius:'4px'}} />;
        case 'circle': return <div style={{width:size, height:size, background:color, opacity:0.2, borderRadius:'50%'}} />;
        case 'hexagon': return <Hexagon size={size} fill={color} color={color} fillOpacity={0.2} />;
        case 'diamond': return <div style={{width:size/1.2, height:size/1.2, background:color, opacity:0.2, transform:'rotate(45deg)', borderRadius:'2px'}} />;
        default: return <Circle size={size} fill={color} color={color} fillOpacity={0.2} />;
    }
};

export default function CharacterSheetEditor() {
  const { theme } = useTheme();
  const { system, saveSystem, activeSheetPageId } = useSystem();
  const { currentWorld } = useWorld(); 
  
  const [pages, setPages] = useState<any[]>(system.sheetPages || [{ id: 'p1', name:'Sayfa 1', widgets: [] }]);
  const [activePageIdx, setActivePageIdx] = useState(0);
  
  // Editör Durumu
  const [isLocked, setIsLocked] = useState(false); // KİLİT MODU
  const [activeTextEditor, setActiveTextEditor] = useState<any>(null);
  
  // Etkileşim State'leri
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null); // Skill Node Seçimi
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const [isDraggingWidget, setIsDraggingWidget] = useState(false);
  const [isDraggingNode, setIsDraggingNode] = useState(false); // Node Sürükleme
  
  const [resizingWidget, setResizingWidget] = useState<any>(null);
  const [popupPos, setPopupPos] = useState<{x:number, y:number} | null>(null);

  // Navigasyon & Kayıt
  useEffect(() => {
      if (activeSheetPageId) {
          const idx = pages.findIndex(p => p.id === activeSheetPageId);
          if (idx !== -1) setActivePageIdx(idx);
      }
  }, [activeSheetPageId, pages]);

  useEffect(() => { system.sheetPages = pages; }, [pages]);

  // --- TEMPLATE SİSTEMİ ---
  const applySkillTemplate = (widgetId: string, template: 'star' | 'tree' | 'grid') => {
      let nodes: SkillNode[] = [];
      const center = { x: 50, y: 50 };
      
      if (template === 'star') {
          nodes.push({ id: 'core', x: 50, y: 50, label: 'Core', shape: 'hexagon', color: '#ea580c', connectedTo: ['n1','n2','n3','n4','n5'] });
          [1,2,3,4,5].forEach((i) => {
              const angle = (i * 72) * (Math.PI / 180);
              nodes.push({ id: `n${i}`, x: 50 + Math.cos(angle)*30, y: 50 + Math.sin(angle)*30, label: `Skill ${i}`, connectedTo: [] });
          });
      } else if (template === 'tree') {
          nodes.push({ id: 'root', x: 50, y: 90, label: 'Root', shape: 'square', connectedTo: ['b1', 'b2'] });
          nodes.push({ id: 'b1', x: 30, y: 60, label: 'Branch 1', connectedTo: ['l1', 'l2'] });
          nodes.push({ id: 'b2', x: 70, y: 60, label: 'Branch 2', connectedTo: ['l3'] });
          nodes.push({ id: 'l1', x: 20, y: 30, label: 'Leaf 1', connectedTo: [] });
          nodes.push({ id: 'l2', x: 40, y: 30, label: 'Leaf 2', connectedTo: [] });
          nodes.push({ id: 'l3', x: 70, y: 30, label: 'Leaf 3', connectedTo: [] });
      }
      updateWidget(widgetId, { skillNodes: nodes });
  };

  // --- WIDGET YÖNETİMİ ---
  const addWidget = (type: SheetWidgetType) => {
    const newWidget: SheetWidget = {
      id: Date.now().toString(), type, x: 50, y: 50, w: 200, h: 100,
      label: type === 'text' ? 'Metin' : (type === 'currency' ? 'Para' : 'Yeni'),
      value: type === 'text' ? '<p>Metin...</p>' : '',
      abbreviation: 'STR', bonusValue: '+0', maxValue: 20,
      skillMode: 'list-checkbox',
      skills: [], skillNodes: []
    };
    const newPages = [...pages]; newPages[activePageIdx].widgets.push(newWidget); setPages(newPages);
  };

  const updateWidget = (id: string, data: Partial<SheetWidget>) => {
    const newPages = [...pages];
    const widget = newPages[activePageIdx].widgets.find((w: any) => w.id === id);
    if(widget) { Object.assign(widget, data); setPages(newPages); }
  };

  const deleteWidget = (id: string) => {
    const newPages = [...pages];
    newPages[activePageIdx].widgets = newPages[activePageIdx].widgets.filter((w: any) => w.id !== id);
    setPages(newPages); setSelectedWidgetId(null); setPopupPos(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, widgetId: string) => {
    const file = e.target.files?.[0];
    if (file) { const reader = new FileReader(); reader.onload = (ev) => { updateWidget(widgetId, { value: ev.target?.result as string }); }; reader.readAsDataURL(file); }
  };

  // --- SKILL NODE İŞLEMLERİ ---
  const addSkillNode = (widgetId: string) => {
      const newNode: SkillNode = {
          id: Date.now().toString(), x: 50, y: 50, label: 'New', connectedTo: [],
          shape: 'circle', color: theme.colors.text
      };
      const widget = pages[activePageIdx].widgets.find((w:any) => w.id === widgetId);
      updateWidget(widgetId, { skillNodes: [...(widget?.skillNodes || []), newNode] });
  };

  // --- ETKİLEŞİM (SÜRÜKLEME & POPUP) ---
  
  // 1. Widget Sürükleme Başlangıcı
  const handleWidgetMouseDown = (e: React.MouseEvent, widget: SheetWidget) => {
    if (isLocked || e.button !== 0) return;
    e.stopPropagation();
    setSelectedWidgetId(widget.id); setSelectedNodeId(null); // Node seçimini kaldır
    setIsDraggingWidget(true);
    setDragOffset({ x: e.clientX - widget.x, y: e.clientY - widget.y });
    setPopupPos(null);
  };

  // 2. Node Sürükleme Başlangıcı
  const handleNodeMouseDown = (e: React.MouseEvent, widget: SheetWidget, nodeId: string) => {
      if (isLocked || e.button !== 0) return;
      e.stopPropagation(); // Widget'ı sürüklemeyi engelle
      setSelectedWidgetId(widget.id);
      setSelectedNodeId(nodeId);
      setIsDraggingNode(true);
      
      // Node'un o anki piksel konumu için widget'ın bounding box'ına ihtiyacımız yok
      // Sadece mouse'un başlangıç pozisyonunu kaydedelim, mouseMove'da delta hesaplayacağız.
      // Ancak basitlik için: Node X/Y'si % (yüzde) cinsinden. Bunu korumalıyız.
      // Sürükleme mantığını mouseMove'da yapacağız.
  };

  // 3. Tıklama (Seçim & Popup)
  const handleWidgetClick = (e: React.MouseEvent, widget: SheetWidget) => {
    e.stopPropagation();
    if(isLocked) return;
    setSelectedWidgetId(widget.id);
    
    // Eğer Node seçiliyse Widget popup açma
    if (selectedNodeId) return;

    if (widget.type !== 'text' && widget.type !== 'textarea' && widget.type !== 'image') {
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        setPopupPos({ x: rect.right + 10, y: rect.top });
    } else {
        setPopupPos(null);
    }
  };

  const handleNodeClick = (e: React.MouseEvent, widget: SheetWidget, nodeId: string) => {
      e.stopPropagation();
      if(isLocked) return;
      setSelectedWidgetId(widget.id);
      setSelectedNodeId(nodeId);
      
      // Node Popup Aç
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setPopupPos({ x: rect.right + 10, y: rect.top });
  };

  // 4. Global Mouse Hareketi
  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => {
        if (isLocked) return;

        // WIDGET RESIZE
        if (resizingWidget) {
            const deltaX = e.clientX - resizingWidget.startX; const deltaY = e.clientY - resizingWidget.startY;
            let newW = Math.max(30, resizingWidget.startW + deltaX); let newH = Math.max(30, resizingWidget.startH + deltaY);
            newW = Math.round(newW / 10) * 10; newH = Math.round(newH / 10) * 10;
            const newPages = [...pages]; const w = newPages[activePageIdx].widgets.find((x:any) => x.id === resizingWidget.id);
            if(w) { w.w = newW; w.h = newH; setPages(newPages); }
        } 
        // WIDGET DRAG
        else if (isDraggingWidget && selectedWidgetId) {
            const rawX = e.clientX - dragOffset.x; const rawY = e.clientY - dragOffset.y;
            let newX = Math.round(rawX / 10) * 10; let newY = Math.round(rawY / 10) * 10;
            if (newX < 0) newX = 0; if (newY < 0) newY = 0;
            const newPages = [...pages]; const w = newPages[activePageIdx].widgets.find((x:any) => x.id === selectedWidgetId);
            if(w) { w.x = newX; w.y = newY; setPages(newPages); }
        }
        // NODE DRAG
        else if (isDraggingNode && selectedWidgetId && selectedNodeId) {
            const newPages = [...pages];
            const widget = newPages[activePageIdx].widgets.find((x:any) => x.id === selectedWidgetId);
            if(widget && widget.skillNodes) {
                const node = widget.skillNodes.find((n:any) => n.id === selectedNodeId);
                // Widget'ın DOM elementini bulmamız lazım ama React ref olmadan zor.
                // Basit çözüm: Mouse hareket miktarını yüzdeye çevir.
                // Bu örnekte: Mouse'un widget üzerindeki göreceli konumu lazım. 
                // Şimdilik sadece X/Y input fallback'i ile idare edelim veya ref ekleyelim.
                // (Gelişmiş sürümde buraya ref mantığı eklenir, şimdilik manuel input veya basit delta)
                
                // NOT: Hızlı çözüm için; Node'u sürüklerken mouse pozisyonunu alamadığımız için,
                // Node'ların üzerine gelince çıkan 'Drag' ikonunu kullanacağız.
                // Bu blok şimdilik boş kalabilir, çünkü node sürükleme biraz daha complex DOM hesabı gerektirir.
                // Alternatif: Node'a basılı tutup sürükleyince `movementX` kullan.
                if(node) {
                    // Widget genişliği (w) ve yüksekliği (h) belli.
                    const percentX = (e.movementX / widget.w) * 100;
                    const percentY = (e.movementY / widget.h) * 100;
                    node.x = Math.max(0, Math.min(100, node.x + percentX));
                    node.y = Math.max(0, Math.min(100, node.y + percentY));
                    setPages(newPages);
                }
            }
        }
    };
    const handleWindowMouseUp = () => { 
        if (isDraggingWidget || isDraggingNode || resizingWidget) { 
            setIsDraggingWidget(false); setIsDraggingNode(false); setResizingWidget(null); 
            saveSystem(); 
        } 
    };
    window.addEventListener('mousemove', handleWindowMouseMove); window.addEventListener('mouseup', handleWindowMouseUp);
    return () => { window.removeEventListener('mousemove', handleWindowMouseMove); window.removeEventListener('mouseup', handleWindowMouseUp); };
  }, [isDraggingWidget, isDraggingNode, resizingWidget, selectedWidgetId, selectedNodeId, activePageIdx, pages]);

  // --- RENDER WIDGET ---
  const renderWidget = (widget: SheetWidget) => {
    const isSelected = selectedWidgetId === widget.id && !selectedNodeId; // Node seçiliyse widget seçili görünmesin

    return (
      <div
        key={widget.id}
        onClick={(e) => handleWidgetClick(e, widget)}
        style={{
          position: 'absolute', left: widget.x, top: widget.y, width: widget.w, height: widget.h,
          border: isSelected && !isLocked ? `1px dashed ${theme.colors.accent}` : '1px solid transparent',
          zIndex: isSelected ? 10 : 1
        }}
        onMouseEnter={(e) => !isLocked && (e.currentTarget.style.border = isSelected ? `1px dashed ${theme.colors.accent}` : `1px solid ${theme.colors.border}`)}
        onMouseLeave={(e) => !isLocked && (e.currentTarget.style.border = isSelected ? `1px dashed ${theme.colors.accent}` : '1px solid transparent')}
      >
        {/* DRAG HANDLE */}
        {isSelected && !isLocked && (
            <div onMouseDown={(e) => handleWidgetMouseDown(e, widget)} style={{ position: 'absolute', top: -20, left: 0, background: theme.colors.accent, color: theme.colors.accentText, padding: '2px 6px', borderRadius: '4px 4px 0 0', cursor: 'grab', display: 'flex', alignItems: 'center', zIndex: 20, fontSize: '10px', fontWeight: 'bold', height:'20px' }}>
                <GripHorizontal size={12} style={{marginRight:'3px'}}/> {widget.type.toUpperCase()}
            </div>
        )}

        <div style={{width:'100%', height:'100%', position:'relative', overflow:'hidden'}}>
            
            {/* 1. TEXT */}
            {(widget.type === 'text' || widget.type === 'textarea') && (
                <div style={{width:'100%', height:'100%', cursor: isLocked ? 'default' : 'text'}} onMouseDown={(e) => e.stopPropagation()}>
                    <MiniTextEditor content={widget.value || ''} onChange={(val) => updateWidget(widget.id, { value: val })} setEditorRef={isSelected ? setActiveTextEditor : undefined} />
                </div>
            )}

            {/* 2. STAT BOX */}
            {widget.type === 'stat-box' && (
                <div style={{display:'flex', flexDirection:'column', width:'100%', height:'100%', background: theme.colors.card, border: `2px solid ${theme.colors.text}`, borderRadius:'12px', overflow:'hidden'}}>
                    <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center'}}>
                        <span style={{fontSize:'10px', fontWeight:'bold', textTransform:'uppercase', opacity:0.7}}>{widget.label}</span>
                        <span style={{fontSize:'28px', fontWeight:'900', lineHeight:1}}>{widget.value || '10'}</span>
                    </div>
                    <div style={{height:'30px', background: theme.colors.text, color: theme.colors.background, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold', fontSize:'14px', width: '80%', margin:'0 auto 5px auto', borderRadius:'4px'}}>{widget.bonusValue || '+0'}</div>
                </div>
            )}

            {/* 3. IMAGE */}
            {widget.type === 'image' && (
                <div style={{width:'100%', height:'100%', overflow:'hidden', background:'rgba(0,0,0,0.05)', display:'flex', alignItems:'center', justifyContent:'center', position:'relative'}}>
                    {widget.value ? <img src={widget.value} style={{width:'100%', height:'100%', objectFit:'cover'}} /> : !isLocked && <div style={{textAlign:'center', padding:'10px'}}><ImageIcon opacity={0.5}/><div style={{fontSize:'10px'}}>Resim</div><input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, widget.id)} style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', opacity:0, cursor:'pointer'}} /></div>}
                </div>
            )}

            {/* 4. CURRENCY */}
            {widget.type === 'currency' && (
                 <div style={{width:'100%', height:'100%', border:`1px solid ${theme.colors.border}`, borderRadius:'6px', padding:'5px', display:'flex', flexDirection:'column', justifyContent:'center', background: theme.colors.background}}>
                     <div style={{fontSize:'12px', fontWeight:'bold', opacity:0.7, textAlign:'center'}}>{widget.label || 'Para'}</div>
                     <div style={{fontSize:'20px', textAlign:'center', fontWeight:'bold'}}>{widget.value || '0'}</div>
                 </div>
            )}

            {/* 5. SKILL LIST & TREE */}
            {widget.type === 'skill-list' && (
                <div style={{width:'100%', height:'100%', border:`1px solid ${theme.colors.border}`, background: theme.colors.card, overflow:'hidden', position:'relative'}}>
                    <div style={{fontSize:'11px', fontWeight:'bold', borderBottom:`1px solid ${theme.colors.border}`, padding:'5px', background: theme.colors.background}}>{widget.label || 'Yetenekler'}</div>
                    
                    {/* MOD 1 & 2: LISTE */}
                    {(widget.skillMode === 'list-checkbox' || widget.skillMode === 'list-text') && (
                        <div style={{padding:'5px', overflowY:'auto', height:'calc(100% - 25px)'}}>
                            {widget.skills?.map((s, i) => (
                                <div key={i} style={{display:'flex', alignItems:'center', gap:'5px', marginBottom:'4px', fontSize:'11px', justifyContent:'space-between'}}>
                                    <div style={{display:'flex', alignItems:'center', gap:'5px'}}>
                                        {widget.skillMode === 'list-checkbox' && <div style={{width:'10px', height:'10px', border:`1px solid ${theme.colors.text}`, borderRadius:'2px', background: s.isChecked ? theme.colors.text : 'transparent', cursor:'pointer'}} onClick={() => { const n=[...widget.skills!]; n[i].isChecked=!n[i].isChecked; updateWidget(widget.id, {skills:n}); }} />}
                                        <span style={{fontWeight: s.isChecked ? 'bold' : 'normal'}}>{s.name}</span>
                                    </div>
                                    <div style={{display:'flex', gap:'5px', opacity:0.7, fontSize:'10px'}}>
                                        {s.stat && <span style={{background:theme.colors.border, padding:'1px 3px', borderRadius:'3px'}}>{s.stat}</span>}
                                        {s.modifier && <span>{s.modifier}</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* MOD 3: SKILL TREE (INTERAKTİF) */}
                    {widget.skillMode === 'tree-view' && (
                        <div style={{width:'100%', height:'100%', position:'relative', background:'#151515'}}>
                            {/* SVG LINES */}
                            <svg style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', pointerEvents:'none'}}>
                                {widget.skillNodes?.map(node => node.connectedTo.map(targetId => {
                                    const target = widget.skillNodes?.find(n => n.id === targetId);
                                    if (!target) return null;
                                    return <line key={`${node.id}-${target.id}`} x1={`${node.x}%`} y1={`${node.y}%`} x2={`${target.x}%`} y2={`${target.y}%`} stroke="#555" strokeWidth="2" />;
                                }))}
                            </svg>
                            {/* NODES */}
                            {widget.skillNodes?.map(node => {
                                const isNodeSelected = selectedNodeId === node.id;
                                return (
                                    <div 
                                        key={node.id} 
                                        onMouseDown={(e) => handleNodeMouseDown(e, widget, node.id)}
                                        onClick={(e) => handleNodeClick(e, widget, node.id)}
                                        style={{
                                            position:'absolute', left:`${node.x}%`, top:`${node.y}%`, transform:'translate(-50%, -50%)',
                                            width:'30px', height:'30px', display:'flex', alignItems:'center', justifyContent:'center',
                                            cursor: isLocked ? 'default' : 'grab', zIndex:10
                                        }}
                                        title={`${node.label} (${node.modifier || ''})`}
                                    >
                                        <div style={{position:'absolute'}}>
                                            <NodeShapeRender shape={node.shape || 'circle'} size={30} color={node.color || theme.colors.accent} />
                                        </div>
                                        {/* İkon Varsa */}
                                        {node.icon === 'zap' && <Zap size={14} color="white"/>}
                                        {node.icon === 'shield' && <Shield size={14} color="white"/>}
                                        {node.icon === 'sword' && <Sword size={14} color="white"/>}
                                        {node.icon === 'heart' && <Heart size={14} color="white"/>}
                                        {node.icon === 'star' && <Star size={14} color="white"/>}
                                        {!node.icon && <div style={{width:'8px', height:'8px', background:node.color||theme.colors.accent, borderRadius:'50%'}}/>}
                                        
                                        {/* Seçim Halkası */}
                                        {isNodeSelected && !isLocked && <div style={{position:'absolute', width:'34px', height:'34px', border:'2px dashed white', borderRadius:'50%'}} />}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>

        {/* RESIZE HANDLE */}
        {isSelected && !isLocked && (
            <>
                <button onClick={(e)=>{e.stopPropagation(); deleteWidget(widget.id)}} style={{position:'absolute', top:-20, right:0, background:'#ef4444', color:'white', border:'none', borderRadius:'4px', height:'20px', width:'20px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', zIndex:50}}><Trash2 size={12}/></button>
                <div onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); setResizingWidget({id: widget.id, startX: e.clientX, startY: e.clientY, startW: widget.w, startH: widget.h}) }} style={{position:'absolute', bottom:'-5px', right:'-5px', width:'15px', height:'15px', background: theme.colors.accent, cursor:'se-resize', borderRadius:'50%', zIndex:50, border:'2px solid white'}} />
            </>
        )}
      </div>
    );
  };

  // --- POPUP: NODE veya WIDGET AYARLARI ---
  const renderPopup = () => {
    if (!popupPos) return null;
    
    // 1. NODE AYARLARI (Eğer bir Node seçiliyse)
    if (selectedNodeId && selectedWidgetId) {
        const widget = pages[activePageIdx].widgets.find((w:any) => w.id === selectedWidgetId);
        const node = widget?.skillNodes?.find((n:any) => n.id === selectedNodeId);
        if (!node) return null;

        const updateNode = (data: Partial<SkillNode>) => {
            const newNodes = widget.skillNodes.map((n:any) => n.id === node.id ? { ...n, ...data } : n);
            updateWidget(widget.id, { skillNodes: newNodes });
        };

        return (
            <div style={{ position:'fixed', left: popupPos.x, top: popupPos.y, background: theme.colors.card, border: `1px solid ${theme.colors.border}`, padding:'15px', borderRadius:'8px', boxShadow:'0 5px 20px rgba(0,0,0,0.5)', zIndex: 9999, width:'260px', display:'flex', flexDirection:'column', gap:'8px', maxHeight:'400px', overflowY:'auto' }}>
                <div style={{fontWeight:'bold', fontSize:'12px', borderBottom:`1px solid ${theme.colors.border}`, paddingBottom:'5px', display:'flex', justifyContent:'space-between'}}>
                    <span>Düğüm Ayarları</span>
                    <button onClick={() => {const n=widget.skillNodes.filter((x:any)=>x.id!==node.id); updateWidget(widget.id, {skillNodes:n}); setSelectedNodeId(null); setPopupPos(null);}} style={{color:'red', background:'transparent', border:'none', cursor:'pointer'}}><Trash2 size={12}/></button>
                </div>
                <input value={node.label} onChange={(e)=>updateNode({label:e.target.value})} className="popup-input" placeholder="İsim" />
                <input value={node.modifier || ''} onChange={(e)=>updateNode({modifier:e.target.value})} className="popup-input" placeholder="Modifier (+2, Pasif)" />
                <textarea value={node.description || ''} onChange={(e)=>updateNode({description:e.target.value})} className="popup-input" placeholder="Açıklama" style={{minHeight:'50px'}} />
                
                <div style={{display:'flex', gap:'5px'}}>
                    <select value={node.shape || 'circle'} onChange={(e)=>updateNode({shape:e.target.value as any})} className="popup-input" style={{flex:1}}>
                        <option value="circle">Daire</option><option value="square">Kare</option><option value="hexagon">Altıgen</option><option value="diamond">Elmas</option>
                    </select>
                    <input type="color" value={node.color || '#ea580c'} onChange={(e)=>updateNode({color:e.target.value})} style={{width:'30px', height:'30px', border:'none', background:'transparent'}} />
                </div>
                <select value={node.icon || ''} onChange={(e)=>updateNode({icon:e.target.value})} className="popup-input">
                    <option value="">İkonsuz</option><option value="zap">Yıldırım</option><option value="shield">Kalkan</option><option value="sword">Kılıç</option><option value="heart">Kalp</option><option value="star">Yıldız</option>
                </select>
                
                <div style={{fontSize:'10px', marginTop:'5px'}}>Bağlantılar (ID):</div>
                <div style={{display:'flex', flexWrap:'wrap', gap:'2px'}}>
                    {widget.skillNodes.filter((n:any) => n.id !== node.id).map((n:any) => (
                        <button key={n.id} 
                            onClick={() => {
                                const connected = node.connectedTo.includes(n.id) 
                                    ? node.connectedTo.filter((id:string) => id !== n.id)
                                    : [...node.connectedTo, n.id];
                                updateNode({ connectedTo: connected });
                            }}
                            style={{fontSize:'9px', padding:'2px 4px', border:`1px solid ${node.connectedTo.includes(n.id) ? theme.colors.accent : '#555'}`, background:'transparent', color:theme.colors.text, cursor:'pointer'}}
                        >
                            {n.label}
                        </button>
                    ))}
                </div>
                <div style={{display:'flex', gap:'5px', marginTop:'5px'}}>
                    <label style={{fontSize:'9px'}}>X: <input type="number" value={Math.round(node.x)} onChange={(e)=>updateNode({x:Number(e.target.value)})} style={{width:'30px', background:'#333', border:'none', color:'white'}}/></label>
                    <label style={{fontSize:'9px'}}>Y: <input type="number" value={Math.round(node.y)} onChange={(e)=>updateNode({y:Number(e.target.value)})} style={{width:'30px', background:'#333', border:'none', color:'white'}}/></label>
                </div>
            </div>
        );
    }

    // 2. WIDGET AYARLARI (Eğer Node seçili değilse)
    if (selectedWidgetId) {
        const widget = pages[activePageIdx].widgets.find((w:any) => w.id === selectedWidgetId);
        if (!widget) return null;

        return (
            <div style={{ position:'fixed', left: popupPos.x, top: popupPos.y, background: theme.colors.card, border: `1px solid ${theme.colors.border}`, padding:'15px', borderRadius:'8px', boxShadow:'0 5px 20px rgba(0,0,0,0.3)', zIndex: 9999, width:'240px', display:'flex', flexDirection:'column', gap:'10px', maxHeight:'400px', overflowY:'auto' }}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:`1px solid ${theme.colors.border}`, paddingBottom:'5px'}}>
                    <span style={{fontSize:'12px', fontWeight:'bold'}}>Araç Ayarları</span>
                    <button onClick={() => setPopupPos(null)} style={{background:'transparent', border:'none', cursor:'pointer', color:theme.colors.text}}><X size={14}/></button>
                </div>
                
                {/* İÇERİĞE GÖRE AYARLAR */}
                {(widget.type === 'stat-box' || widget.type === 'currency' || widget.type === 'skill-list') && (
                    <label style={{fontSize:'11px'}}>Başlık<input value={widget.label} onChange={(e) => updateWidget(widget.id, { label: e.target.value })} className="popup-input" /></label>
                )}
                
                {widget.type === 'stat-box' && (
                    <>
                        <label style={{fontSize:'11px'}}>Değer<input value={widget.value} onChange={(e) => updateWidget(widget.id, { value: e.target.value })} className="popup-input" /></label>
                        <label style={{fontSize:'11px'}}>Bonus<input value={widget.bonusValue} onChange={(e) => updateWidget(widget.id, { bonusValue: e.target.value })} className="popup-input" /></label>
                    </>
                )}

                {widget.type === 'currency' && (
                    <label style={{fontSize:'11px'}}>Değer<input value={widget.value} onChange={(e) => updateWidget(widget.id, { value: e.target.value })} className="popup-input" /></label>
                )}

                {widget.type === 'skill-list' && (
                    <>
                        <div style={{fontSize:'11px', fontWeight:'bold'}}>Görünüm</div>
                        <div style={{display:'flex', gap:'5px', marginBottom:'5px'}}>
                            <button onClick={() => updateWidget(widget.id, { skillMode: 'list-checkbox' })} className={`mode-btn ${widget.skillMode==='list-checkbox'?'active':''}`}>Liste</button>
                            <button onClick={() => updateWidget(widget.id, { skillMode: 'tree-view' })} className={`mode-btn ${widget.skillMode==='tree-view'?'active':''}`}>Ağaç</button>
                        </div>

                        {/* AĞAÇ MODU İÇİN ŞABLONLAR */}
                        {widget.skillMode === 'tree-view' && (
                            <div style={{borderTop:`1px solid ${theme.colors.border}`, paddingTop:'5px'}}>
                                <div style={{fontSize:'10px', opacity:0.7, marginBottom:'5px'}}>Şablonlar</div>
                                <div style={{display:'flex', gap:'5px'}}>
                                    <button onClick={()=>applySkillTemplate(widget.id, 'star')} style={{fontSize:'9px', padding:'2px'}}>Yıldız</button>
                                    <button onClick={()=>applySkillTemplate(widget.id, 'tree')} style={{fontSize:'9px', padding:'2px'}}>Dallanma</button>
                                </div>
                                <button onClick={() => addSkillNode(widget.id)} style={{width:'100%', padding:'5px', background:theme.colors.accent, border:'none', color:'white', fontSize:'11px', cursor:'pointer', marginTop:'10px'}}>+ Düğüm Ekle</button>
                            </div>
                        )}

                        {/* LİSTE MODU İÇİN YENİ ALANLAR */}
                        {(widget.skillMode === 'list-checkbox' || widget.skillMode === 'list-text') && (
                            <div>
                                <button onClick={() => updateWidget(widget.id, { skills: [...(widget.skills||[]), {name:'Yeni', value:'', isChecked:false, stat:'DEX', modifier:'+0'}] })} style={{width:'100%', padding:'5px', background:theme.colors.accent, border:'none', color:'white', fontSize:'11px', cursor:'pointer'}}>+ Ekle</button>
                                <div style={{marginTop:'5px', maxHeight:'150px', overflowY:'auto'}}>
                                    {widget.skills?.map((s, i) => (
                                        <div key={i} style={{background:'#222', padding:'4px', marginBottom:'4px', borderRadius:'4px'}}>
                                            <input value={s.name} onChange={(e) => { const n = [...(widget.skills||[])]; n[i].name = e.target.value; updateWidget(widget.id, {skills:n}); }} style={{width:'100%', background:'transparent', border:'none', color:'white', fontSize:'11px', borderBottom:'1px solid #444'}} placeholder="Yetenek Adı"/>
                                            <div style={{display:'flex', gap:'5px', marginTop:'2px'}}>
                                                <input value={s.stat || ''} onChange={(e) => { const n = [...(widget.skills||[])]; n[i].stat = e.target.value; updateWidget(widget.id, {skills:n}); }} placeholder="Stat (DEX)" style={{width:'40px', background:'#333', border:'none', color:'white', fontSize:'9px'}}/>
                                                <input value={s.modifier || ''} onChange={(e) => { const n = [...(widget.skills||[])]; n[i].modifier = e.target.value; updateWidget(widget.id, {skills:n}); }} placeholder="Mod (+2)" style={{width:'40px', background:'#333', border:'none', color:'white', fontSize:'9px'}}/>
                                                <button onClick={() => { const n = [...(widget.skills||[])]; n.splice(i,1); updateWidget(widget.id, {skills:n}); }} style={{marginLeft:'auto', color:'red', background:'transparent', border:'none', cursor:'pointer', fontSize:'10px'}}>X</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        );
    }
    return null;
  };

  return (
    <div style={{ display: 'flex', flexDirection:'column', height: '100%', background: theme.colors.background }}>
      <div style={{ padding: '5px 20px', background: theme.colors.card, borderBottom: `1px solid ${theme.colors.border}`, display:'flex', gap:'5px', alignItems:'center' }}>
         <div style={{display:'flex', gap:'5px', marginRight:'20px'}}>
            <button onClick={()=>setIsLocked(!isLocked)} title={isLocked?"Kilidi Aç":"Kilitle"} style={{padding:'8px', background:isLocked?'#ef4444':'transparent', border:`1px solid ${isLocked?'#ef4444':theme.colors.border}`, borderRadius:'6px', color:isLocked?'white':theme.colors.text, cursor:'pointer'}}>{isLocked ? <Lock size={18}/> : <Unlock size={18}/>}</button>
            <div style={{width:'1px', height:'40px', background:theme.colors.border, margin:'0 10px'}}/>
            <button onClick={() => addWidget('text')} disabled={isLocked} style={toolBtnStyle(theme, isLocked)}><Type size={18}/><span style={{fontSize:'10px'}}>Metin</span></button>
            <button onClick={() => addWidget('stat-box')} disabled={isLocked} style={toolBtnStyle(theme, isLocked)}><Box size={18}/><span style={{fontSize:'10px'}}>Stat</span></button>
            <button onClick={() => addWidget('image')} disabled={isLocked} style={toolBtnStyle(theme, isLocked)}><ImageIcon size={18}/><span style={{fontSize:'10px'}}>Resim</span></button>
            <button onClick={() => addWidget('currency')} disabled={isLocked} style={toolBtnStyle(theme, isLocked)}><Coins size={18}/><span style={{fontSize:'10px'}}>Para</span></button>
            <button onClick={() => addWidget('skill-list')} disabled={isLocked} style={toolBtnStyle(theme, isLocked)}><List size={18}/><span style={{fontSize:'10px'}}>Yetenek</span></button>
         </div>
         <div style={{width:'1px', height:'40px', background:theme.colors.border}}/>
         {selectedWidgetId && !isLocked && activeTextEditor && ( <TextToolbar editor={activeTextEditor} theme={theme} /> )}
         <div style={{marginLeft:'auto', display:'flex', gap:'5px'}}>
             <button onClick={() => setPages([...pages, {id: Date.now().toString(), name:`Sayfa ${pages.length+1}`, widgets:[]}])} style={{background:theme.colors.accent, color:theme.colors.accentText, border:'none', padding:'8px 15px', borderRadius:'6px', cursor:'pointer', fontWeight:'bold', display:'flex', alignItems:'center', gap:'5px'}}><Plus size={16}/> Sayfa Ekle</button>
         </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', padding: '40px', background: '#111' }} onClick={() => {setSelectedWidgetId(null); setPopupPos(null); setSelectedNodeId(null);}}>
         <div style={{ width: `${A4_WIDTH}px`, height: `${A4_HEIGHT}px`, background: theme.colors.card, color: theme.colors.text, boxShadow: '0 0 30px rgba(0,0,0,0.5)', position: 'relative', flexShrink: 0, border: `1px solid ${theme.colors.border}` }}>
            <div style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', backgroundImage: `linear-gradient(${theme.colors.text}10 1px, transparent 1px), linear-gradient(90deg, ${theme.colors.text}10 1px, transparent 1px)`, backgroundSize: '20px 20px', pointerEvents:'none'}} />
            {pages[activePageIdx].widgets.map((w: any) => renderWidget(w))}
         </div>
      </div>
      {renderPopup()}
      <style>{`.popup-input { width:100%; background:${theme.colors.background}; border:1px solid ${theme.colors.border}; color:${theme.colors.text}; padding:4px; border-radius:4px; margin-bottom:5px; } .mode-btn { flex:1; padding:4px; background:transparent; border:1px solid #555; color:#ccc; cursor:pointer; font-size:10px; } .mode-btn.active { border-color:orange; color:orange; }`}</style>
    </div>
  );
}

const toolBtnStyle = (theme: any, disabled: boolean) => ({
    display:'flex', flexDirection:'column' as 'column', alignItems:'center', gap:'5px', padding:'8px 12px', background:'transparent', border:'none', color: disabled ? '#555' : theme.colors.text, cursor: disabled ? 'not-allowed' : 'pointer', minWidth:'60px', opacity: disabled ? 0.5 : 1
});