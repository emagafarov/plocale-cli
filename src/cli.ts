import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { parseArgs } from 'node:util';

import { detectText, formatScripts } from './detect.ts';

const DEFAULT_EXTENSIONS = ['.txt', '.md', '.prompt', '.text'];

interface Options {
  target: string;
  minRatio: number;
  extensions: string[];
}

function parseCli(argv: string[]): Options {
  const parsed = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      'min-ratio': { type: 'string', default: '0.2' },
      ext: { type: 'string', multiple: true, default: [] },
    },
  });

  const target = parsed.positionals[0];
  if (target === undefined) {
    throw new Error('usage: plocale <file-or-dir> [--min-ratio 0.2]');
  }

  const minRatio = Number(parsed.values['min-ratio']);
  if (!Number.isFinite(minRatio) || minRatio <= 0 || minRatio > 1) {
    throw new Error('--min-ratio must be greater than 0 and at most 1');
  }

  const extValues = parsed.values.ext as string[];
  const extensions = extValues.length > 0 ? extValues : DEFAULT_EXTENSIONS;
  return {
    target,
    minRatio,
    extensions: extensions.map((ext) => (ext.startsWith('.') ? ext : `.${ext}`)),
  };
}

async function collectFiles(target: string, extensions: string[]): Promise<string[]> {
  const info = await stat(target);
  if (info.isFile()) {
    return [target];
  }
  if (!info.isDirectory()) {
    return [];
  }

  const entries = await readdir(target, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') {
      continue;
    }
    const fullPath = join(target, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath, extensions)));
      continue;
    }
    if (entry.isFile() && extensions.includes(extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }
  files.sort();
  return files;
}

async function main(): Promise<void> {
  let options: Options;
  try {
    options = parseCli(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
    return;
  }

  const files = await collectFiles(options.target, options.extensions);
  if (files.length === 0) {
    console.log(`no prompt files found under ${options.target}`);
    return;
  }

  const totals = new Map<string, number>();
  let totalLines = 0;
  let mixedLines = 0;

  console.log(`scanning ${files.length} file(s) with min ratio ${options.minRatio.toFixed(2)}`);
  for (const file of files) {
    const text = await readFile(file, 'utf8');
    const reports = detectText(text, options.minRatio);
    totalLines += reports.length;
    for (const report of reports) {
      for (const share of report.shares) {
        totals.set(share.script, (totals.get(share.script) ?? 0) + share.count);
      }
      if (report.mixed) {
        mixedLines += 1;
        console.log(`${file}:${report.lineNumber} [${formatScripts(report)}] ${report.text.trim()}`);
      }
    }
  }

  const summary = [...totals.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .map(([script, count]) => `${script}=${count}`)
    .join(' ');

  console.log(`${files.length} file(s), ${totalLines} line(s), ${mixedLines} mixed line(s)`);
  if (summary.length > 0) {
    console.log(`scripts: ${summary}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
