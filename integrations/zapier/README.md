# Meettako for Zapier

A Zapier Platform CLI app with two triggers and one search for Meettako posts.

- New Scheduled Post triggers when a post is scheduled in a social set.
- New Published Post triggers when a post is published from a social set.
- Find Post finds posts in a social set by text in their caption.

Each one asks for a social set. The set dropdown reads `GET /api/v1/profiles`. Users connect with OAuth 2 and PKCE. Zapier refreshes the access token, which lasts 300 seconds.

## Environment

Set these in the Zapier app environment:

| Name | Value |
| --- | --- |
| `CLIENT_ID` | OAuth client ID that Meettako issued to Zapier |
| `CLIENT_SECRET` | OAuth client secret for that client |

The app uses `https://meettako.com` for OAuth, `https://api.meettako.com` for the REST API, and `https://api.meettako.com/api/v1` as the OAuth resource. Tests override them with `WEB_URL`, `API_URL` and `INTEGRATION_RESOURCE_URL`. Do not set those three in Zapier.

## Commands

Run these in `integrations/zapier` with Node 22 or later:

```sh
npm ci
npm run lint
npm test
npm run validate
npm run build
```

Tests mock every request with nock. `npm run build` writes `build/build.zip` without contacting Zapier. It skips Zapier's remote style check, and `npm run validate` covers the schema.

## Limits

New Scheduled Post lists posts by creation date, not by scheduled date. It sees only the 100 newest scheduled posts in a set. New Published Post sees only the 100 most recently published posts. Zapier finds new items by post ID, so a post that is rescheduled does not trigger again.

## Before you publish

The Meettako server must already run the Zapier OAuth client and the REST integration changes. Without them, the connection test fails.
