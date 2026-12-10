# meettako listing draft for n8n

This file is a draft and is not submitted anywhere. [P 2] [P 3] It describes planned behavior, because no code for the n8n node or the REST changes exists yet. [P status]

## Listing fields

The sources do not list the fields of the n8n Creator Portal form, so these values follow slice S4. [P S4] [N-gaps]

| Field | Value | Source |
| --- | --- | --- |
| Name | meettako | [P 4.8] [L-name] |
| npm package | n8n-nodes-meettako | [P S2a] [P 6.6] [N-verify] |
| Short description | meettako is a social media scheduler. | [L-desc] [P S4] |
| Homepage URL | https://meettako.com | [P 4.8] [L-url] |
| Privacy policy URL | https://meettako.com/privacy | [P 4.8] [L-url] |
| Terms URL | https://meettako.com/terms | [P 4.8] [L-url] |
| Support email | hello@meettako.com | [P 4.8] [L-url] |
| Logo | [logo.png](../../chatgpt/assets/logo.png), a 512 x 512 PNG | [P 4.8] [LOGO] |
| Proposed categories | Productivity, Marketing, Social media | [L-cat] [P 4.8] |

The short description has no link and does not name Zapier, as slice S4 requires. [P S4]

## Wave-1 scope

Wave 1 has exactly these four items. [P 4.11a] [P S4]

| Item | Type | What it does | Source |
| --- | --- | --- | --- |
| New scheduled post | Polling trigger | Lists the posts with status scheduled in one social set, newest created first. | [P 5.0 #3] [P S2a] |
| New published post | Polling trigger | Lists the posts with status posted in one social set, most recently posted first. | [P 5.0 #4] [P S2a] |
| Create post | Create operation of the Post resource | Creates an image post from 1 to 10 https image URLs, with a caption and an optional schedule time. | [P 5.0 #6] [P 5.0 #7] [P S2b] |
| Find post | Find operation of the Post resource | Finds posts in one social set by caption text. | [P 5.0 #5] [P S2a] |

Each item takes a social set from a dropdown of the user's social sets. [P 4.11a] [P 5.0 #2]
The List operation of the Social set resource fills that dropdown. [P S2a]
Wave 1 has no Get operation, no Update operation, no Delete operation, and no other triggers. [P 4.11a] [P S2a]

New scheduled post sorts posts by creation date, not by schedule date. [P 4.11c]
An older draft that gets a schedule after more than 100 newer scheduled posts exist does not reach the first page, so the trigger misses it. [P 4.11c]
The scheduled status also includes posts that are sending or that failed. [P 4.11c]

## Create post

| Input | Rule | Source |
| --- | --- | --- |
| Social set | Required. The user picks it from the dropdown. | [P S2b] [P S1b] |
| Caption | Required. At most 16 KiB. | [P 5.0 #6] [P S1b] |
| Image URLs | Required. 1 to 10 URLs, one image per URL, in order. | [P 5.0 #6] [P S2b] |
| Schedule time | Optional. It must be in the future. | [P 5.0 #7] [P S2b] |
| Time zone | Optional IANA name. It defaults to the time zone of the social set. | [P 5.0 #7] [P S2b] |

Each image URL must use https and be at most 2048 characters long. [P 4.11d] [P 5.0 err]
Each image must be JPEG, PNG, or WebP and at most 10 MiB. [P 4.11d] [P S1b]
If any image URL cannot be imported, meettako returns 422 IMAGE_URL_INVALID and creates no post. [P 5.0 err]
The error message lists each failed URL and its reason. [P 5.0 err]

If you leave the schedule time empty, the post stays a draft in meettako and is not published automatically. [P 5.0 #7] [P S1b]

The post goes to the channels that the social set has turned on for new posts. [P 4.11b] [P SV4]
These channels are the default channels of the social set, and Create post has no channel picker. [P 4.11a] [P 4.11b] [P S2b]
meettako copies the channel choice when it creates the post. [P 4.11b]

TikTok receives the post in its inbox, not as a direct post. [P 4.11e] [P SV4]
The account owner publishes the TikTok draft from the TikTok app. [P 4.11e] [P SV4]

X and Bluesky accept at most 4 images. [P 4.11e] [P SV4]
Pinterest accepts at most 5 images and needs a board. [P 4.11e] [P SV4]
Create post cannot set a Pinterest board, so the Pinterest post waits for the account owner to choose one. [P 4.11e] [P SV4]
A network that cannot take the number of images skips the post, and the other networks still get it. [P 4.11e] [P SV4]
The post fails only when every network skips it. [P 4.11e] [P SV4]

meettako returns 402 when the account has no active plan or has reached its plan limit. [P 5.0 err] [P 4.5]
meettako returns 429 above 120 requests per minute per user. [P 5.0 err] [P 4.5]

## Connection

Users connect with OAuth 2.0, using the authorization code grant with PKCE S256. [P 5.0] [P S2a]
meettako registers one OAuth client for n8n ahead of time. [P 4.11a]
The n8n user enters the client ID and client secret in the node's OAuth2 credential. [P S2a] [AUTH §1 n8n]
The generic n8n OAuth2 credential does not register a client automatically. [AUTH §1 n8n]
The scopes are `offline_access`, `meettako:read`, and `meettako:write`. [P 5.0]
The n8n callback URL has the form `https://<your n8n domain>/rest/oauth2-credential/callback`. [AUTH §1 n8n]
OAuth does not accept arbitrary or wildcard redirect URIs. [K 10/12]
Wave 1 supports n8n Cloud only; self-hosted n8n is not supported yet and comes later. [K 10/12]
The node is awaiting n8n verification, so it cannot be used on n8n Cloud until n8n verifies it. [N-cloud] [K 10/12]
The triggers poll, because meettako sends no outgoing webhooks. [P 4.11a] [P 4.4]
n8n uses polling triggers for services that do not support webhooks. [AUTH §3 n8n]

## Test account

The sources name no test account requirement for n8n verification. [N-verify] [AUTH §4 n8n]
See [Open points](#open-points) for this gap. [N-verify]

meettako has these requirements for any account that calls the REST API. [P 4.5] [P 6.2]

- The account needs an active plan, or every write returns 402. [P 6.2] [P 4.5]
- The account needs at least one connected channel in a social set. [P 6.2]
- The reviewer needs public https image URLs to run Create post. [P 6.8]
- The sample images are 3 meettako images at public https links on meettako.com: TODO: Kiên gửi 3 link ảnh. [K 10/12]

meettako has one dedicated test account on the lowest paid plan, with one Bluesky channel already connected. [K 10/12]
Kiên creates the test account and assigns its plan. [K 10/12]

Give the reviewer these notes. [P 6.8]

- A Create post without a schedule time only saves a draft in meettako. [P 6.8] [P 5.0 #7]
- TikTok only receives the post in its inbox. [P 6.8] [P 4.11e]
- The test account's only channel is Bluesky, which accepts at most 4 images, so suggested reviewer test cases for Create post use 1 to 4 images. [P 4.11e] [P SV4] [K 10/12]

## Sample payload

Create post sends call 6 of the REST contract. [P 5.0 #6]
`API_URL` is the meettako API origin. [P 5.0] [P 4.11 origin]

```http
POST <API_URL>/api/v1/slideshows
Authorization: Bearer <access token>
Idempotency-Key: <1 to 200 printable ASCII characters, no spaces>

{
	"profileId": "<social set id>",
	"caption": "Three habits for a calmer morning.",
	"imageUrls": [
		"TODO: Kiên gửi 3 link ảnh",
		"TODO: Kiên gửi 3 link ảnh",
		"TODO: Kiên gửi 3 link ảnh"
	]
}
```

The `Idempotency-Key` header is required when the body has `imageUrls`. [P 5.0 #6]
The n8n node derives the key from the input and the execution. [P S2b]
The request must not send `postChannels`, `tiktokSettings`, `channelOptions`, `slides`, or `videoId`. [P 5.0 #6]
A success returns 201 with a draft post that has one 9:16 image slide per URL, in order. [P 5.0 #6]
The sources do not specify the rest of the response body. [P 5.0 #6]

If the user sets a schedule time, Create post then sends call 7. [P 5.0 #7]

```http
PUT <API_URL>/api/v1/slideshows/<post id>/schedule
Authorization: Bearer <access token>

{
	"scheduledAt": "2026-12-20T09:00:00+07:00",
	"timeZone": "Asia/Saigon"
}
```

The sources do not specify the response body of call 7. [P 5.0 #7]

An invalid image URL returns this error shape. [P 5.0 err] [P 4.5]

```json
{
	"error": {
		"code": "IMAGE_URL_INVALID",
		"message": "<each failed URL and its reason>"
	}
}
```

The triggers and the search send these requests. [P 5.0 #3] [P 5.0 #4] [P 5.0 #5]

```http
GET <API_URL>/api/v1/slideshows?profileId=<social set id>&status=scheduled&sort=created_desc&pageSize=100
GET <API_URL>/api/v1/slideshows?profileId=<social set id>&status=posted&sort=posted_desc&pageSize=100
GET <API_URL>/api/v1/slideshows?profileId=<social set id>&search=<caption text>&pageSize=<n>
```

Each listed post has `id`, `createdAt`, `updatedAt`, `scheduledAt`, `status`, and `channels` with `postedAt` and `postUrl`. [P 4.11c]
IDs are UUID v4 strings, and times are RFC 3339 strings. [P 4.5]
The sources do not specify the list envelope around the posts. [P 4.11c]

## Platform requirements

| Requirement | meettako status | Source |
| --- | --- | --- |
| The package name starts with `n8n-nodes-` or `@scope/n8n-nodes-`. | The plan uses n8n-nodes-meettako, which was free on npm on 2026-12-10. | [N-verify] [P 4.9] [P 6.6] |
| The package has the keyword `n8n-community-node-package`. | Not built yet. | [N-verify] [P status] |
| The package is MIT, in a public GitHub repo, and its npm repo URL and author match that repo. | meettako-agent is public and MIT. | [N-verify] [P 4.7] |
| The package has no runtime dependencies. | Slice S2a plans none. | [N-verify] [P S2a] |
| GitHub Actions publishes the package with provenance. | Slice S5 plans the workflow. | [N-verify] [P S5] |
| The package has an English README with an example workflow and auth steps. | Slice S2a plans the README. | [N-verify] [P S2a] |
| The package integrates one third-party service. | The node only calls meettako. | [N-verify] [P S2a] |
| `npx @n8n/scan-community-package` passes. | Not run yet. | [N-verify] [P S2a] |

Kiên decided that the package is n8n-nodes-meettako and its code lives in meettako-agent/integrations/n8n. [K 10/12]

You submit the package for verification in the n8n Creator Portal at https://creators.n8n.io. [N-verify]
n8n reviews take up to 4 weeks. [N-verify]
Unverified community nodes run only on self-hosted n8n, not on n8n Cloud. [N-cloud]

## Steps Kiên does himself

- The repo is already public (MIT), which meets n8n's verification requirement. [GH 10/12]

## Open points

- Brand casing is unconfirmed. [P S4] Plan section 4.8 and the repo use lowercase "meettako". [P 4.8] [L-name] Slice S4 writes "Meettako is a ...". [P S4] This draft uses lowercase, and a reviewer can override it. [P S4]
- The fields of the Creator Portal form are not in the sources, because nobody opened the portal after sign-in. [N-gaps]
- n8n's category list is not in the sources. [N-gaps] The proposed categories still need a match against that list. [L-cat]
- The spec and research give no character limit for any n8n listing field. [N-verify]
- n8n's logo rules are not in the sources. [N-verify]
- The sources name no test account requirement for n8n. [N-verify] [AUTH §4 n8n] Ask n8n before submission whether reviewers need a meettako account. [N-gaps]
- A video walkthrough requirement appears only in a third-party blog and is unconfirmed. [P 6.7] [N-video]
- The n8n Cloud callback URL is not in the official docs. [AUTH §1 n8n] [P 4.11 redirect]
- The sources do not specify the response bodies of calls 1 to 7, apart from the error shape and the draft status of call 6. [P 5.0 #6] [P 4.5]
- How Instagram and Facebook crop a 9:16 image to their 4:5 canvas is unconfirmed. [P 4.11e]
- Real use needs slices SV1, SV2, and SV4 merged and deployed first. [P order]

## Sources

The markers below point to these files.

- Plan: meettako-automation-cli-plan.md (internal plan file)
- Submit research: automation-submit-research.md (internal research file)
- Auth research: meettako-automation-auth-research.md (internal research file)

| Marker | File and lines | Official URL |
| --- | --- | --- |
| [P status] | Plan, line 3 | |
| [P 2] | Plan, lines 17-19 | |
| [P 3] | Plan, lines 21-27 | |
| [P 4.4] | Plan, line 58 | |
| [P 4.5] | Plan, lines 62-64 | |
| [P 4.7] | Plan, lines 72-73 | |
| [P 4.8] | Plan, line 76 | |
| [P 4.9] | Plan, line 82 | |
| [P 4.11a] | Plan, line 91 | |
| [P 4.11b] | Plan, line 98 | |
| [P 4.11c] | Plan, lines 101-102 | |
| [P 4.11d] | Plan, line 104 | |
| [P 4.11e] | Plan, line 106 | |
| [P 4.11 origin] | Plan, line 108 | |
| [P 4.11 redirect] | Plan, line 110 | |
| [P 5.0] | Plan, line 120 | |
| [P 5.0 #2] | Plan, line 124 | |
| [P 5.0 #3] | Plan, line 125 | |
| [P 5.0 #4] | Plan, line 126 | |
| [P 5.0 #5] | Plan, line 127 | |
| [P 5.0 #6] | Plan, line 128 | |
| [P 5.0 #7] | Plan, line 129 | |
| [P 5.0 err] | Plan, lines 131-135 | |
| [P SV4] | Plan, line 174 | |
| [P S1b] | Plan, line 187 | |
| [P S2a] | Plan, line 194 | |
| [P S2b] | Plan, line 201 | |
| [P S4] | Plan, line 215 | |
| [P S5] | Plan, line 222 | |
| [P order] | Plan, lines 247-248 | |
| [P 6.2] | Plan, line 259 | |
| [P 6.6] | Plan, line 263 | |
| [P 6.7] | Plan, line 264 | |
| [P 6.8] | Plan, line 265 | |
| [N-verify] | Submit research, lines 67-83 | https://docs.n8n.io/integrations/community-nodes/build-community-nodes/ and https://docs.n8n.io/integrations/creating-nodes/build/reference/verification-guidelines/ |
| [N-video] | Submit research, line 84 | https://www.nativeship.io/step-by-step-submit-your-n8n-node-for-verification (third party) |
| [N-cloud] | Submit research, line 86 | https://docs.n8n.io/integrations/community-nodes/installation/ |
| [N-gaps] | Submit research, line 222 | |
| [AUTH §1 n8n] | Auth research, lines 35-57 | https://docs.n8n.io/integrations/builtin/credentials/httprequest.md and https://docs.n8n.io/administer/manage-credentials/automatic-oauth-client-registration.md |
| [AUTH §3 n8n] | Auth research, lines 82-83 | https://docs.n8n.io/connect/create-nodes/plan-your-node/choose-a-node-type.md |
| [AUTH §4 n8n] | Auth research, lines 102-111 | https://docs.n8n.io/connect/create-nodes/build-your-node/reference/verification-guidelines.md |
| [L-name] | [listings/listing-draft.md](../listing-draft.md), lines 5-7 | |
| [L-desc] | [listings/listing-draft.md](../listing-draft.md), line 15 | |
| [L-cat] | [listings/listing-draft.md](../listing-draft.md), lines 25-31 | |
| [L-url] | [listings/listing-draft.md](../listing-draft.md), lines 35-41 | |
| [LOGO] | [chatgpt/assets/logo.png](../../chatgpt/assets/logo.png), a 512 x 512 PNG | |
| [K 10/12] | Kiên's decision via Chief of Staff, 10/12/2026 | |
| [GH 10/12] | `gh repo view kienhoang18/meettako-agent`, 10/12/2026: PUBLIC, MIT | |
