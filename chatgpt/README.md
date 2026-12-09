# ChatGPT plugin source (draft)

This folder is a draft of the meettako plugin for ChatGPT. ChatGPT is not supported yet, so do not submit this plugin.

The plugin is `plugin.json`, `mcp.json` and `assets/logo.png`. `mcp.json` points at `https://meettako.com/mcp` and is set up for OAuth through a Client ID Metadata Document (`client.mode` is `cimd`). It holds no client ID, token or key.

Before a submission, the plugin still needs these items:

- `developerName` and `category` in `plugin.json`, from a verified OpenAI developer identity and the dashboard.
- A domain verification token served at `https://meettako.com/.well-known/openai-apps-challenge`.
- A test account and review test cases.
- A decision that ChatGPT is supported, and a sign-in test from ChatGPT.
