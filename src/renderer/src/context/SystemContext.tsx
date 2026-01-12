import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useWorld } from './WorldContext';
import { RPGSystem, SystemBlock, SystemCategoryItem } from '../types/systemTypes';

// Varsayılan Kategoriler
const DEFAULT_CATEGORIES: SystemCategoryItem[] = [
  { id: 'core', label: 'Temel Kurallar', icon: 'layout' },
  { id: 'character', label: 'Karakter & Stat', icon: 'activity' },
  { id: 'combat', label: 'Savaş', icon: 'sword' },
  { id: 'magic', label: 'Büyü', icon: 'scroll' },
  { id: 'economy', label: 'Ekonomi', icon: 'coins' },
];

const defaultSystem: RPGSystem = {
  id: '', worldId: '', name: 'Yeni Sistem', 
  blocks: [], categories: DEFAULT_CATEGORIES, 
  lastEdited: Date.now()
};

interface SystemContextType {
  system: RPGSystem;
  addBlock: (block: Omit<SystemBlock, 'id'>) => void;
  updateBlock: (id: string, data: Partial<SystemBlock>) => void;
  removeBlock: (id: string) => void;
  saveSystem: () => void;
  isAutosaveEnabled: boolean;
  toggleAutosave: () => void;
  saveDraft: (blockId: string, content: string, title: string) => void;
  getDraft: (blockId: string) => { content: string, title: string } | null;
  clearDraft: (blockId: string) => void;
  activeBlockId: string | null;
  setActiveBlockId: (id: string | null) => void;
  
  // YENİ: Kategori Yönetimi
  addCategory: (label: string) => void;
  updateCategory: (id: string, label: string) => void;
  removeCategory: (id: string) => void;
}

const SystemContext = createContext<SystemContextType | undefined>(undefined);

export function SystemProvider({ children }: { children: React.ReactNode }) {
  const { currentWorld } = useWorld();
  const [system, setSystem] = useState<RPGSystem>(defaultSystem);
  const [isAutosaveEnabled, setIsAutosaveEnabled] = useState(() => {
    const saved = localStorage.getItem('capybara_autosave_enabled');
    return saved ? JSON.parse(saved) : false;
  });
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);

  useEffect(() => {
    if (currentWorld) {
      const saved = localStorage.getItem(`capybara_system_v2_${currentWorld.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Eski veri yapısında categories yoksa varsayılanları ekle
        if (!parsed.categories || parsed.categories.length === 0) {
          parsed.categories = DEFAULT_CATEGORIES;
        }
        setSystem(parsed);
      } else {
        setSystem({ ...defaultSystem, worldId: currentWorld.id, id: Date.now().toString() });
      }
      setActiveBlockId(null);
    }
  }, [currentWorld]);

  const saveSystem = useCallback(() => {
    if (currentWorld) {
      const toSave = { ...system, lastEdited: Date.now() };
      localStorage.setItem(`capybara_system_v2_${currentWorld.id}`, JSON.stringify(toSave));
    }
  }, [currentWorld, system]);

  const toggleAutosave = () => setIsAutosaveEnabled(p => {
    localStorage.setItem('capybara_autosave_enabled', JSON.stringify(!p));
    return !p;
  });

  const saveDraft = useCallback((blockId: string, content: string, title: string) => {
    if (currentWorld) localStorage.setItem(`draft_${currentWorld.id}_${blockId}`, JSON.stringify({ content, title, timestamp: Date.now() }));
  }, [currentWorld]);

  const getDraft = useCallback((blockId: string) => {
    if (currentWorld) {
      const d = localStorage.getItem(`draft_${currentWorld.id}_${blockId}`);
      if (d) return JSON.parse(d);
    }
    return null;
  }, [currentWorld]);

  const clearDraft = useCallback((blockId: string) => {
    if (currentWorld) localStorage.removeItem(`draft_${currentWorld.id}_${blockId}`);
  }, [currentWorld]);

  // --- BLOK YÖNETİMİ ---
  const addBlock = (block: Omit<SystemBlock, 'id'>) => {
    const newBlock = { ...block, id: Date.now().toString() + Math.random().toString(36).substr(2, 9) };
    setSystem(prev => ({ ...prev, blocks: [...prev.blocks, newBlock] }));
    setActiveBlockId(newBlock.id);
    setTimeout(saveSystem, 0);
  };

  const updateBlock = (id: string, data: Partial<SystemBlock>) => {
    setSystem(prev => ({ ...prev, blocks: prev.blocks.map(b => b.id === id ? { ...b, ...data } : b) }));
    clearDraft(id);
    setTimeout(saveSystem, 0);
  };

  const removeBlock = (id: string) => {
    setSystem(prev => ({ ...prev, blocks: prev.blocks.filter(b => b.id !== id) }));
    if (activeBlockId === id) setActiveBlockId(null);
    clearDraft(id);
    setTimeout(saveSystem, 0);
  };

  // --- YENİ: KATEGORİ YÖNETİMİ ---
  const addCategory = (label: string) => {
    const newCat: SystemCategoryItem = {
      id: 'cat_' + Date.now(),
      label,
      icon: 'folder' // Varsayılan ikon
    };
    setSystem(prev => ({ ...prev, categories: [...prev.categories, newCat] }));
    setTimeout(saveSystem, 0);
  };

  const updateCategory = (id: string, label?: string, icon?: string) => {
    setSystem(prev => ({
      ...prev,
      categories: prev.categories.map(c => {
        if (c.id === id) {
          return {
            ...c,
            label: label || c.label, // Label varsa güncelle yoksa eskisi
            icon: icon || c.icon     // Icon varsa güncelle yoksa eskisi
          };
        }
        return c;
      })
    }));
    setTimeout(saveSystem, 0);
  };

  const removeCategory = (id: string) => {
    setSystem(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id),
      // Bu kategoriye ait blokları da silelim veya 'Uncategorized'a atalım? 
      // Şimdilik siliyoruz ki veri çöplüğü oluşmasın.
      blocks: prev.blocks.filter(b => b.category !== id)
    }));
    setTimeout(saveSystem, 0);
  };

  const [activeSheetPageId, setActiveSheetPageId] = useState<string | null>(null);

  return (
    <SystemContext.Provider value={{ 
      system, addBlock, updateBlock, removeBlock, saveSystem,
      isAutosaveEnabled, toggleAutosave, saveDraft, getDraft, clearDraft,
      activeBlockId, setActiveBlockId,
      addCategory, updateCategory, removeCategory,
      activeSheetPageId, setActiveSheetPageId // Export edildi
    }}>
      {children}
    </SystemContext.Provider>
  );
}

export function useSystem() {
  const context = useContext(SystemContext);
  if (!context) throw new Error('useSystem must be used within a SystemProvider');
  return context;
}