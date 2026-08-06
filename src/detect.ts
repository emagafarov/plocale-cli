import { countScripts, scriptTotal } from './scripts.ts';
import type { ScriptName } from './scripts.ts';

export interface ScriptShare {
  script: ScriptName;
  count: number;
  ratio: number;
}

export interface LineReport {
  lineNumber: number;
  text: string;
  totalLetters: number;
  dominant: ScriptName | null;
  dominantRatio: number;
  shares: ScriptShare[];
  mixed: boolean;
}

export function detectLine(text: string, minRatio = 0.2): LineReport {
  const counts = countScripts(text);
  const totalLetters = scriptTotal(counts);
  const shares: ScriptShare[] = [];

  for (const [script, count] of counts) {
    shares.push({ script, count, ratio: 0 });
  }

  shares.sort((left, right) => {
    if (right.count !== left.count) {
      return right.count - left.count;
    }
    return left.script.localeCompare(right.script);
  });

  for (const share of shares) {
    share.ratio = totalLetters === 0 ? 0 : share.count / totalLetters;
  }

  const dominant = shares.length > 0 ? shares[0].script : null;
  const dominantRatio = shares.length > 0 ? shares[0].ratio : 0;
  const activeScripts = shares.filter((share) => share.ratio >= minRatio);

  return {
    lineNumber: 0,
    text,
    totalLetters,
    dominant,
    dominantRatio,
    shares,
    mixed: activeScripts.length >= 2,
  };
}

export function detectText(text: string, minRatio = 0.2): LineReport[] {
  const lines = text.split(/\r?\n/);
  return lines.map((line, index) => {
    const report = detectLine(line, minRatio);
    report.lineNumber = index + 1;
    return report;
  });
}

export function formatScripts(report: LineReport): string {
  return report.shares
    .map((share) => `${share.script}:${share.count}`)
    .join(' ');
}
