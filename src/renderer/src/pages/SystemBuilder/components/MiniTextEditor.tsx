import React, { useEffect, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit'; // İçinde BulletList, OrderedList var
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { TextAlign } from '@tiptap/extension-text-align';
import { Underline } from '@tiptap/extension-underline';
import { FontFamily } from '@tiptap/extension-font-family';
import * as LucideIcons from 'lucide-react';

const { Bold, Italic, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Heading1, Heading2 } = LucideIcons;

// Buton Bileşeni
const Btn = ({ onClick, icon: Icon, active, theme, title }: any) => (
  <button 
      onClick={onClick} 
      onMouseDown={(e) => e.preventDefault()}
      title={title}
      style={{
          background: active ? theme.colors.accent : 'transparent',
          color: active ? theme.colors.accentText : theme.colors.text,
          border: `1px solid ${active ? theme.colors.accent : theme.colors.border}`, 
          borderRadius: '4px', padding: '4px', cursor: 'pointer', display:'flex', alignItems:'center', justifyContent:'center',
          minWidth: '24px', height: '24px'
      }}
  >
      <Icon size={14} />
  </button>
);

export const TextToolbar = ({ editor, theme }: any) => {
  if (!editor) return null;

  return (
    <div style={{display:'flex', gap:'4px', alignItems:'center', paddingLeft:'10px', borderLeft:`1px solid ${theme.colors.border}`, height:'100%', overflowX:'auto'}}>
        
        {/* Font Seçimi */}
        <select 
            onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
            value={editor.getAttributes('textStyle').fontFamily || ''}
            style={{background: theme.colors.background, color: theme.colors.text, border:`1px solid ${theme.colors.border}`, borderRadius:'4px', fontSize:'11px', padding:'2px', width:'70px'}}
        >
            <option value="Inter">Normal</option>
            <option value="Cinzel">Epik</option>
            <option value="Caveat">El Yazısı</option>
            <option value="monospace">Kod</option>
        </select>

        <div style={{width:'1px', height:'16px', background: theme.colors.border}} />

        <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} icon={Heading1} active={editor.isActive('heading', { level: 1 })} theme={theme} title="Başlık 1" />
        <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} icon={Heading2} active={editor.isActive('heading', { level: 2 })} theme={theme} title="Başlık 2" />
        
        <div style={{width:'1px', height:'16px', background: theme.colors.border}} />

        <Btn onClick={() => editor.chain().focus().toggleBold().run()} icon={Bold} active={editor.isActive('bold')} theme={theme} title="Kalın" />
        <Btn onClick={() => editor.chain().focus().toggleItalic().run()} icon={Italic} active={editor.isActive('italic')} theme={theme} title="İtalik" />
        <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} icon={LucideIcons.Underline} active={editor.isActive('underline')} theme={theme} title="Altı Çizili" />
        
        <div style={{width:'1px', height:'16px', background: theme.colors.border}} />
        
        <Btn onClick={() => editor.chain().focus().toggleBulletList().run()} icon={List} active={editor.isActive('bulletList')} theme={theme} title="Liste" />
        <Btn onClick={() => editor.chain().focus().toggleOrderedList().run()} icon={ListOrdered} active={editor.isActive('orderedList')} theme={theme} title="Sıralı Liste" />

        <div style={{width:'1px', height:'16px', background: theme.colors.border}} />
        
        <Btn onClick={() => editor.chain().focus().setTextAlign('left').run()} icon={AlignLeft} active={editor.isActive({ textAlign: 'left' })} theme={theme} />
        <Btn onClick={() => editor.chain().focus().setTextAlign('center').run()} icon={AlignCenter} active={editor.isActive({ textAlign: 'center' })} theme={theme} />
        <Btn onClick={() => editor.chain().focus().setTextAlign('right').run()} icon={AlignRight} active={editor.isActive({ textAlign: 'right' })} theme={theme} />
        
        <input type="color" onInput={(e: any) => editor.chain().focus().setColor(e.target.value).run()} value={editor.getAttributes('textStyle').color || '#ffffff'} style={{width:'20px', height:'20px', border:'none', background:'transparent', cursor:'pointer', padding:0}} />
    </div>
  );
};

export default function MiniTextEditor({ content, onChange, setEditorRef }: any) {
  const extensions = useMemo(() => [
      StarterKit, TextStyle, Color, Underline, FontFamily,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
  ], []);

  const editor = useEditor({
    extensions: extensions,
    content: content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: { style: `outline: none; width: 100%; height: 100%; font-family: inherit; line-height: 1.4;`, class: 'mini-editor-content' },
    },
  }, []);

  useEffect(() => {
    if (editor && content && editor.getHTML() !== content && !editor.isFocused) {
       editor.commands.setContent(content);
    }
  }, [content, editor]);

  useEffect(() => {
    if (editor && setEditorRef) setEditorRef(editor);
    return () => { if (setEditorRef) setEditorRef(null); }
  }, [editor, setEditorRef]);

  return <EditorContent editor={editor} style={{width:'100%', height:'100%'}} />;
}