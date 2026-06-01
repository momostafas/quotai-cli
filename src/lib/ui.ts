import pc from 'picocolors';

export function printSuccess(message: string): void {
  console.log(`${pc.green('✔')} ${message}`);
}

export function printError(message: string): void {
  console.error(`${pc.red('✖')} ${message}`);
}

export function printInfo(message: string): void {
  console.log(`${pc.cyan('ℹ')} ${message}`);
}

export function printWarn(message: string): void {
  console.warn(`${pc.yellow('⚠')} ${message}`);
}

export function exitWithError(message: string, code = 1): never {
  printError(message);
  process.exit(code);
}

export function formatError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return String(error);
}
