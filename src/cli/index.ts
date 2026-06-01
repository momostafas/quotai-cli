#!/usr/bin/env node

import { Command } from 'commander';
import pc from 'picocolors';
import { runInit } from './commands/init.js';
import { runPull } from './commands/pull.js';
import { runPush } from './commands/push.js';
import { formatError, printError } from '../lib/ui.js';

const program = new Command();

program
  .name('quotai')
  .description('Official Quotai CLI — push and pull translation files')
  .version('0.1.2');

program
  .command('init')
  .description('Create a quotai.json config in the current directory')
  .option('-f, --force', 'Overwrite an existing quotai.json')
  .action(async (options: { force?: boolean }) => {
    try {
      await runInit({ force: options.force });
    } catch (error) {
      printError(formatError(error));
      process.exit(1);
    }
  });

program
  .command('push')
  .description('Push base-locale keys from local JSON to Quotai')
  .option('-c, --config <path>', 'Path to quotai.json')
  .option(
    '-b, --branch <id>',
    'Branch id to push to (MongoDB id; defaults to main branch)',
  )
  .action(async (options: { config?: string; branch?: string }) => {
    try {
      await runPush(options);
    } catch (error) {
      printError(formatError(error));
      process.exit(1);
    }
  });

program
  .command('pull')
  .description('Pull all project locales from Quotai into local JSON files')
  .option('-c, --config <path>', 'Path to quotai.json')
  .option(
    '-b, --branch <id>',
    'Branch id to pull from (MongoDB id; defaults to main branch)',
  )
  .action(async (options: { config?: string; branch?: string }) => {
    try {
      await runPull(options);
    } catch (error) {
      printError(formatError(error));
      process.exit(1);
    }
  });

program.addHelpText(
  'after',
  `\n${pc.dim('Authentication: set QUOTAI_API_KEY (and optionally QUOTAI_BASE_URL).')}\n`,
);

program.parseAsync(process.argv).catch((error: unknown) => {
  printError(formatError(error));
  process.exit(1);
});
