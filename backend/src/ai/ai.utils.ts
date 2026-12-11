import { length as isLength } from 'class-validator';
import { styleNames } from '../game/balance';
import { identityAge, identityTextLimits as limits, temperaments } from '../gladiators/character-identity';

function matchChoice<T extends string>(value: unknown, choices: readonly T[]) {
  if (typeof value !== 'string') return undefined;
  const lowercase = value.trim().toLowerCase();
  return choices.find((choice) => choice.toLowerCase() === lowercase);
}

export function normalizeStyle(value: unknown) {
  return matchChoice(value, styleNames);
}

export function normalizeTemperament(value: unknown) {
  return matchChoice(value, temperaments);
}

function normalizeText(value: unknown, max: number, min?: number) {
  if (typeof value !== 'string') return undefined;
  const text = value.replace(/[\u0000\uD800-\uDFFF]/gu, '').trim();
  const characters = Array.from(text);
  if (!characters.length) return undefined;
  if (min !== undefined && (characters.length > max || !isLength(text, min, max))) return undefined;
  return characters.slice(0, max).join('').trimEnd();
}

function normalizeAge(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= identityAge.min && value <= identityAge.max
    ? value : undefined;
}

export function normalizeGladiatorDraft(input: unknown) {
  const fields = input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};
  let usedFallback = false;
  function withFallback<T>(value: T | undefined, fallback: T): T {
    if (value !== undefined) return value;
    usedFallback = true;
    return fallback;
  }

  const draft = {
    name: withFallback(normalizeText(fields.name, limits.name.max, limits.name.min), 'Unnamed Gladiator'),
    epithet: withFallback(normalizeText(fields.epithet, limits.epithet.max), 'The Challenger'),
    age: withFallback(normalizeAge(fields.age), 30),
    origin: withFallback(normalizeText(fields.origin, limits.origin.max), 'Unknown'),
    style: withFallback(normalizeStyle(fields.style), 'Balanced'),
    temperament: withFallback(normalizeTemperament(fields.temperament), 'Calm'),
    motivation: withFallback(normalizeText(fields.motivation, limits.motivation.max), 'Become a champion'),
    backstory: withFallback(normalizeText(fields.backstory, limits.backstory.max), 'A gladiator seeking glory in the arena.'),
  };
  return { draft, usedFallback };
}

export function parseAiGladiatorResponse(data: unknown) {
  const response = data as { choices?: { message?: { content?: unknown } }[] } | null | undefined;
  const content = Array.isArray(response?.choices) ? response.choices[0]?.message?.content : undefined;
  let fields: unknown;
  if (typeof content === 'string') {
    try {
      fields = JSON.parse(content);
    } catch {
      // A successful provider request can still contain invalid generated text.
    }
  }
  return normalizeGladiatorDraft(fields);
}
