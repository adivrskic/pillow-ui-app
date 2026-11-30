# Accessibility

Neumorphism has a reputation for being hard to see. These are the decisions that keep it usable.

## Contrast

Text holds at least 4.5:1 against its surface in every preset, and quiet text does too, even inside a pressed area. Marks people have to find, such as the outline of an unchecked box and the ring on a switch, hold 3:1.

Shadows alone never carry meaning. A pressed toggle also changes color, a switch has a mark that fills in, an alert names its kind, and the current item in a list carries a weight and a color.

The [studio](/studio) shows every ratio while you pick colors, and `createTheme` gives them to your tests.

## For people who need more

- With `prefers-contrast: more`, every surface gets a drawn outline and quiet text becomes full-strength text.
- `<Theme contrast="high">` does the same, so you can offer it as a setting.
- With forced colors (Windows high contrast), controls fall back to system borders.
- With `prefers-reduced-motion`, transitions stop and endless ones slow down.

## Keyboard

Everything works without a pointer, and focus is always drawn as a 2 pixel outline. Each component's page lists its keys. Wherever the browser has a native element, that's what is used: checkboxes, radio buttons, ranges, selects, details and dialogs.

## Touch

Targets are at least 24 pixels, and on touch screens small and medium controls grow to 44.

## What you have to do

- Give every field a label, and every IconButton a `label`.
- Set `headingLevel` on cards so the page's outline stays in order.
- Don't put raised components on a background of another color. Wrap that area in a Theme.
- Don't put anything essential in a Tooltip, since touch screens have no hover.

## How it's tested

Every example on this site is rendered on the server, hydrated, and checked with axe in the test suite. Color contrast is checked in the theme tests, because it depends on the base you choose. Automated checks find some problems and not others, so if something doesn't work with your setup, please open an issue.
