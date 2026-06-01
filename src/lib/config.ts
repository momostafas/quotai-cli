import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { QuotaiConfig } from './types.js';
import { CONFIG_FILENAME, DEFAULT_CONFIG } from './types.js';

export function findConfigPath(startDir = process.cwd()): string | null {
  let dir = resolve(startDir);
  const root = dirname(dir) === dir ? dir : null;

  while (true) {
    const candidate = join(dir, CONFIG_FILENAME);
    if (existsSync(candidate)) {
      return candidate;
    }
    const parent = dirname(dir);
    if (parent === dir || (root !== null && dir === root)) {
      return null;
    }
    dir = parent;
  }
}

export function loadConfig(configPath?: string): { config: QuotaiConfig; path: string } {
  const resolvedPath = configPath ?? findConfigPath();
  if (!resolvedPath) {
    throw new Error(
      `Could not find ${CONFIG_FILENAME} in this directory or any parent. Run \`quotai init\` first.`,
    );
  }

  let raw: string;
  try {
    raw = readFileSync(resolvedPath, 'utf8');
  } catch {
    throw new Error(`Failed to read ${resolvedPath}.`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`${CONFIG_FILENAME} contains invalid JSON. Fix the file and try again.`);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`${CONFIG_FILENAME} must be a JSON object.`);
  }

  const obj = parsed as Record<string, unknown>;
  const projectId = typeof obj.projectId === 'string' ? obj.projectId.trim() : '';
  const translationsPath =
    typeof obj.translationsPath === 'string' && obj.translationsPath.trim()
      ? obj.translationsPath.trim()
      : DEFAULT_CONFIG.translationsPath;
  const baseLocale =
    typeof obj.baseLocale === 'string' && obj.baseLocale.trim()
      ? obj.baseLocale.trim()
      : DEFAULT_CONFIG.baseLocale;
  const baseUrl =
    typeof obj.baseUrl === 'string' && obj.baseUrl.trim() ? obj.baseUrl.trim() : undefined;
  const branchId =
    typeof obj.branchId === 'string' && obj.branchId.trim() ? obj.branchId.trim() : undefined;

  if (!projectId) {
    throw new Error(`${CONFIG_FILENAME} is missing a valid "projectId". Run \`quotai init\`.`);
  }

  return {
    path: resolvedPath,
    config: {
      projectId,
      translationsPath,
      baseLocale,
      baseUrl,
      branchId,
    },
  };
}

export function resolveLocalePath(template: string, locale: string): string {
  if (!template.includes('{locale}')) {
    throw new Error(
      `translationsPath must include "{locale}" (e.g. "./locales/{locale}.json"). Got: ${template}`,
    );
  }
  return template.replaceAll('{locale}', locale);
}
