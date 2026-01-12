export type BlockType = 'text' | 'stat-list' | 'resource-list' | 'mechanic-config';
export type InputType = 'single-select' | 'multi-select' | 'slider' | 'text' | 'info';

export interface SystemCategoryItem {
  id: string; label: string; icon: string;
}

export interface SystemBlock {
  id: string; category: string; type: BlockType; title: string; content: string; data?: any;
}

// --- KARAKTER KAĞIDI TİPLERİ ---
export type SheetWidgetType = 'text' | 'stat-box' | 'textarea' | 'image' | 'checkbox-group' | 'currency' | 'skill-list';
export type SkillMode = 'list-checkbox' | 'list-text' | 'tree-view';
export type NodeShape = 'circle' | 'square' | 'hexagon' | 'diamond';

// SKILL TREE DÜĞÜMÜ (Gelişmiş)
export interface SkillNode {
  id: string;
  x: number; // %
  y: number; // %
  label: string;
  description?: string; // Yeni: Açıklama
  modifier?: string;    // Yeni: +2, Pasif vb.
  color?: string;       // Yeni: Node rengi
  shape?: NodeShape;    // Yeni: Şekil
  icon?: string;        // Yeni: Lucide ikon adı
  connectedTo: string[];
}

// LİSTE ÖGESİ (Gelişmiş)
export interface SkillItem {
  name: string;
  value: string; // Açıklama veya Değer
  isChecked: boolean;
  stat?: string;      // Yeni: (DEX, STR)
  modifier?: string;  // Yeni: (+5, 1d6)
}

export interface SheetWidget {
  id: string; type: SheetWidgetType; x: number; y: number; w: number; h: number;
  label: string; value?: string;
  abbreviation?: string; bonusValue?: string; maxValue?: number;
  
  // Skill Sistemi
  skillMode?: SkillMode;
  skills?: SkillItem[];     // Güncellendi
  skillNodes?: SkillNode[]; // Güncellendi
  
  fontSize?: number; isBold?: boolean; textAlign?: 'left' | 'center' | 'right'; fontFamily?: string;
  style?: any;
}

export interface SheetPage {
  id: string; name: string; icon?: string; widgets: SheetWidget[];
}

export interface RPGSystem {
  id: string; worldId: string; name: string; categories: SystemCategoryItem[]; blocks: SystemBlock[]; sheetPages: SheetPage[]; lastEdited: number;
}