# Publishing quotai-cli to npm

CI failed with **`ENEEDAUTH`** because GitHub had no npm credentials. Fix it once using the steps below.

## Step 1 — First publish (local, one time)

npm requires the **first** publish from your machine with 2FA:

```bash
cd cli
npm run build
npm publish --access public --otp=YOUR_6_DIGIT_CODE
```

Use the code from your authenticator app. You must be logged in as the `quotai` npm user (`npm whoami`).

## Step 2 — Enable trusted publishing (no more tokens in CI)

After the package exists on npm:

1. Open [npmjs.com/package/quotai-cli](https://www.npmjs.com/package/quotai-cli) → **Settings**
2. **Trusted Publisher** → **GitHub Actions**
3. Set exactly:
   - **Organization or user:** `momostafas`
   - **Repository:** `quotai-cli`
   - **Workflow filename:** `publish.yml`
   - **Environment:** *(leave blank)*

4. Save

Future releases publish from CI using OIDC — **no `NPM_TOKEN` secret needed**.

## Step 3 — Release from CI

```bash
git tag v0.1.2
git push origin v0.1.2
```

Or run **Actions → Publish to npm → Run workflow**.

## Alternative — NPM_TOKEN secret

If you prefer a classic automation token instead of OIDC:

```bash
# Create token at https://www.npmjs.com/settings/quotai/tokens (Automation type)
gh secret set NPM_TOKEN --repo momostafas/quotai-cli
```

Then add this to the publish workflow step:

```yaml
env:
  NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

and use `registry-url: https://registry.npmjs.org` in `setup-node`.

**Do not** use both OIDC and `NODE_AUTH_TOKEN` at the same time — OIDC publishes fail if a dummy token is injected.
