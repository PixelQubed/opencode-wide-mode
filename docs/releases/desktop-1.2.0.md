# Desktop and terminal qualification for @pixelqubed/opencode-wide-mode 1.2.0

## Windows Desktop 2.5.1

All four packed candidates ran together in a disposable, signed-out profile on 13 December 2026.
Configurator 1.1.0, Status Bar 1.2.0, Wide Mode 1.2.0 and Extension Manager 1.3.0 activated.
At a viewport width of 1,610 CSS pixels, Plugin manager measured 957.1 CSS pixels with Wide Mode, 728 when disabled and 957.1 after reactivation.

The Desktop bundle matched the previous stable release byte for byte. Only `package.json`
changed in the Desktop and companion input set. The [previous Desktop checks](desktop-1.1.0.md)
remain applicable to unchanged controls and companion contracts.

PixelQubed authorised this release subject to successful preview and verification.
This record combines the earlier maintainer review with automated checks of the new packages.

## Terminal and service checks

The Home composer responded to terminal resizing at 65% width. Standalone controls and Configurator used the same preference. Restart and group reset passed.
Combined Windows terminal runs used OpenCode 2.5.1 and 2.4.5 in opposite plugin orders with synthetic readings.
Fresh installation and upgrade from 1.1.0 passed on OpenCode services 2.4.4 and 2.5.1.

## Local qualification inputs

- Source `8770c74afa65bc079061abe635b706aa51f814fa`
- Desktop and companion inputs (SHA-256) `d82e4c540ee0af45499b57928ada511c04f64bc2a8a3f3ec94e4af0d0e219ab9`
- Local archive (SHA-256) `696b4a51253b892de50fea4399350b4964279f03b1730164dfb383d432190e20`

The protected workflow builds, verifies and attests the release archive at the merge commit.
