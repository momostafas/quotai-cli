# quotai-cli

Official command-line tool for [Quotai](https://quotai.net) — push local translation keys to the cloud and pull localized JSON files into your repo or CI pipeline.

## Requirements

- Node.js **18+**
- A Quotai project **API key** (`qk_…`)

## Install

### npm (recommended)

```bash
npm install -g quotai-cli
```

Then run `quotai --help` from any directory.

### From source (development)

```bash
git clone https://github.com/momostafas/quotai-cli.git
cd quotai-cli
npm install
npm run build
npm link
```

## Authentication

```bash
export QUOTAI_API_KEY=qk_your_key_here
# optional:
export QUOTAI_BASE_URL=https://quotai.net
```

## Configuration

Run `quotai init` to create `quotai.json`:

```json
{
  "projectId": "your_mongodb_project_id",
  "translationsPath": "./locales/{locale}.json",
  "baseLocale": "en"
}
```

| Field | Description |
|-------|-------------|
| `projectId` | Quotai project id (validated against your API key) |
| `translationsPath` | Path template; must include `{locale}` |
| `baseLocale` | Source locale file used by `quotai push` |
| `baseUrl` | Optional API origin (default `https://quotai.net`) |
| `branchId` | Optional default branch MongoDB id |

## Commands

### `quotai init`

Interactively creates `quotai.json` in the current directory.

```bash
quotai init
quotai init --force
```

### `quotai push`

Reads `./locales/en.json` (or your `baseLocale`), flattens nested keys to dot notation, and creates missing keys on Quotai via `POST /api/public/keys`.

```bash
quotai push
quotai push --branch 674abc123def456789012345
```

### `quotai pull`

Fetches all project locales and writes nested JSON files according to `translationsPath`.

```bash
quotai pull
quotai pull --branch 674abc123def456789012345
```

## CI example

```yaml
- run: npm install -g quotai-cli
- run: quotai pull
  env:
    QUOTAI_API_KEY: ${{ secrets.QUOTAI_API_KEY }}
```

## Development

```bash
git clone https://github.com/momostafas/quotai-cli.git
cd quotai-cli
npm install
npm run build
npm link
node bin/quotai.js --help
```

### Publish to npm (maintainers)

1. Create an **Automation** token at [npmjs.com → Access Tokens](https://www.npmjs.com/settings/quotai/tokens).
2. Add it to GitHub:

   ```bash
   gh secret set NPM_TOKEN --repo momostafas/quotai-cli
   ```

3. Tag a release (CI publishes on tag push):

   ```bash
   git tag v0.1.1 && git push origin v0.1.1
   ```

   Or run **Publish to npm** manually from the Actions tab.

Local publish (requires 2FA OTP):

```bash
npm publish --access public --otp=YOUR_6_DIGIT_CODE
```

## License

MIT
