# Publishing 1.0.2

| Item | Value |
| --- | --- |
| Package | `@pixelqubed/opencode-wide-mode`; 1.0.0 and 1.0.1 are already on npm |
| Version | `1.0.2`, a patch release: published by hand under `latest` |
| Tarball | `pixelqubed-opencode-wide-mode-1.0.2.tgz`, made by `scripts/pack.mjs` |
| SHA-256 | In `release/pixelqubed-opencode-wide-mode-1.0.2.tgz.sha256` after `node scripts/pack.mjs`. Publishing by hand publishes that file, so its hash is the one to note. |
| Evidence | [Fixes after 1.0.1](qualification.md#fixes-after-101-7-december-2026), measured in the real Desktop; the default stylesheet is unchanged from 1.0.0 and 1.0.1, whose [release checks](qualification.md#release-checks-for-100-6-december-2026) still apply |

## Publishing by hand

npm trusted publishing is not verified yet, so the workflow's `publish` job is not used. `publish.yml` can still be
dispatched with **publish** unticked to qualify the revision on Linux, and `ci.yml` runs the Linux checks on every pull
request and push to `main`.

1. Pack the tagged commit (it needs `bun run check` to have passed on it) and note the hash:

   ```powershell
   node scripts/pack.mjs v1.0.2
   ```

2. Log in to npm as the package owner, then publish the tarball:

   ```powershell
   npm login
   ```

   ```powershell
   npm publish ./release/pixelqubed-opencode-wide-mode-1.0.2.tgz --access public --ignore-scripts
   ```

When trusted publishing is verified for `PixelQubed/opencode-wide-mode`, workflow `publish.yml`, environment
`npm-publish`, the workflow can be used instead. Those names must not change.

## After publishing

```powershell
npm view @pixelqubed/opencode-wide-mode@1.0.2 dist.integrity dist-tags --prefer-online
```

`latest` must read `1.0.2`. If something is wrong: `npm deprecate @pixelqubed/opencode-wide-mode@1.0.2 "<reason>"`. `npm unpublish` is possible only within 72 hours, and a version number can never be reused.
