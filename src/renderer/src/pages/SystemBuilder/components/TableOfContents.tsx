import React, { useEffect, useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';

export default function TableOfContents({ editor }: { editor: any }) {
  const { theme } = useTheme();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!editor) return;

    const updateItems = () => {
      const headings: any[] = [];
      editor.state.doc.descendants((node: any, pos: number) => {
        if (node.type.name === 'heading') {
          // Başlıklara benzersiz ID atayarak DOM'da bulmayı kolaylaştırıyoruz
          const id = `heading-${pos}`;
          headings.push({
            level: node.attrs.level,
            text: node.textContent,
            pos,
            id
          });
        }
      });
      setItems(headings);
    };

    updateItems();
    editor.on('update', updateItems);
    return () => editor.off('update', updateItems);
  }, [editor]);

  // --- DÜZELTİLMİŞ SMOOTH SCROLL ---
  const handleItemClick = (pos: number) => {
    // 1. Editörün Scroll Container'ını bul (FullPageEditor'de bu ID'yi vereceğiz)
    const scrollContainer = document.getElementById('editor-scroll-container');
    
    if (scrollContainer) {
        // 2. Tiptap üzerinden o pozisyondaki DOM elemanını bul
        const domElement = editor.view.domAtPos(pos + 1).node as HTMLElement;

        if (domElement) {
            // 3. Elemanın container içindeki konumunu hesapla
            // (Elemanın sayfadaki yeri - Container'ın sayfadaki yeri + Şu anki scroll miktarı)
            const topPos = domElement.getBoundingClientRect().top - scrollContainer.getBoundingClientRect().top + scrollContainer.scrollTop;

            // 4. Sadece Container'ı kaydır (Tüm sayfayı değil!)
            scrollContainer.scrollTo({
                top: topPos - 20, // 20px üst boşluk bırak
                behavior: 'smooth'
            });
            
            // Opsiyonel: İmleci oraya taşı
            editor.chain().focus(pos).run();
        }
    }
  };

  if (items.length === 0) return null;

  return (
    <div style={{
      width: '200px', borderLeft: `1px solid ${theme.colors.border}`,
      padding: '20px', overflowY: 'auto', background: theme.colors.card, flexShrink: 0
    }}>
      <h3 style={{fontSize:'12px', fontWeight:'bold', color: theme.colors.accent, marginBottom:'15px', textTransform:'uppercase'}}>İçindekiler</h3>
      <div style={{display:'flex', flexDirection:'column', gap:'8px'}}>
        {items.map((item, index) => (
          <button
            key={index}
            onClick={() => handleItemClick(item.pos)}
            style={{
              textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer',
              color: theme.colors.text, opacity: 0.8, fontSize: '13px',
              paddingLeft: `${(item.level - 1) * 10}px`,
              transition: 'color 0.2s', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = theme.colors.accent}
            onMouseLeave={(e) => e.currentTarget.style.color = theme.colors.text}
          >
            {item.text || 'Başlıksız'}
          </button>
        ))}
      </div>
    </div>
  );
}