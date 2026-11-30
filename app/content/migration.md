# Migration

Version 2 is a rewrite of every component. Most of the work is renaming props, and the checker finds what's left to change.

## Let the checker find it

```sh
npx @adivrskic/pillow check src/App.tsx src/pages/Home.tsx
```

It lists each line that uses something from version 1 with what to write in its place. An assistant connected to the [MCP server](/docs/ai) can do the same and make the changes: ask it to use the prompt `migrate_from_v1`.

## Import the stylesheet

Components no longer inject their own CSS. Import it once:

```tsx
import '@adivrskic/pillow/styles.css';
```

This also ends two side effects of version 1: it restyled every heading, paragraph, link and button on the page, and it hid every checkbox, including yours.

## Colors move to the theme

Components no longer take `bgColor` and `textColor`. Set the base once, for the app or for a part of it:

```tsx
<Theme base="#e2e9f7" accent="#4a3fd0">
  <App />
</Theme>
```

## What changed

{{migration}}

## Build tools

The package is ES modules only, and no longer asks for webpack. React is no longer bundled into it, which made version 1 carry a second copy of React into every app. Node 20 or later is needed for the command line and the MCP server.
