# AI tools

Pillow UI describes itself in a form that assistants can read, so they look props up instead of guessing and can check what they wrote.

## The MCP server

It runs on your computer with nothing to configure. For Claude Code:

```sh
claude mcp add pillow-ui -- npx -y @adivrskic/pillow mcp
```

For Cursor, VS Code, Windsurf and others, add it to their MCP settings:

```json
{
  "mcpServers": {
    "pillow-ui": {
      "command": "npx",
      "args": ["-y", "@adivrskic/pillow", "mcp"]
    }
  }
}
```

Assistants that connect to a remote server can use this address, with no sign-in:

```sh
https://pillow-ui.netlify.app/mcp
```

Or let it set your project up. This adds the server to `.mcp.json` and the skill to `.claude/skills`, and leaves anything that's already there alone:

```sh
npx @adivrskic/pillow init
```

## What it can do

| Tool | What it does |
| --- | --- |
| `get_started` | How to install it, the theme properties and the rules that keep screens looking right. |
| `list_components` | Every component with one sentence on what it's for. |
| `get_component` | Props, types, defaults, examples and accessibility notes for one component. |
| `search_docs` | Finds components, props and examples, and forgives small typos. |
| `create_theme` | A theme from a base color, with every contrast ratio checked. |
| `create_contour` | Relief from a seed, a preset or an outline, as JSX or SVG. |
| `check_usage` | Finds props that don't exist, values that aren't allowed and leftovers from version 1. |
| `get_migration` | The table of changes from version 1. |

It also offers the documentation as resources, with completion for component names, and two prompts: `build_screen` and `migrate_from_v1`.

In assistants that support MCP Apps, themes and contours come with a preview beside the answer.

## What it doesn't do

Every tool is read-only. The server stores nothing, fetches nothing, and has no accounts. Code sent to `check_usage` is read as text and never run. Run it locally and your code stays on your computer.

## Which protocol

It speaks the stateless protocol from 2026-07-28 and the earlier ones that begin with `initialize`, over stdio and Streamable HTTP, so current and older clients both work.

## Files to read

| Address | What's there |
| --- | --- |
| [/llms.txt](/llms.txt) | An index of every page, following llmstxt.org. |
| [/llms-full.txt](/llms-full.txt) | All of the documentation in one file. |
| [/manifest.json](/manifest.json) | Every component, prop and example as data. |
| `/components/button.md` | Any component's page as Markdown. Add `.md` to its address. |
| `/docs/theming.md` | The same for guides. |

Every component page has a button that copies it as Markdown, and every playground has one that copies a prompt with the code you've set up.

## The skill

The package comes with an agent skill at `skills/pillow-ui/SKILL.md`. It tells an agent when to use the library and the rules that keep a neumorphic screen from falling apart. `npx @adivrskic/pillow init` copies it into your project.

## In the browser

This site registers a few tools with browsers that support WebMCP, so an assistant working in the page can search the docs, restyle the site and draw contours. They do nothing a visitor couldn't do here.

## In your own code

The same data and the same server are exported, so you can put them behind your own tools:

```ts
import { manifest, checkUsage, findComponent } from '@adivrskic/pillow/ai';
import { createPillowMcp } from '@adivrskic/pillow/mcp';

const mcp = createPillowMcp({ origins: ['https://example.com'] });

export default { fetch: (request: Request) => mcp.handle(request) };
```

## On the command line

```sh
npx @adivrskic/pillow docs dial
npx @adivrskic/pillow check src/App.tsx
npx @adivrskic/pillow theme --base "#efe4f6" --accent "#8a3bb8"
npx @adivrskic/pillow contour --seed "pale-reef-418" -o hero.svg
```
