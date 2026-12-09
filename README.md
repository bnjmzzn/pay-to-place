# pay-to-place

## Development

### 1. Setup GitHub Codespaces

`.devcontainer/devcontainer.json` already sets up the environment (Debian 13 trixie, Node 26, pnpm).

### 2. Check versions

```bash
grep PRETTY_NAME /etc/os-release
node -v
pnpm -v
```

Expected:

```
PRETTY_NAME="Debian GNU/Linux 13 (trixie)"
v26.15.0
12.0.0
```

### 3. Install dependencies

```bash
pnpm install --frozen-lockfile
```

Use `--frozen-lockfile` so everyone gets the exact versions in `pnpm-lock.yaml`.

### 4. Run the app

```bash
pnpm dev
```

Open the forwarded port 3000 when prompted. The page reloads automatically on save.