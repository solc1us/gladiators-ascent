import { combatBalance as rules, type Stats } from '../game/balance';

export const actions = ['Attack', 'Heavy Attack', 'Defend', 'Focus', 'Recover'] as const;
export type Action = typeof actions[number];
export type Fighter = Stats & { name: string; hp: number; focused: boolean; defending: boolean; recoveries: number };

export function startFighter(name: string, stats: Stats): Fighter {
  return { name, ...stats, hp: stats.maxHp, focused: false, defending: false, recoveries: rules.recoveryUses };
}

export function randomInt(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function canRecover(fighter: Fighter) {
  return fighter.recoveries > 0 && fighter.hp < fighter.maxHp;
}

function useAttack(actor: Fighter, target: Fighter, heavy: boolean) {
  const accuracy = actor.accuracy + (heavy ? rules.heavyAccuracy : 0) + (actor.focused ? rules.focusAccuracy : 0);
  const criticalChance = actor.critical + (actor.focused ? rules.focusCritical : 0);
  const hitChance = Math.max(rules.hitMin, Math.min(rules.hitMax, accuracy - target.evasion));
  const attack = heavy ? 'heavy attack' : 'attack';
  actor.focused = false;
  if (randomInt(1, 100) > hitChance) return `${actor.name} misses ${target.name} with a ${attack}.`;

  const defense = target.defense * (target.defending ? rules.defendMultiplier : 1);
  const critical = randomInt(1, 100) <= criticalChance;
  const blockChance = target.block + (target.block > 0 && target.defending ? rules.defendBlockBonus : 0);
  const blocked = randomInt(1, 100) <= blockChance;
  const variation = 1 + (2 * Math.random() - 1) * rules.damageVariation;
  const damage = Math.max(1, Math.round((actor.attack - defense * rules.defenseFactor) * variation
    * (heavy ? rules.heavyDamage : 1) * (critical ? rules.criticalMultiplier : 1) * (blocked ? rules.blockedMultiplier : 1)));
  target.hp = Math.max(0, target.hp - damage);
  return `${actor.name} hits ${target.name} with a ${attack} for ${damage} damage.${critical ? ' Critical hit!' : ''}${blocked ? ' Partially blocked!' : ''}`;
}

function takeTurn(actor: Fighter, target: Fighter, action: Action) {
  let event: string;
  switch (action) {
    case 'Attack':
    case 'Heavy Attack':
      event = useAttack(actor, target, action === 'Heavy Attack');
      break;
    case 'Defend':
      actor.defending = true;
      event = `${actor.name} takes a defensive stance.`;
      break;
    case 'Focus':
      actor.focused = true;
      event = `${actor.name} focuses on the next attack.`;
      break;
    case 'Recover': {
      const healed = Math.min(actor.maxHp - actor.hp, randomInt(rules.recoveryMin, rules.recoveryMax));
      actor.hp += healed;
      actor.recoveries--;
      event = `${actor.name} recovers ${healed} HP.`;
      break;
    }
  }
  target.defending = false;
  return event;
}

function botAction(bot: Fighter): Action {
  const roll = randomInt(1, 100);
  if (roll <= 60) return 'Attack';
  if (roll <= 75) return 'Heavy Attack';
  if (roll <= 90) return 'Defend';
  if (roll <= 95) return 'Focus';
  return canRecover(bot) ? 'Recover' : 'Attack';
}

export function resolveRound(player: Fighter, bot: Fighter, action: Action) {
  const events = [takeTurn(player, bot, action)];
  if (bot.hp === 0) return { status: 'VICTORY', events: [...events, `${bot.name} has fallen.`] } as const;
  events.push(takeTurn(bot, player, botAction(bot)));
  if (player.hp === 0) return { status: 'DEFEAT', events: [...events, `${player.name} has fallen.`] } as const;
  return { status: 'ONGOING', events } as const;
}