import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export function readJsonFile(filePath: string): Record<string, unknown> {
  const absolute = resolve(filePath);
  let raw: string;

  try {
    raw = readFileSync(absolute, 'utf8');
  } catch {
    throw new Error(`Could not read ${absolute}. Create the file or check translationsPath.`);
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Expected a JSON object at the root.');
    }
    return parsed as Record<string, unknown>;
  } catch (error) {
    if (error instanceof Error && error.message === 'Expected a JSON object at the root.') {
      throw error;
    }
    throw new Error(`Invalid JSON in ${absolute}. Fix formatting and try again.`);
  }
}

export function writeJsonFile(filePath: string, data: Record<string, unknown>): void {
  const absolute = resolve(filePath);
  mkdirSync(dirname(absolute), { recursive: true });
  writeFileSync(absolute, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}
