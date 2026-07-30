export type ScriptName =
  | 'Latin'
  | 'Han'
  | 'Hiragana'
  | 'Katakana'
  | 'Hangul'
  | 'Cyrillic'
  | 'Greek'
  | 'Arabic'
  | 'Devanagari'
  | 'Thai';

interface ScriptRange {
  name: ScriptName;
  start: number;
  end: number;
}

const ranges: ScriptRange[] = [
  { name: 'Latin', start: 0x0041, end: 0x005a },
  { name: 'Latin', start: 0x0061, end: 0x007a },
  { name: 'Latin', start: 0x00c0, end: 0x00d6 },
  { name: 'Latin', start: 0x00d8, end: 0x00f6 },
  { name: 'Latin', start: 0x00f8, end: 0x02af },
  { name: 'Greek', start: 0x0370, end: 0x03ff },
  { name: 'Cyrillic', start: 0x0400, end: 0x04ff },
  { name: 'Arabic', start: 0x0600, end: 0x06ff },
  { name: 'Devanagari', start: 0x0900, end: 0x097f },
  { name: 'Thai', start: 0x0e00, end: 0x0e7f },
  { name: 'Hangul', start: 0x1100, end: 0x11ff },
  { name: 'Hangul', start: 0xac00, end: 0xd7af },
  { name: 'Hiragana', start: 0x3040, end: 0x309f },
  { name: 'Katakana', start: 0x30a0, end: 0x30ff },
  { name: 'Katakana', start: 0x31f0, end: 0x31ff },
  { name: 'Han', start: 0x3400, end: 0x4dbf },
  { name: 'Han', start: 0x4e00, end: 0x9fff },
];

export function scriptOfCodePoint(codePoint: number): ScriptName | null {
  for (const range of ranges) {
    if (codePoint >= range.start && codePoint <= range.end) {
      return range.name;
    }
  }
  return null;
}

export function scriptOfChar(char: string): ScriptName | null {
  const codePoint = char.codePointAt(0);
  if (codePoint === undefined) {
    return null;
  }
  return scriptOfCodePoint(codePoint);
}

export function countScripts(text: string): Map<ScriptName, number> {
  const counts = new Map<ScriptName, number>();
  for (const char of text) {
    const script = scriptOfChar(char);
    if (script === null) {
      continue;
    }
    counts.set(script, (counts.get(script) ?? 0) + 1);
  }
  return counts;
}

export function scriptTotal(counts: Map<ScriptName, number>): number {
  let total = 0;
  for (const count of counts.values()) {
    total += count;
  }
  return total;
}
