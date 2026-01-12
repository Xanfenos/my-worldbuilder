// src/renderer/src/utils/diceRoller.ts

export interface RollResult {
  total: number;
  rolls: number[];
  formula: string;
}

/**
 * "3d6+2" veya "1d20" gibi stringleri işler.
 */
export const rollDiceString = (formula: string): RollResult => {
  // Regex: (Zar Sayısı)d(Zar Tipi)(+/- Bonus)
  // Örnek: 3d6+2 -> match[1]=3, match[2]=6, match[3]=+2
  const regex = /^(\d+)d(\d+)([+-]\d+)?$/;
  const match = formula.toLowerCase().match(regex);

  if (!match) {
    return { total: 0, rolls: [], formula: 'Hata' };
  }

  const count = parseInt(match[1], 10);
  const faces = parseInt(match[2], 10);
  const modifier = match[3] ? parseInt(match[3], 10) : 0;

  let total = 0;
  const rolls: number[] = [];

  for (let i = 0; i < count; i++) {
    const roll = Math.floor(Math.random() * faces) + 1;
    rolls.push(roll);
    total += roll;
  }

  total += modifier;

  return { total, rolls, formula };
};