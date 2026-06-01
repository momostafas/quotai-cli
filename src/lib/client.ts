import { QuotaiClient } from 'quotai-sdk';
import type { QuotaiConfig } from './types.js';

export function readApiKey(): string {
  const value = process.env.QUOTAI_API_KEY?.trim();
  if (!value) {
    throw new Error(
      'QUOTAI_API_KEY is not set.\n\n' +
        'Create an API key in Quotai → Project → Settings, then run:\n\n' +
        '  export QUOTAI_API_KEY=qk_your_key_here\n',
    );
  }
  return value;
}

export function createClient(config: QuotaiConfig, branch?: string): QuotaiClient {
  const apiKey = readApiKey();
  const baseUrl =
    config.baseUrl?.trim() ||
    process.env.QUOTAI_BASE_URL?.trim() ||
    'https://quotai.net';

  return new QuotaiClient({
    apiKey,
    baseUrl,
    branch: branch ?? config.branchId,
    cacheTTL: 0,
  });
}

export async function assertProjectMatch(
  client: QuotaiClient,
  projectId: string,
): Promise<void> {
  const info = await client.getProjectInfo();
  if (String(info.project_id) !== projectId) {
    throw new Error('Quotai API key does not match the configured project.');
  }
}
