# Excalidraw local rendering reference

Use this reference with `@excalidraw/cli` version 0.3.0. Local rendering runs an installed browser headlessly with a temporary profile and needs no login, API key, MCP server, or canvas server.

## Prerequisites and setup

Check installed tools first:

```sh
node --version
excalidraw --version
```

You need Node.js 22 or newer, the official `@excalidraw/cli` 0.3.0 package (never substitute a different package named `excalidraw`), and an installed Chrome, Chromium, Edge, or Firefox browser. With user approval, install the pinned CLI:

```sh
npm install --global @excalidraw/cli@0.3.0
```

## Commands

All `--out` paths overwrite existing files. Convert a Mermaid file, such as the illustrative [project-structure.mmd](../examples/project-structure.mmd), to scene JSON, then render PNG or SVG:

```sh
excalidraw mermaid <input.mmd> --out <output.excalidraw>
excalidraw render <scene.excalidraw> --out <output.png> --scale 2
excalidraw render <scene.excalidraw> --out <output.svg>
```

Common `render` flags:

- `--out <path>` selects PNG or SVG from the file extension.
- `--scale 2` renders a higher-resolution PNG.
- `--transparent` removes the canvas background.
- `--theme dark` renders with dark-mode colors.
- `--browser-path <executable>` points the CLI to a browser when auto-detection fails.

## Fonts, images, and failures

- **Strict local fonts.** Pass `--fonts-url` pointing to a local copy of `@excalidraw/excalidraw@0.18.1`'s `dist/prod/` folder to prevent network font fetches. Otherwise some CJK fonts download on first use and cache locally.
- **Offline fallback glyphs.** Pass `--fonts-url none` to disable font downloads. Inspect wrapping and label widths after any font warning because fallback glyphs can change text metrics.
- **Inline image assets.** Store images inside the scene data. The local renderer does not fetch external image URLs or website embeds.
- **Render failures.** Treat a missing browser, parse error, nonzero exit, or unreadable output as a **blocker**, keeping the last accepted image intact until the cause is fixed.

## Upstream references

These commands target `@excalidraw/cli` 0.3.0. Check `excalidraw --help` before changing the pinned version.

- [Official CLI and prerequisites](https://github.com/excalidraw/cli/blob/d1e716f1aef2c2417772366b3869bbaee7b385c6/README.md)
- [Local rendering, limits, and fonts](https://github.com/excalidraw/cli/blob/d1e716f1aef2c2417772366b3869bbaee7b385c6/docs/rendering.md)
- [Mermaid conversion](https://github.com/excalidraw/cli/blob/d1e716f1aef2c2417772366b3869bbaee7b385c6/docs/mermaid.md)
