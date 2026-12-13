# Desktop and terminal qualification for @pixelqubed/opencode-wide-mode 1.2.1

## Windows Desktop 2.5.1

All four packed candidates ran together in a disposable, signed-out profile on 13 December 2026.
Configurator 1.1.1, Status Bar 1.2.1, Wide Mode 1.2.1 and Extension Manager 1.3.1 activated.
With a 1,610 CSS pixel viewport, Plugin manager measured 957.1 CSS pixels across with Wide Mode active, 728 after disabling it and 957.1 after reactivation.

Only `package.json` changed in the Desktop and companion input set. The new description and search
keyword identify terminal support. Comparing the candidate with the published 1.2.0 archive
showed identical file lists and 21 byte-identical files, including every
runtime file. Only the README, changelog and package metadata differed.

PixelQubed authorised the documentation release. These automated checks supplement the
[previous native qualification](desktop-1.2.0.md) for unchanged Desktop and terminal behaviour.

## Terminal and service checks

The new screenshot comes from an isolated OpenCode 2.5.1 terminal on Windows using the published
plugins with demonstration data. The previous terminal checks apply to these identical runtime files.

Fresh installation and upgrade from 1.2.0 passed on OpenCode services 2.4.4 and 2.5.1.

## Local qualification inputs

- Tested source `6234ec374347e215d84e3e0b3491a8dae9b4e443`
- Identical tree on main `1c13856c69d99b59178329a580828f8c35acd8a4`
- Desktop and companion inputs (SHA-256) `d8464bb03956d9d2e66361e83fa1a4e47d50be0b51f297722d334703855afbb2`
- Local archive (SHA-256) `4f94de3e5924276bc0a9f67d46450e134754da38a4ae76e694f53aec86da366e`

The protected workflow builds, verifies and attests the release archive at the merge commit.
