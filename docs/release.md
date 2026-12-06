# Publishing 1.0.0

| Item | Value |
| --- | --- |
| Package | `@pixelqubed/opencode-wide-mode`, not yet on npm |
| Version | `1.0.0`, published under `latest` |
| Tarball | `pixelqubed-opencode-wide-mode-1.0.0.tgz`, made by `scripts/pack.mjs` (21 files) |
| SHA-256 | `38a995d0c20398ae386b13f3934ee3b7182bb9897568dd8fa25bee75a31b96d4`, from the Linux qualify run and equal to the Windows pack |
| Evidence | [Release checks for 1.0.0](qualification.md#release-checks-for-100-6-december-2026) |

## How the workflow publishes

`.github/workflows/publish.yml` starts only by hand. It has two jobs:

| Job | Runs | Rights | Does |
| --- | --- | --- | --- |
| `qualify` | every dispatch, any branch | `contents: read` | `npm ci --ignore-scripts`, an esbuild binary check, `bun run check`, a check that the Linux build reproduces the committed `dist/` bundle byte for byte, `npm audit --omit=dev`, `scripts/pack.mjs`, `scripts/verify-pack.mjs`, and a check that the version is not on npm yet. Uploads the tarball. |
| `publish` | only with **publish** ticked, only on `main` | `id-token: write`, environment `npm-publish` | Downloads the qualified tarball, checks its SHA-256, and runs `npm publish --access public --ignore-scripts` with the dist-tag `verify-pack` chose (`latest` for a version without a hyphen, `next` for a pre-release). It never checks out or runs repository code. |

`.github/workflows/ci.yml` runs the Linux checks on every pull request and every push to `main`.

## Before the first publish (owner, on npm)

npm trusted publishing is set up per package, on npmjs.com or with `npm trust`, and the package must be able to receive it. The first publish of a new package needs the owner's own npm login:

```powershell
npm login
```

Either of these then works:

1. Publish the verified tarball once by hand, then configure trusted publishing for `PixelQubed/opencode-wide-mode`, workflow `publish.yml`, environment `npm-publish`, and use the workflow from then on:

   ```powershell
   npm publish ./release/pixelqubed-opencode-wide-mode-1.0.0.tgz --access public --ignore-scripts
   ```

2. Configure the trusted publisher first if npm allows it for a package that does not exist yet, then run the workflow:

   ```powershell
   gh workflow run publish.yml --ref main -f publish=true -f sha256=38a995d0c20398ae386b13f3934ee3b7182bb9897568dd8fa25bee75a31b96d4
   ```

The names `PixelQubed/opencode-wide-mode`, `publish.yml` and `npm-publish` must not change after trusted publishing is configured.

## After publishing

```powershell
npm view @pixelqubed/opencode-wide-mode@1.0.0 dist.integrity dist-tags --prefer-online
```

`latest` must read `1.0.0`. If something is wrong: `npm deprecate @pixelqubed/opencode-wide-mode@1.0.0 "<reason>"`. `npm unpublish` is possible only within 72 hours, and a version number can never be reused.
