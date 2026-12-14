# Install the meettako MCP server

meettako is a remote MCP server. There is nothing to clone, build or install, and there is no API key.

- URL: `https://meettako.com/mcp`
- Transport: Streamable HTTP
- Sign-in: OAuth 2.1 with PKCE, in the user's browser

## Cline

1. Add this entry under `mcpServers` in Cline's MCP settings file, `cline_mcp_settings.json`. Keep any servers already there. Cline CLI keeps the file at `~/.cline/data/settings/cline_mcp_settings.json`.

   ```json
   {
     "mcpServers": {
       "meettako": {
         "type": "streamableHttp",
         "url": "https://meettako.com/mcp"
       }
     }
   }
   ```

   Use `streamableHttp` as the type. Cline does not accept `http`.

2. Ask the user to sign in. In Cline CLI the user runs `cline mcp`, picks `meettako` and chooses **Authorize OAuth**. A browser opens on meettako; the user signs in and approves the access. Never ask the user for a password or a token.

3. Check the connection by calling `channels_list`. It returns the user's social sets and channels and changes nothing.

## Other clients

Point the client at `https://meettako.com/mcp` with Streamable HTTP and let it run the OAuth sign-in. See the [README](./README.md) for Claude, Claude Code, Codex and Hermes Agent.
