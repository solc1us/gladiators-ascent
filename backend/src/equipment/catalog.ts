import type { EquipmentSlot } from '../generated/prisma/client';
import type { StatBonuses } from '../game/balance';

export const equipmentCatalog = [
  { id: 'iron-sword', name: 'Iron Sword', slot: 'Weapon', price: 300, bonuses: { attack: 8, accuracy: 3 } },
  { id: 'heavy-axe', name: 'Heavy Axe', slot: 'Weapon', price: 500, bonuses: { attack: 14, accuracy: -5 } },
  { id: 'steel-sword', name: 'Steel Sword', slot: 'Weapon', price: 650, bonuses: { attack: 12, accuracy: 2 } },
  { id: 'leather-armor', name: 'Leather Armor', slot: 'Armor', price: 250, bonuses: { defense: 6, evasion: 2 } },
  { id: 'iron-cuirass', name: 'Iron Cuirass', slot: 'Armor', price: 600, bonuses: { defense: 12, evasion: -3 } },
  { id: 'leather-cap', name: 'Leather Cap', slot: 'Helmet', price: 150, bonuses: { defense: 2 } },
  { id: 'bronze-helmet', name: 'Bronze Helmet', slot: 'Helmet', price: 350, bonuses: { defense: 5, critical: 1 } },
  { id: 'round-shield', name: 'Round Shield', slot: 'Shield', price: 300, bonuses: { defense: 4, block: 8 } },
  { id: 'tower-shield', name: 'Tower Shield', slot: 'Shield', price: 550, bonuses: { defense: 8, block: 12, evasion: -4 } },
] satisfies { id: string; name: string; slot: EquipmentSlot; price: number; bonuses: StatBonuses }[];

export const starterItems = [
  { itemId: 'iron-sword', equippedSlot: 'Weapon' },
  { itemId: 'leather-armor', equippedSlot: 'Armor' },
  { itemId: 'round-shield', equippedSlot: 'Shield' },
] satisfies { itemId: string; equippedSlot: EquipmentSlot }[];