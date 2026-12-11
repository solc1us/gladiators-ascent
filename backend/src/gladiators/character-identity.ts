import { Transform } from 'class-transformer';

export const identityTextLimits = {
  name: { min: 3, max: 50 },
  epithet: { max: 50 },
  origin: { max: 50 },
  motivation: { max: 150 },
  backstory: { max: 500 },
} as const;

export const identityAge = { min: 18, max: 65 } as const;
export const temperaments = ['Calm', 'Aggressive', 'Disciplined', 'Cunning', 'Reckless'] as const;

// Reject NUL and lone surrogate code units, which cannot be stored as PostgreSQL text.
export const storableText = /^[^\u0000\uD800-\uDFFF]*$/u;

export function TrimText(emptyAsNull = false) {
  return Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return emptyAsNull && !trimmed ? null : trimmed;
  });
}
