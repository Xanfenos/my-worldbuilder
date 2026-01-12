import React, { createContext, useContext, useState, useEffect } from 'react';

// --- TİP TANIMLARI ---
export interface WorldConfig {
  magicTerm: string;      // Örn: "Büyü"
  techTerm: string;       // Örn: "Teknoloji"
  isTTRPG: boolean;       // TTRPG sistemi açık mı?
  currencyName: string;   // Örn: "Altın"
}

export interface World {
  id: string;
  name: string;
  image: string;
  icon: string;
  type: string;
  lastPath: string;
  config: WorldConfig;
  // --- YENİ EKLENTİLER ---
  themeId?: string; // Örn: 'royal', 'dark'
  bgMode?: string;  // Örn: 'snow', 'image'
}

// Yeni yaratılacak evren için gerekli veriler (ID ve Config otomatik atanacak)
interface NewWorldData {
  name: string;
  type: string;
  icon: string;
  image: string;
}

interface WorldContextType {
  currentWorld: World | null;
  worlds: World[];
  refreshWorlds: () => void;
  selectWorld: (worldId: string | null) => void;
  updateWorld: (worldId: string, data: Partial<World>) => void;
  deleteWorld: (worldId: string) => void;
  createWorld: (data: any) => void;
}

const WorldContext = createContext<WorldContextType | undefined>(undefined);

export function WorldProvider({ children }: { children: React.ReactNode }) {
  const [worlds, setWorlds] = useState<World[]>([]);
  const [currentWorld, setCurrentWorld] = useState<World | null>(null);

  const refreshWorlds = () => {
    const saved = localStorage.getItem('capybara_worlds');
    if (saved) {
      const parsed = JSON.parse(saved);
      setWorlds(parsed);
      
      const activeId = localStorage.getItem('active_world_id');
      if (activeId) {
        const active = parsed.find((w: World) => w.id === activeId);
        if (active) setCurrentWorld(active);
      }
    }
  };

  useEffect(() => {
    refreshWorlds();
  }, []);

  const selectWorld = (worldId: string | null) => {
    if (worldId) {
      localStorage.setItem('active_world_id', worldId);
      const world = worlds.find(w => w.id === worldId);
      setCurrentWorld(world || null);
    } else {
      localStorage.removeItem('active_world_id');
      setCurrentWorld(null);
    }
  };

  const updateWorld = (worldId: string, data: Partial<World>) => {
    const updatedWorlds = worlds.map(w => w.id === worldId ? { ...w, ...data } : w);
    setWorlds(updatedWorlds);
    localStorage.setItem('capybara_worlds', JSON.stringify(updatedWorlds));
    
    if (currentWorld && currentWorld.id === worldId) {
      setCurrentWorld({ ...currentWorld, ...data });
    }
  };

  const deleteWorld = (worldId: string) => {
    const updatedWorlds = worlds.filter(w => w.id !== worldId);
    setWorlds(updatedWorlds);
    localStorage.setItem('capybara_worlds', JSON.stringify(updatedWorlds));
    if (currentWorld && currentWorld.id === worldId) selectWorld(null);
  };

  const createWorld = (data: any) => {
    const newWorld: World = {
      id: Date.now().toString(),
      name: data.name,
      type: data.type,
      icon: data.icon,
      image: data.image || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1080',
      lastPath: '/app/lore',
      config: { magicTerm: 'Büyü', techTerm: 'Teknoloji', isTTRPG: false, currencyName: 'Altın' },
      // Varsayılan Tema Ayarları
      themeId: 'dark',
      bgMode: 'image'
    };

    const updatedWorlds = [...worlds, newWorld];
    setWorlds(updatedWorlds);
    localStorage.setItem('capybara_worlds', JSON.stringify(updatedWorlds));
  };

  return (
    <WorldContext.Provider value={{ currentWorld, selectWorld, updateWorld, deleteWorld, createWorld, worlds, refreshWorlds }}>
      {children}
    </WorldContext.Provider>
  );
}

export function useWorld() {
  const context = useContext(WorldContext);
  if (!context) throw new Error('useWorld must be used within a WorldProvider');
  return context;
}