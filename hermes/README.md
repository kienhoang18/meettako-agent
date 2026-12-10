# meettako plugin for Hermes Agent

This folder is the meettako plugin for Hermes Agent. It has `plugin.json`, `mcp.json` and one skill in [`skills/meettako/`](./skills/meettako). It points Hermes at the meettako MCP server at `https://meettako.com/mcp`.

## Sign in

Hermes Agent is on the meettako server's allowed list. Add the server with OAuth:

```bash
hermes mcp add meettako --url https://meettako.com/mcp --auth oauth
```

Sign in to meettako in the browser when it opens. To sign in again later, run `hermes mcp login meettako`. See the [quickstart](https://meettako.com/docs/quickstart).

## What the plugin does

- `mcp.json` adds the server `meettako` with Streamable HTTP at `https://meettako.com/mcp`. It holds no client ID, token or key.
- `plugin.json` marks the server `untrusted`, so Hermes asks before it calls a tool that the server does not mark read-only.
- `skills/meettako/SKILL.md` tells the agent how to use the eight meettako tools. It is a copy of [`skills/meettako/SKILL.md`](../skills/meettako/SKILL.md) at the repo root.

## Links

- [meettako](https://meettako.com)
- [MCP tools](https://meettako.com/docs/mcp-tools)
- [Privacy policy](https://meettako.com/privacy)
