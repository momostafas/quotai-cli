function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Nested locale JSON → flat dot keys (e.g. `common.nav.home`). */
export function flattenTranslations(
  obj: Record<string, unknown>,
  prefix = '',
): Record<string, string> {
  const out: Record<string, string> = {};

  for (const [key, value] of Object.entries(obj)) {
    const dotKey = prefix ? `${prefix}.${key}` : key;

    if (typeof value === 'string') {
      out[dotKey] = value;
      continue;
    }

    if (isPlainObject(value)) {
      Object.assign(out, flattenTranslations(value, dotKey));
    }
  }

  return out;
}

/** Flat dot keys → nested JSON for locale files. */
export function unflattenTranslations(flat: Record<string, string>): Record<string, unknown> {
  const root: Record<string, unknown> = {};

  for (const [rawKey, rawValue] of Object.entries(flat)) {
    const key = rawKey.trim();
    if (!key) continue;

    const parts = key.split('.').filter(Boolean);
    if (parts.length === 0) continue;

    let current: Record<string, unknown> = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      const next = current[part];
      if (!isPlainObject(next)) {
        current[part] = {};
      }
      current = current[part] as Record<string, unknown>;
    }
    current[parts[parts.length - 1]] = rawValue;
  }

  return root;
}
