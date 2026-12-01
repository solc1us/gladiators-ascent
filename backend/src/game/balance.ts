const baseStats = { maxHp: 100, critical: 5, block: 0 };

export const styles = {
  Balanced: { ...baseStats, attack: 15, defense: 10, accuracy: 75, evasion: 10 },
  Heavy: { ...baseStats, attack: 19, defense: 14, accuracy: 65, evasion: 6 },
  Agile: { ...baseStats, attack: 13, defense: 8, accuracy: 85, evasion: 16 },
};

export const styleNames = Object.keys(styles) as (keyof typeof styles)[];
export type Stats = typeof styles.Balanced;
export type StatBonuses = Partial<Stats>;

export function combatStats(style: string, equipment: { bonuses: unknown }[] = []): Stats {
  const stats = { ...(styles[style as keyof typeof styles] ?? styles.Balanced) };
  for (const { bonuses } of equipment) {
    const modifiers = bonuses as StatBonuses;
    for (const key of Object.keys(stats) as (keyof Stats)[]) stats[key] += modifiers[key] ?? 0;
  }
  return stats;
}

export const combatBalance = {
  hitMin: 5, hitMax: 95,
  heavyDamage: 1.5, heavyAccuracy: -20,
  defenseFactor: 0.5, defendMultiplier: 1.5, defendBlockBonus: 10,
  focusAccuracy: 25, focusCritical: 10,
  recoveryMin: 5, recoveryMax: 12, recoveryUses: 2,
  criticalMultiplier: 1.5, blockedMultiplier: 0.5, damageVariation: 0.1,
};

export const victoryGold = 100;
export const botKillChance = 0.5;