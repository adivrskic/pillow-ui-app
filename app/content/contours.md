# Contours

The Contour component draws topographic relief: stacked sheets with soft edges, lit like everything else on the page.

## From a seed

A seed is any text or number. The same seed always draws the same contour, on the server and in the browser, so it can come from a name, an id or a date.

```tsx
import { Contour } from '@adivrskic/pillow';

<Contour seed={project.name} pattern="terrain" levels={6} />
```

For a new one each time, make a readable seed and keep it if people like what they see:

```tsx
import { randomSeed } from '@adivrskic/pillow/contour';

const seed = randomSeed(); // "pale-reef-418"
```

## Patterns

| Pattern | What it draws |
| --- | --- |
| `islands` | Separate rounded hills. Calm, and good behind text. |
| `terrain` | Open country that runs off every edge. |
| `ripples` | Rings around a point. |
| `ridges` | Nested chevrons, which are straight with `detail={0}`. |
| `dunes` | Long bands that run across. |
| `pebbles` | Small rounds in a loose grid. |

## From your own outline

Pass a closed outline as points from 0 to 1, and contours nest inside it. The [lab](/contours) lets you draw one and copies the points.

```tsx
const outline = [[0.2, 0.3], [0.5, 0.1], [0.8, 0.4], [0.7, 0.9], [0.3, 0.8]];

<Contour outline={outline} levels={6} mode="raised" />
```

## From a function

Any function of x and y can be the terrain. Both run from -1 to 1 along the shorter side. Keep the function outside the component, so the relief is only drawn once.

```tsx
const waves = (x, y) => Math.sin(x * 3) * Math.cos(y * 3);

<Contour field={waves} levels={7} />
```

## With content on top

Children sit above the relief. Keep text where it's calm, or fade one side out with a mask:

```css
.hero .pw-contour-art {
  mask-image: linear-gradient(100deg, transparent 30%, black 60%);
}
```

## Without React

The engine has no dependencies and no DOM. `createContour` gives the paths, and `createContourSvg` gives a finished file with its shadows in it, for emails, social images and static sites.

```ts
import { createContourSvg } from '@adivrskic/pillow/contour';

const svg = createContourSvg({ seed: 'annual report', pattern: 'ripples', base: '#efe4f6' });
```

On the command line:

```sh
npx @adivrskic/pillow contour --seed "annual report" --pattern ripples -o cover.svg
```

## Speed

Drawing takes a few milliseconds and happens once per set of props. Painting is the browser's work: each level is a layer with two shadows, so for something that covers the whole screen, stay under ten levels.
