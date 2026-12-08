# Development

```powershell
bun run check
```

`src/core` is pure (config, host selector table, CSS generator, preview arithmetic) and unit-tested; `src/gui.tsx` and
`src/gui/` are the Desktop settings page. Every host selector is in `src/core/host.ts`.

See also [qualification](qualification.md), the [release process](release.md) and the [roadmap](roadmap.md).
