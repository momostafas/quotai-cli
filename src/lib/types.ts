export interface QuotaiConfig {
  projectId: string;
  translationsPath: string;
  baseLocale: string;
  /** API origin. Defaults to https://quotai.net */
  baseUrl?: string;
  /** Default branch MongoDB id (main branch when omitted). */
  branchId?: string;
}

export const DEFAULT_CONFIG: QuotaiConfig = {
  projectId: '',
  translationsPath: './locales/{locale}.json',
  baseLocale: 'en',
};

export const CONFIG_FILENAME = 'quotai.json';
