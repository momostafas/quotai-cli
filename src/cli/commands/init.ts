import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import type { QuotaiConfig } from '../../lib/types.js';
import { CONFIG_FILENAME, DEFAULT_CONFIG } from '../../lib/types.js';
import { printInfo, printSuccess, printWarn } from '../../lib/ui.js';

async function ask(
  rl: readline.Interface,
  label: string,
  defaultValue: string,
): Promise<string> {
  const suffix = defaultValue ? ` ${label} [${defaultValue}]: ` : ` ${label}: `;
  const answer = (await rl.question(suffix)).trim();
  return answer || defaultValue;
}

export async function runInit(options: { force?: boolean }): Promise<void> {
  const target = resolve(process.cwd(), CONFIG_FILENAME);

  if (existsSync(target) && !options.force) {
    printWarn(`${CONFIG_FILENAME} already exists. Use --force to overwrite.`);
    return;
  }

  const rl = readline.createInterface({ input, output });

  try {
    printInfo('Find your project id in Quotai → Project → Settings.');
    const projectId = await ask(rl, 'Project id', '');
    if (!projectId) {
      throw new Error('projectId is required.');
    }

    const translationsPath = await ask(
      rl,
      'Translations path',
      DEFAULT_CONFIG.translationsPath,
    );
    const baseLocale = await ask(rl, 'Base locale', DEFAULT_CONFIG.baseLocale);

    const config: QuotaiConfig = {
      projectId,
      translationsPath,
      baseLocale,
    };

    writeFileSync(target, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
    printSuccess(`Created ${CONFIG_FILENAME}`);
  } finally {
    rl.close();
  }
}
