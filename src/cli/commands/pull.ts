import ora from 'ora';
import { resolveLocalePath, loadConfig } from '../../lib/config.js';
import { assertProjectMatch, createClient } from '../../lib/client.js';
import { writeJsonFile } from '../../lib/files.js';
import { unflattenTranslations } from '../../lib/json.js';
import { exitWithError, formatError, printInfo, printSuccess } from '../../lib/ui.js';

export async function runPull(options: { branch?: string; config?: string }): Promise<void> {
  let configPath: string;
  let config;

  try {
    ({ config, path: configPath } = loadConfig(options.config));
  } catch (error) {
    exitWithError(formatError(error));
  }

  const branch = options.branch ?? config.branchId;
  const spinner = ora('Fetching translations from Quotai…').start();

  try {
    const client = createClient(config, branch);
    await assertProjectMatch(client, config.projectId);
    const info = await client.getProjectInfo();

    const locales = Array.from(
      new Set([info.source_language, ...info.target_languages].filter(Boolean)),
    );

    if (locales.length === 0) {
      spinner.fail('Pull failed');
      exitWithError('Project has no locales configured.');
    }

    const written: string[] = [];

    for (const locale of locales) {
      spinner.text = `Fetching ${locale}…`;
      const flat = await client.getMessages({ locale, branch });
      const nested = unflattenTranslations(flat);
      const outPath = resolveLocalePath(config.translationsPath, locale);
      writeJsonFile(outPath, nested);
      written.push(outPath);
    }

    spinner.succeed(`Pulled ${locales.length} locale(s) from Quotai`);
    printInfo(`Config: ${configPath}`);
    if (branch) {
      printInfo(`Branch: ${branch}`);
    }
    for (const file of written) {
      printInfo(`Wrote ${file}`);
    }
    printSuccess('Pull complete');
  } catch (error) {
    spinner.fail('Pull failed');
    exitWithError(formatError(error));
  }
}
