# Desktop qualification for @pixelqubed/opencode-wide-mode 1.1.0

PixelQubed reviewed and accepted these results on 12 December 2026.

## Test environment

All four packed candidates loaded together in an isolated, signed-out OpenCode Desktop 2.5.1 profile on Windows 11 build 26200 at 125% display scaling. The session used Configurator 1.0.1, Wide Mode 1.1.0, Status Bar 1.1.3 and Extension Manager 1.2.0. No model sessions were created.

At 40% width with a 300 px margin the content measured 320 CSS px at window widths of 1920, 1280 and 1024 px. The minimum-width hint appeared. At 960 px the host controlled the layout at 656 px with no hint. Confirming Reset restored 1204.8 px at 1920 px. Off restored the host width of 728 px in Extension Manager.

Fresh installation and upgrade from the previous stable package passed on OpenCode services 2.4.4 and 2.5.1. Native UI checks covered Desktop 2.5.1 only.

## Tested inputs

- Merged source `c5da245ba715fb0fc9b06f14572e5d196a3f7778`
- Desktop and companion inputs (SHA-256) `29e0c961aa052095f94f76242355c92a1d588e1a184aba70fafd9f90dd9b4c0d`
- Local qualification archive (SHA-256) `048cdfd8c1dae96ef544f243ef8805a456b8d3515c164f18922fa70e5fb2ce06`

The release workflow builds and attests its own archive from the release commit.
