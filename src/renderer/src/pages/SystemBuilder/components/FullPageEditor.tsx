import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { TextAlign } from '@tiptap/extension-text-align';
import { Image } from '@tiptap/extension-image';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TextStyle } from '@tiptap/extension-text-style';
import { FontFamily } from '@tiptap/extension-font-family';
import { Subscript } from '@tiptap/extension-subscript';
import { Superscript } from '@tiptap/extension-superscript';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';

import { FontSize } from '../../../extensions/FontSize';
import { RowResizer } from '../../../extensions/RowResizer'; 
import { SystemBlock } from '../../../types/systemTypes';
import { useTheme } from '../../../context/ThemeContext';
import { useSystem } from '../../../context/SystemContext';
import MenuBar from './MenuBar';
import TableOfContents from './TableOfContents';
import { Save, Hash, AlertCircle } from 'lucide-react';
import { useModal } from '../../../context/ModalContext';

interface FullPageEditorProps {
  block: SystemBlock;
  onSave: (id: string, data: Partial<SystemBlock>) => void;
}

function useDebounce(effect: Function, dependencies: any[], delay: number) {
  const callback = useCallback(effect, dependencies);
  useEffect(() => {
    const timeout = setTimeout(callback, delay);
    return () => clearTimeout(timeout);
  }, [callback, delay]);
}

const CustomTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      class: {
        default: null,
        parseHTML: element => element.getAttribute('class'),
        renderHTML: attributes => { return { class: attributes.class } }
      },
      style: {
        default: null
      }
    }
  }
});

export default function FullPageEditor({ block, onSave }: FullPageEditorProps) {
  const { theme } = useTheme();
  const { isAutosaveEnabled, saveDraft, getDraft, clearDraft } = useSystem();
  const { showConfirm } = useModal();
  
  const [isDirty, setIsDirty] = useState(false);
  const [showToC, setShowToC] = useState(true);
  const [title, setTitle] = useState(block.title);
  const [hasDraft, setHasDraft] = useState(false);
  const editorRef = useRef<any>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline, Subscript, Superscript, TextStyle, FontFamily, FontSize, Color, Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph', 'image'] }),
      Image.configure({ inline: true, allowBase64: true }),
      TaskList, TaskItem.configure({ nested: true }),
      CustomTable.configure({ resizable: true, allowTableNodeSelection: true }),
      TableRow, TableHeader, TableCell,
      RowResizer
    ],
    content: block.content || '',
    onUpdate: ({ editor }) => { setIsDirty(true); saveDraft(block.id, editor.getHTML(), title); },
    editorProps: {
      attributes: {
        class: 'prose-editor',
        style: `outline: none; min-height: 500px; color: ${theme.colors.text}; line-height: 1.7; font-size: 16px; padding-bottom: 100px;`,
      },
    },
  }, [block.id]);

  useEffect(() => { editorRef.current = editor; }, [editor]);

  // Draft Logic
  useEffect(() => {
    const draft = getDraft(block.id);
    if (draft && draft.content !== block.content) setHasDraft(true);
    else setHasDraft(false);
  }, [block.id, block.content, getDraft]);

  useEffect(() => {
    if (editor && block) {
      setTitle(block.title);
      if (editor.getHTML() !== block.content && !hasDraft) {
        editor.commands.setContent(block.content);
        setIsDirty(false);
      }
    }
  }, [block.id, editor]);

  const handleLoadDraft = () => { const draft = getDraft(block.id); if (draft && editor) { editor.commands.setContent(draft.content); setTitle(draft.title); setHasDraft(false); setIsDirty(true); } };
  const handleDiscardDraft = () => { clearDraft(block.id); setHasDraft(false); if (editor) { editor.commands.setContent(block.content); setTitle(block.title); setIsDirty(false); } };
  const handleSave = useCallback(() => { if (editor) { onSave(block.id, { content: editor.getHTML(), title: title }); setIsDirty(false); } }, [editor, block.id, title, onSave]);
  useDebounce(() => { if (isAutosaveEnabled && isDirty) handleSave(); }, [isAutosaveEnabled, isDirty, handleSave], 2000);
  useEffect(() => { const handleKeyDown = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); handleSave(); } }; window.addEventListener('keydown', handleKeyDown); return () => window.removeEventListener('keydown', handleKeyDown); }, [handleSave]);
  useEffect(() => { if (editor) { saveDraft(block.id, editor.getHTML(), title); setIsDirty(true); } }, [title, block.id, saveDraft]);

  // --- DÜZELTİLMİŞ CSS ---
  const editorStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Exo+2:ital,wght@0,400;0,700;1,400&family=IM+Fell+English:ital@0;1&family=MedievalSharp&family=Orbitron:wght@400;700&family=Share+Tech+Mono&family=Special+Elite&family=Vollkorn:ital,wght@0,400;0,700;1,400&display=swap');

    *:focus { outline: none !important; }

    .prose-editor { 
        max-width: 900px; margin: 0 auto; padding: 50px 70px; 
        background: var(--color-card); color: var(--color-text);
        min-height: 100%; 
        box-shadow: 0 0 40px rgba(0,0,0,0.2); 
    }
    .prose-editor * { transition: font-family 0.2s, border-color 0.2s; }
    
    .prose-editor h1 { font-size: 2.2em; font-weight: 800; margin-top: 1em; margin-bottom: 0.5em; color: var(--color-text); }
    .prose-editor h2 { font-size: 1.7em; font-weight: 700; margin-top: 1.2em; margin-bottom: 0.5em; color: var(--color-text); border-bottom: 1px solid var(--color-border); }
    .prose-editor h3 { font-size: 1.4em; font-weight: 600; margin-top: 1em; margin-bottom: 0.5em; color: var(--color-accent); }
    .prose-editor p { margin-bottom: 1em; line-height: 1.7; }
    .prose-editor img { max-width: 100%; height: auto; border-radius: 8px; margin: 10px 0; display: block; cursor: pointer; }
    .prose-editor img.ProseMirror-selectednode { outline: 3px solid var(--color-accent) !important; }

    /* --- TABLO DÜZELTMELERİ --- */
    .prose-editor table { 
        width: 100% !important; /* Zorunlu Genişlik */
        max-width: 100%; /* Taşmayı engelle */
        margin: 1.5em 0; 
        border-collapse: separate; 
        border-spacing: 0; 
        table-layout: fixed; /* Sütunların taşmasını engelle */
        border-radius: 8px; 
        overflow: hidden;
        border: 1px solid var(--color-border); 
    }

    .prose-editor td, .prose-editor th { 
        min-width: 1em; 
        padding: 12px 15px; 
        vertical-align: top; 
        box-sizing: border-box; 
        position: relative; 
        /* SATIR YÜKSEKLİK AYARI */
        height: auto; 
        resize: vertical; /* Tutamacı göster */
        overflow: auto;   /* Tutamacın görünmesi için şart */
        
        border-right: 1px solid color-mix(in srgb, var(--color-border), transparent 50%); 
        border-bottom: 1px solid color-mix(in srgb, var(--color-border), transparent 50%);
    }

    .prose-editor tr:last-child td { border-bottom: none; }
    .prose-editor tr td:last-child { border-right: none; }
    .prose-editor th { font-weight: bold; text-align: left; background: color-mix(in srgb, var(--color-accent), transparent 90%); color: var(--color-accent); }

    /* --- LAYOUT GRID --- */
    .prose-editor table.layout-grid { border: none !important; background: transparent !important; margin: 0.5em 0; }
    .prose-editor table.layout-grid td, .prose-editor table.layout-grid th {
        border: 1px solid transparent !important; background: transparent !important; padding: 5px 20px; 
    }
    .prose-editor table.layout-grid:hover td { border: 1px dashed var(--color-border) !important; opacity: 0.8; }

    .prose-editor table.hide-outer { border: none !important; border-radius: 0; }
    .prose-editor table.hide-inner td, .prose-editor table.hide-inner th { border-right: none !important; border-bottom: none !important; }

    .prose-editor .selectedCell:after { z-index: 2; position: absolute; content: ""; left: 0; right: 0; top: 0; bottom: 0; background: color-mix(in srgb, var(--color-accent), transparent 80%); pointer-events: none; }
    .prose-editor .column-resize-handle { position: absolute; right: -2px; top: 0; bottom: 0; width: 4px; background-color: var(--color-accent); pointer-events: none; z-index: 10; opacity: 0.5; cursor: col-resize; }
    .prose-editor .column-resize-handle:hover { opacity: 1; }
    .prose-editor ul[data-type="taskList"] { list-style: none; padding: 0; }
    .prose-editor ul[data-type="taskList"] li { display: flex; align-items: center; gap: 10px; }
  `;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: theme.colors.background }}>
      <style>{editorStyles}</style>

      <div style={{ borderBottom: `1px solid ${theme.colors.border}`, background: theme.colors.card, zIndex: 10 }}>
        <div style={{ padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.colors.border}50` }}>
           <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ background: 'transparent', border: 'none', fontSize: '18px', fontWeight: 'bold', color: theme.colors.text, outline: 'none', width: '300px' }} />
           <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
             {hasDraft && ( <div style={{display:'flex', alignItems:'center', gap:'10px', background: theme.colors.accent+'20', padding:'5px 10px', borderRadius:'6px', fontSize:'12px', color: theme.colors.accent}}> <AlertCircle size={14}/> Kaydedilmemiş taslak var. <button onClick={handleLoadDraft} style={{background: theme.colors.accent, color: theme.colors.accentText, border:'none', padding:'4px 8px', borderRadius:'4px', cursor:'pointer', fontWeight:'bold'}}>Yükle</button> <button onClick={() => showConfirm('Taslağı Sil?', 'Kaydedilmemiş değişiklikleriniz kaybolacak.', handleDiscardDraft)} style={{background:'transparent', border:'none', color: theme.colors.text, opacity:0.7, cursor:'pointer'}}>At</button> </div> )}
             <button onClick={() => setShowToC(!showToC)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: theme.colors.text, opacity: 0.7 }} title="Gezinti"><Hash size={18} /></button>
             <button onClick={handleSave} style={{ background: isDirty ? theme.colors.accent : 'transparent', color: isDirty ? theme.colors.accentText : theme.colors.text, border: `1px solid ${isDirty ? 'transparent' : theme.colors.border}`, padding: '6px 15px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', transition: 'all 0.2s' }} title={isAutosaveEnabled ? 'Otomatik Kaydediliyor...' : 'Kaydet (Ctrl+S)'}> <Save size={16} /> {isDirty ? 'Kaydet' : 'Kaydedildi'} </button>
           </div>
        </div>
        <MenuBar editor={editor} />
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* SCROLL CONTAINER: ID EKLENDİ */}
        <div id="editor-scroll-container" style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', justifyContent: 'center', background: theme.colors.background }} onClick={() => editor?.commands.focus()}>
           <div style={{ width: '100%', maxWidth: '900px' }}>
              <EditorContent editor={editor} />
           </div>
        </div>
        {showToC && ( <TableOfContents editor={editor} /> )}
      </div>
    </div>
  );
}