# n8n-nodes-meettako

This package adds Meettako to [n8n](https://n8n.io/). Meettako schedules and publishes posts to TikTok, Instagram, Facebook, Threads, YouTube, LinkedIn, X, Bluesky, and Pinterest.

The package has two nodes:

- **Meettako** lists your social sets and finds posts by caption.
- **Meettako Trigger** starts a workflow when a post is scheduled or published.

## Operations

| Node             | Resource or event  | What it does                                                                                   | Meettako API call                                                                    |
| ---------------- | ------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Meettako         | Social Set → List  | Returns one item for each social set, with its channels.                                       | `GET /api/v1/profiles`                                                               |
| Meettako         | Post → Find        | Returns up to 100 posts in a social set whose caption contains a text. The match ignores case. | `GET /api/v1/slideshows?profileId=…&search=…&pageSize=…`                             |
| Meettako Trigger | New Scheduled Post | Emits each post that gets a time to go out.                                                    | `GET /api/v1/slideshows?profileId=…&status=scheduled&sort=created_desc&pageSize=100` |
| Meettako Trigger | New Published Post | Emits each post that went out on at least one channel.                                         | `GET /api/v1/slideshows?profileId=…&status=posted&sort=posted_desc&pageSize=100`     |

Every **Social Set** field lists your social sets by name. The description under each name shows the channels that new posts go to.

Each post item has the post `id`, `caption`, `status`, `createdAt`, `updatedAt`, and `scheduledAt`. It also has a `channels` list, where each channel has its `platform`, `status`, `postedAt`, and `postUrl`.

## Install

This version supports n8n Cloud only. You need n8n 2.27.0 or later. Older versions do not send the `resource` parameter that Meettako needs on the token request.

n8n Cloud installs only community nodes that n8n has verified. After n8n verifies this package, install it from the nodes panel:

1. In the workflow editor, open the nodes panel.
2. Search for **Meettako**.
3. Select the node and select **Install**.

## Credentials

The nodes sign in to Meettako with OAuth2, using the authorization code flow with PKCE. You need a client ID and a client secret from Meettako. The credential sends the client secret with HTTP Basic authentication (`client_secret_basic`).

### Get a client ID and secret

Meettako does not have a self-service page for OAuth clients. Meettako issues the client ID and the client secret.

1. In n8n, create a credential of type **Meettako OAuth2 API**.
2. Copy the **OAuth Redirect URL** that n8n shows in the credential. It has this form:

   ```text
   https://<your n8n Cloud address>/rest/oauth2-credential/callback
   ```

3. Send the redirect URL to Meettako and ask for a client ID and a client secret. Meettako must register this exact redirect URL for the client. Sign-in fails for a redirect URL that is not registered. Meettako does not accept wildcard or arbitrary redirect URLs.
4. Enter the **Client ID** and **Client Secret** in the credential.
5. Select **Connect my account** and approve access in Meettako.

The credential asks for these scopes: `offline_access meettako:read meettako:write`. The nodes in this version only read data.

## Example workflow

This workflow adds a row to a spreadsheet each time a post goes out.

1. Add a **Meettako Trigger** node. Set **Event** to **New Published Post** and choose a **Social Set**.
2. Add a **Google Sheets** node with the **Append Row** operation.
3. Map `caption` to one column. Map `channels[0].postUrl` and `channels[0].postedAt` to two more columns.
4. Activate the workflow.

The trigger checks Meettako at the interval you set in **Poll Times**. On the first check after activation, the trigger records the posts that already exist and emits nothing. Each later check emits only posts it has not emitted before. When you select **Fetch Test Event** in the editor, the trigger returns the most recent post.

## Known limitations

- **New Scheduled Post orders posts by creation date, not by scheduled date.** Each check reads the 100 newest scheduled posts by creation date. Suppose an old draft is scheduled while the social set has more than 100 newer scheduled posts. The trigger does not see that draft.
- **The rate limit is 120 requests per minute for each user.** The limit includes requests from the Meettako app. When Meettako refuses a request with HTTP 429, the node error shows the wait time from the `Retry-After` header.
- **An account without a plan gets HTTP 402 on writes.** The node error says that a plan is required.
- **There is no Get, Update, or Delete operation.** Edit or delete posts in Meettako.
- **Create Post is not in this version.** It comes in a later version.
- **This version supports n8n Cloud only.** Self-hosted n8n is not supported yet.
- **The node is awaiting n8n verification.** n8n Cloud installs only verified community nodes, so you can't use this node on n8n Cloud until n8n verifies it.

## Development

The source is in [`integrations/n8n` in kienhoang18/meettako-agent](https://github.com/kienhoang18/meettako-agent/tree/main/integrations/n8n). Run these commands in `integrations/n8n`:

```sh
npm ci
npm run lint
npm run build
npm test
npx @n8n/scan-community-package .
```

The Meettako addresses are in `shared/config.ts`. Every other file imports them from there.

## License

[MIT](https://github.com/kienhoang18/meettako-agent/blob/main/LICENSE)
