import ora from 'ora';
import { resolveLocalePath, loadConfig } from '../../lib/config.js';
import { assertProjectMatch, createClient } from '../../lib/client.js';
import { readJsonFile } from '../../lib/files.js';
import { flattenTranslations } from '../../lib/json.js';
import { exitWithError, formatError, printSuccess, printInfo } from '../../lib/ui.js';

export async function runPush(options: { branch?: string; config?: string }): Promise<void> {
  let configPath: string;
  let config;

  try {
    ({ config, path: configPath } = loadConfig(options.config));
  } catch (error) {
    exitWithError(formatError(error));
  }

  const baseFile = resolveLocalePath(config.translationsPath, config.baseLocale);
  let nested: Record<string, unknown>;

  try {
    nested = readJsonFile(baseFile);
  } catch (error) {
    exitWithError(formatError(error));
  }

  const flat = flattenTranslations(nested);
  const keys = Object.entries(flat).map(([key, defaultValue]) => ({
    key,
    defaultValue,
  }));

  if (keys.length === 0) {
    exitWithError(`No string keys found in ${baseFile}.`);
  }

  const spinner = ora(`Pushing ${keys.length} keys from ${config.baseLocale}…`).start();

  try {
    const client = createClient(config, options.branch);
    await assertProjectMatch(client, config.projectId);

    await client.pushKeys(
      keys,
      options.branch ?? config.branchId,
    );

    spinner.succeed(`Pushed ${keys.length} keys to Quotai`);
    printInfo(`Source: ${baseFile}`);
    printInfo(`Config: ${configPath}`);
    if (options.branch ?? config.branchId) {
      printInfo(`Branch: ${options.branch ?? config.branchId}`);
    }
    printSuccess('Push complete');
  } catch (error) {
    spinner.fail('Push failed');
    exitWithError(formatError(error));
  }
}
