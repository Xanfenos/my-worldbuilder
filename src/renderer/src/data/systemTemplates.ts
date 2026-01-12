// src/renderer/src/data/systemTemplates.ts
import { SystemBlock } from '../types/systemTypes';

export const SYSTEM_TEMPLATES: Partial<SystemBlock>[] = [
  // --- ÇEKİRDEK MEKANİKLER ---
  {
    category: 'core',
    type: 'mechanic-config',
    title: 'D20 Standart',
    content: 'Eylemler için 1d20 atılır. Stat bonusu ve yetenek seviyesi eklenir. Zorluk Derecesini (DC) geçmeye çalışılır.',
    data: { dice: 'd20', rollType: 'roll-over', crit: 20, fail: 1 }
  },
  {
    category: 'core',
    type: 'mechanic-config',
    title: 'Zar Havuzu (d10)',
    content: 'Karakterin yeteneği kadar d10 atılır. 6 ve üzeri gelen her zar 1 başarı sayılır.',
    data: { dice: 'd10', rollType: 'pool', threshold: 6 }
  },
  
  // --- KARAKTER STATLARI ---
  {
    category: 'character',
    type: 'stat-list',
    title: 'Klasik 6\'lı (D&D)',
    content: 'Fiziksel ve zihinsel yetileri ölçen standart 6 nitelik.',
    data: [
      { code: 'STR', name: 'Strength', desc: 'Kas gücü ve atletizm.' },
      { code: 'DEX', name: 'Dexterity', desc: 'Refleks ve el çabukluğu.' },
      { code: 'CON', name: 'Constitution', desc: 'Dayanıklılık ve sağlık.' },
      { code: 'INT', name: 'Intelligence', desc: 'Hafıza ve mantık.' },
      { code: 'WIS', name: 'Wisdom', desc: 'Algı ve irade.' },
      { code: 'CHA', name: 'Charisma', desc: 'İkna ve liderlik.' }
    ]
  },
  {
    category: 'character',
    type: 'stat-list',
    title: 'Minimalist (3 Stat)',
    content: 'Basit ve hikaye odaklı oyunlar için.',
    data: [
      { code: 'PHY', name: 'Physique', desc: 'Her türlü fiziksel eylem.' },
      { code: 'MND', name: 'Mind', desc: 'Zeka ve algı.' },
      { code: 'SPR', name: 'Spirit', desc: 'Sosyal ve büyüsel güç.' }
    ]
  },

  // --- KAYNAKLAR ---
  {
    category: 'character',
    type: 'resource-list',
    title: 'Can ve Mana',
    content: 'Standart hayatta kalma kaynakları.',
    data: [
      { code: 'HP', name: 'Hit Points', color: '#ef4444', min: 0, max: 20 },
      { code: 'MP', name: 'Mana Points', color: '#3b82f6', min: 0, max: 10 }
    ]
  },

  // --- SERBEST METİN ---
  {
    category: 'combat',
    type: 'text',
    title: 'İnisiyatif Sistemi',
    content: 'Savaş başladığında herkes 1d20 + DEX atar. En yüksekten en düşüğe doğru sıralanır.',
    data: null
  }
];