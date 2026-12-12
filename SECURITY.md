# Security

## Reporting a vulnerability

Use GitHub’s private vulnerability reporting option under **Security** if available. Otherwise, open an issue
asking for a private reporting channel and keep the details private. Include the Wide Mode version, Desktop
version and steps to reproduce when you have a private channel. Remove conversation text and personal paths.

## What Wide Mode can change

Wide Mode registers CSS through the Desktop plugin API. Its layout rules affect parts of Desktop outside the
plugin’s own settings page. Other plugins can target the same elements, so overlapping styles can affect layout.
Use **Toggle Wide Mode** to remove the layout rules while keeping your preferences.

The plugin saves layout choices in Desktop’s global store. It does not read conversation text, run shell commands,
edit OpenCode configuration files or make network requests. As with other Desktop plugins, install only code
you trust. See the [layout contract](docs/contract.md) for the selectors and scope of changes.
