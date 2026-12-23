# Standalone Vercel deployment

Import the electro-physiology Git repository as its own Vercel project. Use the repository root, the TanStack Start preset, Node 22.x (at least 22.22), the default npm install from `package-lock.json`, and `npm run build`. The `nitro()` Vite plugin and `vercel.json` generate a Vercel function and static assets. No biodigital-cmr checkout, EP package publication, registry secret, or raw dataset is required.

The three `@aartisr` packages are linked from `packages/` by npm workspaces. All 204 third-party HTTPS entries in the lockfile point to `registry.npmjs.org`. The project `.npmrc` selects that public registry for both default and scoped requests. `npm run verify:public-deploy` checks those contracts, and `prebuild` runs it automatically.

## Release checks

```sh
npm ci
npm run verify:public-deploy
npm test
npm run typecheck
NITRO_PRESET=vercel npm run build
```

Check direct visits to `/`, `/journey`, `/music`, `/emidec`, and `/lab`, along with `/research/ptbxl-records.json`. Confirm that the local file selectors for MUSIC, EMIDEC, and PTB-XL waveforms still work in a browser. A successful build alone does not verify these interactions.

## Data in the deployment

The 5.9 GB local `data/` tree and `artifacts/generated/` are Git-ignored and excluded from the deployable source. The site does ship the committed `public/research/ptbxl-records.json` (21,799 minimized, pseudonymized recording rows, about 4.3 MB) and smaller aggregate/model artifacts. The browser reads selected local waveform, MUSIC pilot, and EMIDEC case files without uploading them. Review the public record-level artifact before making the site public; removing it would require changing the ECG explorer.

## Verification limit

The Vercel preset build, tests, typechecks, and static dependency check pass locally. This machine cannot resolve `registry.npmjs.org`, so a fresh public-network `npm ci` and a live Vercel deployment still need to be observed in an environment with public npm access. Do not describe either as verified until they complete.

The current source tree contains no old registry host or installation instructions. Earlier Git commits still contain the former configuration. If the Git repository itself will become public, review its history and coordinate a clean-history release before changing repository visibility. That history does not enter the Vercel build output.
