import React, { useState, useRef } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import { 
  Bold, Italic, Underline, Strikethrough, Code, 
  Heading1, Heading2, Heading3, 
  List, ListOrdered, CheckSquare, Quote, 
  AlignLeft, AlignCenter, AlignRight, 
  Image as ImageIcon, Table as TableIcon,
  Subscript, Superscript, Highlighter, Palette,
  Split, Merge, Trash2, ArrowDown, ArrowRight, ArrowLeft, ArrowUp,
  Columns, Layout, ChevronDown,
  Grid, Square, BoxSelect, Pipette // Pipette eklendi
} from 'lucide-react';
import InputModal from '../../../components/modals/InputModal';

const TEXT_COLORS = [
  { label: 'Gri', color: '#9b9a97' },
  { label: 'Kahverengi', color: '#64473a' },
  { label: 'Turuncu', color: '#d9730d' },
  { label: 'Sarı', color: '#dfab01' },
  { label: 'Yeşil', color: '#0f7b6c' },
  { label: 'Mavi', color: '#0b6e99' },
  { label: 'Mor', color: '#6940a5' },
  { label: 'Pembe', color: '#ad1a72' },
  { label: 'Kırmızı', color: '#e03e3e' },
];

const HIGHLIGHT_COLORS = [
  { label: 'Gri', color: '#ebeced' },
  { label: 'Kahverengi', color: '#e9e5e3' },
  { label: 'Turuncu', color: '#faebdd' },
  { label: 'Sarı', color: '#fbf3db' },
  { label: 'Yeşil', color: '#ddedea' },
  { label: 'Mavi', color: '#ddebf1' },
  { label: 'Mor', color: '#eae4f2' },
  { label: 'Pembe', color: '#f4dfeb' },
  { label: 'Kırmızı', color: '#fbe4e4' },
];

export default function MenuBar({ editor }: { editor: any }) {
  const { theme } = useTheme();
  const [imgModalOpen, setImgModalOpen] = useState(false);
  const [showColorMenu, setShowColorMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!editor) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const src = event.target?.result as string;
        if (src) editor.chain().focus().setImage({ src }).run();
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerFileUpload = () => fileInputRef.current?.click();
  const handleInsertImageLink = (url: string) => { if (url) editor.chain().focus().setImage({ src: url }).run(); };

  // --- LAYOUT ---
  const addLayoutTwo = () => {
    editor.chain().focus().insertTable({ rows: 1, cols: 2, withHeaderRow: false }).run();
    editor.chain().focus().updateAttributes('table', { class: 'layout-grid' }).run();
  };
  const addLayoutThree = () => {
    editor.chain().focus().insertTable({ rows: 1, cols: 3, withHeaderRow: false }).run();
    editor.chain().focus().updateAttributes('table', { class: 'layout-grid' }).run();
  };
  const addDataTable = () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();

  // --- KENARLIKLAR ---
  const toggleOuterBorder = () => {
    const currentClasses = editor.getAttributes('table').class || '';
    const newClasses = currentClasses.includes('hide-outer') ? currentClasses.replace('hide-outer', '').trim() : `${currentClasses} hide-outer`.trim();
    editor.chain().focus().updateAttributes('table', { class: newClasses }).run();
  };
  const toggleInnerBorder = () => {
    const currentClasses = editor.getAttributes('table').class || '';
    const newClasses = currentClasses.includes('hide-inner') ? currentClasses.replace('hide-inner', '').trim() : `${currentClasses} hide-inner`.trim();
    editor.chain().focus().updateAttributes('table', { class: newClasses }).run();
  };

  const Btn = ({ onClick, isActive, icon: Icon, title, disabled = false }: any) => (
    <button onClick={onClick} disabled={disabled} title={title} style={{ background: isActive ? theme.colors.accent : 'transparent', color: isActive ? theme.colors.accentText : (disabled ? theme.colors.border : theme.colors.text), border: 'none', borderRadius: '4px', padding: '6px', cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : (isActive ? 1 : 0.7), transition: 'all 0.2s' }}> <Icon size={16} /> </button>
  );
  const Divider = () => <div style={{width:'1px', height:'24px', background: theme.colors.border, margin:'0 5px'}} />;

  return (
    <>
      <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" style={{display:'none'}} />
      <div style={{ display: 'flex', flexDirection:'column', gap:'5px', padding: '10px', borderBottom: `1px solid ${theme.colors.border}`, background: theme.colors.card, position: 'sticky', top: 0, zIndex: 10 }}>
        
        <div style={{display:'flex', gap:'5px', flexWrap:'wrap', alignItems:'center'}}>
          {/* Font Seçiciler (Aynı) */}
          <select onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()} value={editor.getAttributes('textStyle').fontFamily || ''} style={{padding:'4px', borderRadius:'4px', border:`1px solid ${theme.colors.border}`, background:theme.colors.background, color:theme.colors.text, fontSize:'12px', width:'110px'}}>
             <option value="">Font</option>
             <optgroup label="RP"><option value="'IM Fell English', serif">Parşömen</option><option value="'MedievalSharp', cursive">Medieval</option><option value="'Cinzel', serif">Epik</option><option value="'Vollkorn', serif">Kitap</option></optgroup>
             <optgroup label="Sci-Fi"><option value="'Orbitron', sans-serif">Cyber</option><option value="'Share Tech Mono', monospace">Terminal</option><option value="'Special Elite', cursive">Daktilo</option><option value="'Exo 2', sans-serif">Modern</option></optgroup>
             <option value="'Inter', sans-serif">Varsayılan</option>
          </select>
          <select onChange={(e) => editor.chain().focus().setFontSize(e.target.value).run()} value={editor.getAttributes('textStyle').fontSize || ''} style={{padding:'4px', borderRadius:'4px', border:`1px solid ${theme.colors.border}`, background:theme.colors.background, color:theme.colors.text, fontSize:'12px', width:'60px'}}>
             <option value="">Auto</option><option value="12px">12</option><option value="14px">14</option><option value="16px">16</option><option value="18px">18</option><option value="24px">24</option><option value="30px">30</option><option value="36px">36</option>
          </select>
          <Divider/>
          
          {/* GÜNCELLENMİŞ RENK MENÜSÜ (RGB Eklendi) */}
          <div style={{position:'relative'}}>
             <Btn onClick={() => setShowColorMenu(!showColorMenu)} isActive={showColorMenu} icon={Palette} title="Renkler" />
             {showColorMenu && (
               <div style={{ position:'absolute', top:'100%', left:0, zIndex:20, background: theme.colors.card, border: `1px solid ${theme.colors.border}`, borderRadius:'8px', padding:'10px', boxShadow:'0 10px 30px rgba(0,0,0,0.5)', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'15px', width:'260px' }}>
                  
                  {/* YAZI RENKLERİ */}
                  <div>
                     <div style={{fontSize:'10px', fontWeight:'bold', marginBottom:'5px', opacity:0.6}}>YAZI</div>
                     
                     {/* RGB Input */}
                     <div style={{display:'flex', alignItems:'center', gap:'5px', marginBottom:'8px', padding:'4px', border:`1px solid ${theme.colors.border}`, borderRadius:'4px'}}>
                        <Pipette size={12} opacity={0.7}/>
                        <input type="color" onChange={(e) => editor.chain().focus().setColor(e.target.value).run()} style={{width:'100%', height:'20px', border:'none', background:'transparent', cursor:'pointer'}} title="Özel Renk Seç"/>
                     </div>

                     <button onClick={() => editor.chain().focus().unsetColor().run()} style={{display:'block', width:'100%', textAlign:'left', padding:'4px', background:'transparent', border:'none', cursor:'pointer', color: theme.colors.text, fontSize:'12px', opacity:0.7}}>Varsayılan</button>
                     
                     {TEXT_COLORS.map(c => (<button key={c.label} onClick={() => { editor.chain().focus().setColor(c.color).run(); setShowColorMenu(false); }} style={{display:'flex', width:'100%', padding:'4px', background:'transparent', border:'none', cursor:'pointer', color: theme.colors.text, fontSize:'12px', alignItems:'center', gap:'5px'}}><div style={{width:'12px', height:'12px', borderRadius:'2px', background: c.color, border:'1px solid rgba(255,255,255,0.2)'}}/> {c.label}</button>))}
                  </div>

                  {/* VURGU RENKLERİ */}
                  <div>
                     <div style={{fontSize:'10px', fontWeight:'bold', marginBottom:'5px', opacity:0.6}}>VURGU</div>
                     
                     {/* RGB Input */}
                     <div style={{display:'flex', alignItems:'center', gap:'5px', marginBottom:'8px', padding:'4px', border:`1px solid ${theme.colors.border}`, borderRadius:'4px'}}>
                        <Pipette size={12} opacity={0.7}/>
                        <input type="color" onChange={(e) => editor.chain().focus().toggleHighlight({ color: e.target.value }).run()} style={{width:'100%', height:'20px', border:'none', background:'transparent', cursor:'pointer'}} title="Özel Vurgu Seç"/>
                     </div>

                     <button onClick={() => editor.chain().focus().unsetHighlight().run()} style={{display:'block', width:'100%', textAlign:'left', padding:'4px', background:'transparent', border:'none', cursor:'pointer', color: theme.colors.text, fontSize:'12px', opacity:0.7}}>Yok</button>

                     {HIGHLIGHT_COLORS.map(c => (<button key={c.label} onClick={() => { editor.chain().focus().toggleHighlight({ color: c.color }).run(); setShowColorMenu(false); }} style={{display:'flex', width:'100%', padding:'4px', background:'transparent', border:'none', cursor:'pointer', color: theme.colors.text, fontSize:'12px', alignItems:'center', gap:'5px'}}><div style={{width:'12px', height:'12px', borderRadius:'2px', background: c.color, border:'1px solid rgba(0,0,0,0.2)'}}/> {c.label}</button>))}
                  </div>
               </div>
             )}
          </div>

          <Divider/>
          <Btn onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} icon={Bold} title="Kalın" />
          <Btn onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} icon={Italic} title="İtalik" />
          <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} icon={Underline} title="Altı Çizili" />
          <Btn onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive('strike')} icon={Strikethrough} title="Üstü Çizili" />
          <Btn onClick={() => editor.chain().focus().toggleSubscript().run()} isActive={editor.isActive('subscript')} icon={Subscript} title="Alt Simge" />
          <Btn onClick={() => editor.chain().focus().toggleSuperscript().run()} isActive={editor.isActive('superscript')} icon={Superscript} title="Üst Simge" />
          <Divider/>
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive('heading', { level: 1 })} icon={Heading1} title="H1" />
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive('heading', { level: 2 })} icon={Heading2} title="H2" />
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} isActive={editor.isActive('heading', { level: 3 })} icon={Heading3} title="H3" />
          <Divider/>
          <Btn onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} icon={AlignLeft} title="Sola" />
          <Btn onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} icon={AlignCenter} title="Ortala" />
          <Btn onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} icon={AlignRight} title="Sağa" />
          <div style={{flex:1}}/>
          <div style={{display:'flex', gap:'2px', background: theme.colors.background, borderRadius:'4px', padding:'2px', border:`1px solid ${theme.colors.border}`}}>
              <Btn onClick={addLayoutTwo} isActive={false} icon={Columns} title="2 Sütun (Seamless)" />
              <Btn onClick={addLayoutThree} isActive={false} icon={Layout} title="3 Sütun (Seamless)" />
          </div>
          <Btn onClick={addDataTable} isActive={false} icon={TableIcon} title="Tablo" />
          <Btn onClick={triggerFileUpload} isActive={false} icon={ImageIcon} title="Resim Ekle (PC)" />
        </div>

        {editor.isActive('table') && (
          <div style={{display:'flex', gap:'5px', padding:'5px 10px', marginTop:'5px', background: theme.colors.background, borderRadius:'6px', border: `1px solid ${theme.colors.accent}50`, alignItems:'center', animation: 'fadeIn 0.2s', flexWrap:'wrap'}}>
              <span style={{fontSize:'11px', fontWeight:'bold', color: theme.colors.accent, marginRight:'5px'}}>DÜZEN:</span>
              <Btn onClick={toggleOuterBorder} icon={Square} title="Dış Kenarlıkları Aç/Kapa" />
              <Btn onClick={toggleInnerBorder} icon={Grid} title="İç Kenarlıkları Aç/Kapa" />
              <Divider/>
              <Btn onClick={() => editor.chain().focus().addColumnBefore().run()} icon={ArrowLeft} title="Sola Sütun" />
              <Btn onClick={() => editor.chain().focus().addColumnAfter().run()} icon={ArrowRight} title="Sağa Sütun" />
              <Btn onClick={() => editor.chain().focus().deleteColumn().run()} icon={Trash2} title="Sütun Sil" />
              <Divider/>
              <Btn onClick={() => editor.chain().focus().addRowBefore().run()} icon={ArrowUp} title="Üste Satır" />
              <Btn onClick={() => editor.chain().focus().addRowAfter().run()} icon={ArrowDown} title="Alta Satır" />
              <Btn onClick={() => editor.chain().focus().deleteRow().run()} icon={Trash2} title="Satır Sil" />
              <Divider/>
              <Btn onClick={() => editor.chain().focus().mergeCells().run()} icon={Merge} title="Birleştir" />
              <Btn onClick={() => editor.chain().focus().splitCell().run()} icon={Split} title="Ayır" />
              <div style={{flex:1}}/>
              <button onClick={() => editor.chain().focus().deleteTable().run()} style={{fontSize:'11px', color:'#ef4444', background:'transparent', border:'none', cursor:'pointer', fontWeight:'bold'}}>Tabloyu Sil</button>
          </div>
        )}
      </div>
      <InputModal isOpen={imgModalOpen} title="Resim URL'si Ekle" onConfirm={handleInsertImageLink} onClose={() => setImgModalOpen(false)} />
    </>
  );
}