# meettako agent

meettako is a social media scheduler. Your AI assistant connects to the meettako MCP server, reads your social sets and Library, and creates and schedules posts for TikTok, Instagram, Facebook, Threads, YouTube, LinkedIn, X, Bluesky and Pinterest. In meettako you can edit, move or unschedule any post before it goes out.

This repo holds the packaging for the meettako MCP server: client manifests, a skill and directory listing drafts. The server itself is not in this repo.

## The server

- URL: `https://meettako.com/mcp`
- Transport: Streamable HTTP
- Sign-in: OAuth 2.1 with PKCE, in your browser. There is no API key.

The server signs in clients in two ways. A client on its allowed list identifies itself with a Client ID Metadata Document. A client without one can register itself with dynamic client registration. The [quickstart](https://meettako.com/docs/quickstart) lists Claude, Claude Code, Codex and Hermes Agent as supported. ChatGPT is not supported yet.

## AI Agents & MCP

Point your MCP client at `https://meettako.com/mcp` with Streamable HTTP.

Sign-in works in Claude, Claude Code, Codex and Hermes Agent. To add meettako to Claude, open the [Connectors page](https://claude.ai/customize/connectors), select **Add**, then **Add custom connector**, and enter the URL.

Other clients can register themselves, but meettako has not tested sign-in from them. ChatGPT is not supported yet.

## OpenClaw

Add the server with the OpenClaw CLI:

```bash
openclaw mcp add meettako --url https://meettako.com/mcp --transport streamable-http
```

meettako has not tested sign-in from OpenClaw.

## Hermes Agent

Add the server and sign in:

```bash
hermes mcp add meettako --url https://meettako.com/mcp --auth oauth
```

Or add it to `~/.hermes/config.yaml`:

```yaml
mcp_servers:
  meettako:
    url: "https://meettako.com/mcp"
    auth: oauth
```

Sign in to meettako in the browser when it opens. To sign in again later, run `hermes mcp login meettako`. Hermes Agent is supported.

The source of a Hermes plugin is in [`hermes/`](./hermes).

## Claude Code

Install the plugin, which adds the server and the meettako skill:

```bash
claude plugin marketplace add kienhoang18/meettako-agent
claude plugin install meettako@meettako
```

Or add only the server:

```bash
claude mcp add --transport http meettako https://meettako.com/mcp
```

Then type `/mcp` in Claude Code, select `meettako`, and sign in from its menu. Claude Code is supported.

## Codex

Add the server and sign in:

```bash
codex mcp add meettako --url https://meettako.com/mcp && codex mcp login meettako
```

Or add it to `~/.codex/config.toml` and then run `codex mcp login meettako`:

```toml
[mcp_servers.meettako]
url = "https://meettako.com/mcp"
```

Sign in to meettako in the browser when it opens. Codex is supported. The Codex app, the Codex CLI and the Codex IDE extension share this setting.

## Gemini CLI

Install the extension, which adds the server and the meettako skill:

```bash
gemini extensions install https://github.com/kienhoang18/meettako-agent
```

Then type `/mcp auth meettako` in Gemini CLI and sign in to meettako in the browser when it opens. The manifest is [`gemini-extension.json`](./gemini-extension.json).

meettako has not tested sign-in from Gemini CLI.

## Grok Build

Add the server to `~/.cursor/mcp.json` for every project, or to `.cursor/mcp.json` for one project:

```json
{
  "mcpServers": {
    "meettako": { "url": "https://meettako.com/mcp" }
  }
}
```

The plugin manifest is [`.cursor-plugin/plugin.json`](./.cursor-plugin/plugin.json).

meettako has not tested sign-in from Grok Build.

## Cline

Add meettako to Cline's MCP settings with the type `streamableHttp` and the URL `https://meettako.com/mcp`, then sign in. In Cline CLI run `cline mcp`, pick `meettako` and choose **Authorize OAuth**. [`llms-install.md`](./llms-install.md) has the steps Cline follows when it installs the server itself.

## Windsurf

The server URL is `https://meettako.com/mcp`. The current Windsurf docs did not confirm the config file and keys for a remote server, so this section gives only the URL.

Sign-in from Windsurf is not available yet.

## Agent Skill

Install the skill from this repo with the `skills` CLI:

```bash
npx skills add kienhoang18/meettako-agent
```

Or copy [`skills/meettako/`](./skills/meettako) into your agent's skills folder.

The skill only calls the meettako MCP tools. It does not sign in and holds no key. Your agent needs the meettako server at `https://meettako.com/mcp` already connected and signed in. Claude, Claude Code, Codex and Hermes Agent are supported. Other agents can register themselves, but meettako has not tested sign-in from them.

## Tools

The server has eight tools.

| Tool | Title | Read-only | Destructive | Idempotent | Open world |
| --- | --- | --- | --- | --- | --- |
| `channels_list` | List my channels | Yes | No | Yes | No |
| `media_list` | List my media | Yes | No | Yes | No |
| `posts_list` | List my posts | Yes | No | Yes | No |
| `posts_get` | Get a post | Yes | No | Yes | No |
| `media_upload` | Add images or a video to my Library | No | No | Yes | Yes |
| `posts_create` | Create and schedule posts | No | No | Yes | No |
| `posts_update` | Change posts' slides, media, schedule, captions, threads or tags | No | No | Yes | No |
| `posts_delete` | Delete posts | No | Yes | Yes | No |

A write happens when the call returns. Nothing waits for your approval in meettako, so tell your assistant what you want before it acts. See [MCP tools](https://meettako.com/docs/mcp-tools).

## What is in this repo

| Path | What it is |
| --- | --- |
| `skills/meettako/SKILL.md` | The meettako skill |
| `.claude-plugin/`, `.mcp.json` | Claude Code plugin, marketplace and server config |
| `.cursor-plugin/plugin.json` | Grok Build plugin manifest |
| `gemini-extension.json` | Gemini CLI extension manifest |
| `logo.png` | Logo for plugin listings |
| `server.json` | Entry for the official MCP Registry |
| `llms-install.md` | Install steps for Cline and other agents |
| `glama.json` | Glama maintainers |
| `hermes/` | Hermes Agent plugin |
| `chatgpt/` | ChatGPT plugin source. Draft, not submitted. |
| `docker/mcp-catalog/servers/meettako/` | Docker MCP Catalog entry. Draft, not submitted. |
| `listings/listing-draft.md` | Listing copy draft |

## Links

- [meettako](https://meettako.com)
- [Quickstart](https://meettako.com/docs/quickstart)
- [MCP tools](https://meettako.com/docs/mcp-tools)
- [Privacy policy](https://meettako.com/privacy)
- [Terms](https://meettako.com/terms)

## License

MIT
