# Changelog

What changed in each version of Pillow UI, from the newest to the first release.

## 2.0.0

A rewrite.

- 39 components, up from 13. New ones include Contour, Dial, Ring, Meter, Slider, Dock, Tabs, Dialog, Menu, CommandMenu and Theme.
- One base color and one light angle draw every shadow, in light and dark.
- A contour engine that draws relief from a seed, an outline, a function or a preset.
- An MCP server, a command line, an agent skill, and the documentation as Markdown and JSON.
- No runtime dependencies, and React is no longer bundled. The whole library is 62 KB minified, where version 1 was 72 KB with a third of the components.
- Works with server rendering and server components.
- Every component works from the keyboard and passes automated accessibility checks.
- Fixed: Switch never called `onChange`, TextField never called `onTextChange`, Toast never went away, Button crashed without `onClick`, and IconButton and the close icons were not buttons.
- Fixed: importing the library hid every checkbox on the page and restyled all headings, links and buttons.
- Fixed: a missing color was read as a hex value, which drew shadows in a color nobody chose.
- Removed: Container, which is now Surface.

## 1.7.0

December 2023

- Uses CSS modules for styling.

## 1.6.0

December 2023

- Adds Icon Button, Shape, Switch and Toast.

## 1.5.0

November 2023

- Rework of all components.
- Neumorphic styles work on any background color.

## 1.3.0

February 2023

- First versions of 9 components.

## 1.0.0

February 2023

- First release.
