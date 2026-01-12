import React, { useEffect } from 'react';
import { useSystem } from '../../context/SystemContext';
import FullPageEditor from './components/FullPageEditor';
import CharacterSheetEditor from './components/CharacterSheetEditor';
import SystemDashboard from './components/SystemDashboard';
import { useTheme } from '../../context/ThemeContext';

export default function SystemBuilder() {
  const { system, activeBlockId, updateBlock, setActiveBlockId } = useSystem();
  const { theme } = useTheme();

  useEffect(() => {
      // Varsayılan olarak ana dashboard
      if (!activeBlockId) setActiveBlockId('main-dashboard');
  }, [activeBlockId]);

  if (activeBlockId === 'main-dashboard') return <SystemDashboard view="main" />;
  if (activeBlockId === 'character-dashboard') return <SystemDashboard view="sheets" />;
  if (activeBlockId === 'docs-dashboard') return <SystemDashboard view="docs" />;
  if (activeBlockId === 'character-sheet') return <CharacterSheetEditor />;

  const activeBlock = system.blocks.find(b => b.id === activeBlockId);
  if (activeBlock) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <FullPageEditor block={activeBlock} onSave={(id, data) => updateBlock(id, data)} />
      </div>
    );
  }

  return <SystemDashboard view="main" />;
}