# Getting started

Pillow UI is a set of neumorphic React components. They look like one soft material, lit by a single light.

## Install it

It needs React 18.2 or later and has no other dependencies.

```sh
npm install @adivrskic/pillow
```

Import the stylesheet once, in the file that starts your app:

```tsx
import '@adivrskic/pillow/styles.css';
```

Then import components wherever you need them:

```tsx
import { Button, Surface, Switch } from '@adivrskic/pillow';

export function Settings() {
  return (
    <Surface padding="lg">
      <Switch label="Reduce brightness at night" defaultChecked />
      <Button variant="solid">Save changes</Button>
    </Surface>
  );
}
```

## Give the page the same color

Soft shadows only read when a surface and the page behind it match. Put the class `pw-page` on the body, or wrap your app in a Theme:

```tsx
<body className="pw-page">{children}</body>
```

That class sets a background and a text color and nothing else. The stylesheet never touches bare elements such as `h1` or `input`.

## With Tailwind or cascade layers

If your own CSS is in cascade layers, import `layers.css` in place of `styles.css`. Then any rule of yours wins over the library's:

```css
@import "tailwindcss";
@import "@adivrskic/pillow/layers.css";
```

Keep `styles.css` if you have resets outside of layers, such as `a { color: inherit }`. Those would win over layered styles too.

## With a router

Buttons, cards, dock items and breadcrumbs take the link element of your router as `render`:

```tsx
<Button render={<Link to="/reports" />}>Open reports</Button>
```

## With server components

Everything renders on the server. Components that hold state carry their own `"use client"` line, so you can import them straight into a server component.

## Which browsers

The stylesheet uses relative colors, `light-dark()` and cascade layers, which Chrome and Edge 123, Safari 17.5 and Firefox 128 were the first to support together. Dialogs, menus and tooltips use the native dialog and popover.

## Next

- [Theming](/docs/theming) explains the base, the accent and the light.
- [Components](/components) shows all of them, with their props to play with.
- [AI tools](/docs/ai) connects your assistant, so it looks props up instead of guessing.
