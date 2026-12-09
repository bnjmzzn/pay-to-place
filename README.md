# pay-to-place

## Development

### 1. Setup GitHub Codespaces

`.devcontainer/devcontainer.json` already sets up the environment (Node 26).

### 2. Check versions

```bash
node -v
npm -v
```

Expected:

```
v26.14.0
11.21.3
```

### 3. Install dependencies

```bash
npm ci
```

Use `npm ci` instead of `npm install` so everyone gets the exact versions in `package-lock.json`.

### 4. Run the app

```bash
npm run dev
```

Open the forwarded port 3000 when prompted. The page reloads automatically on save.