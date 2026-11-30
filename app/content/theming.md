# Theming

Seven properties decide how everything looks, and two of them do most of the work: the base colors the material, and the light turns every shadow.

## The properties

| Property | Default | What it does |
| --- | --- | --- |
| `--pw-base` | `#e4ddf7` | The surface color. Every shadow, highlight and text color is derived from it. |
| `--pw-accent` | `#6a41d8` | Primary actions and selected states. |
| `--pw-light` | `-45deg` | Where the light comes from. 0deg is above and 90deg is the right. |
| `--pw-depth` | `1` | How far things rise. 0 is flat and 2 is exaggerated. |
| `--pw-soft` | `1` | How blurred the shadows are. |
| `--pw-intensity` | `1` | How strongly light and shade stand out from the base. |
| `--pw-radius` | `16px` | The corner radius that the others are scaled from. |

The [studio](/studio) changes all of them at once and gives you the CSS.

## For the whole app

Set them on the root, after the stylesheet:

```css
:root {
  color-scheme: light;
  --pw-base: #efe4f6;
  --pw-accent: #8a3bb8;
}
```

With no base of your own, the app follows the visitor's light or dark setting. To let them choose, set `data-pw-scheme="light"` or `"dark"` on the root element.

## For one part of the page

Wrap it in a Theme. Themes nest, and an inner one inherits what it doesn't set:

```tsx
import { Theme } from '@adivrskic/pillow';

<Theme base="#28233f" accent="#b8a0ff">
  <Player />
</Theme>
```

Without React, any element with a `data-pillow` attribute works the same way:

```css
.player {
  --pw-base: #28233f;
}
```

## How the colors are worked out

The base is taken apart into lightness, chroma and hue in OKLCH. Shade is the same color darker and a little richer, shine is the same color lighter, and text flips between dark and pale when the lightness passes 0.6. That's why any base works, with one exception: a mid-tone leaves no room for either dark or pale text, and the studio warns about it.

## Checking a theme

The same math is available as a function, so a theme can be tested before it ships:

```ts
import { createTheme } from '@adivrskic/pillow/theme';

const theme = createTheme({ base: '#efe4f6', accent: '#8a3bb8' });

theme.pass;   // true when every pair holds WCAG AA
theme.checks; // each pair with its ratio
theme.css;    // what to paste
```

On the command line, `npx @adivrskic/pillow theme --base "#efe4f6"` prints the same and fails when a check does, which suits a build step.

## Moving the light

`--pw-light` is a registered angle, so it can be animated or set from a pointer. Keep one light for the whole page: two directions at once look like a mistake.

```css
:root {
  transition: --pw-light 600ms ease;
}
```
