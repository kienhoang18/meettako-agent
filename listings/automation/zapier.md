# meettako listing draft for Zapier

This file is a draft and is not submitted anywhere. [P 2] [P 3] It describes planned behavior, because no code for the Zapier app or the REST changes exists yet. [P status]

## Listing fields

Paste the values in the **Value** column into the Zapier publish form. [Z-flow]

| Field | Value | Source |
| --- | --- | --- |
| Name | meettako | [P 4.8] [L-name] [Z-pub] |
| Short description | meettako is a social media scheduler. | [L-desc] [Z-pub] |
| Homepage URL | https://meettako.com | [P 4.8] [L-url] [Z-pub] |
| Privacy policy URL | https://meettako.com/privacy | [P 4.8] [L-url] |
| Terms URL | https://meettako.com/terms | [P 4.8] [L-url] |
| Support email | hello@meettako.com | [P 4.8] [L-url] |
| Logo | [logo.png](../../chatgpt/assets/logo.png), a 512 x 512 PNG | [P 4.8] [LOGO] |
| Proposed categories | Productivity, Marketing, Social media | [L-cat] [P 4.8] |
| Admin email | hello@meettako.com | [P 6.1] [Z-pub] [K 10/12] |

Kiên chose hello@meettako.com as the admin email on 10/12/2026. [K 10/12]

The short description has no link and does not name the platform, as Zapier requires. [Z-pub]

## Wave-1 scope

Wave 1 has exactly these four items. [P 4.11a] [P S4]

| Item | Type | What it does | Source |
| --- | --- | --- | --- |
| New scheduled post | Polling trigger | Lists the posts with status scheduled in one social set, newest created first. | [P 5.0 #3] [P S1a] |
| New published post | Polling trigger | Lists the posts with status posted in one social set, most recently posted first. | [P 5.0 #4] [P S1a] |
| Create post | Action | Creates an image post from 1 to 10 https image URLs, with a caption and an optional schedule time. | [P 5.0 #6] [P 5.0 #7] [P S1b] |
| Find post | Search | Finds posts in one social set by caption text. | [P 5.0 #5] [P S1a] |

Each item takes a social set from a dropdown of the user's social sets. [P 4.11a] [P 5.0 #2]
Wave 1 has no Update action, no Delete action, and no other triggers. [P 4.11a] [P S1a]

New scheduled post sorts posts by creation date, not by schedule date. [P 4.11c]
An older draft that gets a schedule after more than 100 newer scheduled posts exist does not reach the first page, so the trigger misses it. [P 4.11c]
The scheduled status also includes posts that are sending or that failed. [P 4.11c]

## Create post

| Input | Rule | Source |
| --- | --- | --- |
| Social set | Required. The user picks it from the dropdown. | [P S1b] |
| Caption | Required. At most 16 KiB. | [P 5.0 #6] [P S1b] |
| Image URLs | Required. 1 to 10 URLs, one image per URL, in order. | [P 5.0 #6] [P S1b] |
| Schedule time | Optional. It must be in the future. | [P 5.0 #7] [P S1b] |
| Time zone | Optional IANA name. It defaults to the time zone of the social set. | [P 5.0 #7] [P S1b] |

Each image URL must use https and be at most 2048 characters long. [P 4.11d] [P 5.0 err]
Each image must be JPEG, PNG, or WebP and at most 10 MiB. [P 4.11d] [P S1b]
If any image URL cannot be imported, meettako returns 422 IMAGE_URL_INVALID and creates no post. [P 5.0 err]
The error message lists each failed URL and its reason. [P 5.0 err]

If you leave the schedule time empty, the post stays a draft in meettako and is not published automatically. [P 5.0 #7] [P S1b]

The post goes to the channels that the social set has turned on for new posts. [P 4.11b] [P SV4]
These channels are the default channels of the social set, and Create post has no channel picker. [P 4.11a] [P 4.11b]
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

Users connect with OAuth 2.0, using the authorization code grant with PKCE S256. [P 5.0] [AUTH §1]
meettako registers one OAuth client for Zapier ahead of time. [P 4.11a]
The developer pastes its client ID and client secret into the Zapier app. [AUTH §1]
The scopes are `offline_access`, `meettako:read`, and `meettako:write`. [P 5.0]
The triggers poll, because meettako sends no outgoing webhooks. [P 4.11a] [P 4.4]
Zapier prefers REST hook triggers and accepts polling triggers. [AUTH §3]

## Test account

Zapier requires these properties for the test account. [Z-pub] [AUTH §4]

- The account does not expire. [Z-pub] [AUTH §4]
- The account uses the email `integration-testing@zapier.com`. [Z-pub] [AUTH §4]
- Zapier support can change the password. [Z-pub] [AUTH §4]
- The account has the paid features that testing needs. [Z-pub] [AUTH §4]

meettako adds these requirements. [P 6.2]

- The account needs an active plan, or every write returns 402. [P 6.2] [P 4.5]
- The account needs at least one connected channel in a social set. [P 6.2]
- The reviewer needs public https image URLs to run Create post. [P 6.8]
- The sample images are 3 meettako images at public https links on meettako.com: TODO: Kiên to send 3 image links. [K 10/12]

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
		"TODO: Kiên to send 3 image links",
		"TODO: Kiên to send 3 image links",
		"TODO: Kiên to send 3 image links"
	]
}
```

The `Idempotency-Key` header is required when the body has `imageUrls`. [P 5.0 #6]
The Zapier app derives the key from the input and the Zap ID. [P S1b]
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
| At least one admin has an email on the app's domain. | Kiên chose hello@meettako.com on 10/12/2026. | [Z-pub] [P 6.1] [K 10/12] |
| The app has launched publicly, not invite-only or beta. | Confirmed by Kiên, 10/12/2026: anyone can sign up and pay at https://meettako.com. meettako.com is the sign-up page. | [Z-pub] [P 6.3] [K 10/12] |
| The API has clear docs, and the form links them. | meettako has no public REST docs page today. Slice S7 plans one. | [Z-pub] [P 4.8] [P S7] |
| Every endpoint, auth included, uses HTTPS. | Confirmed, Kiên 10/12: OAuth and web are fixed at https://meettako.com, and the API is fixed at https://api.meettako.com. Environment variables only override these for testing. | [Z-pub] [K 10/12] |
| Each trigger, action, and search has a live Classic Zap with at least one successful run. | Not done. Nothing is built yet. | [Z-pub] [P status] |
| All visible text is in English. | This draft is in English. | [Z-pub] |
| The name has no TM, no "app", no "integration", and no Zapier trademark. | The name is meettako. | [Z-pub] [P 4.8] |

You submit in the Zapier Platform UI with the **Publish** form and **Submit for Review**. [Z-flow]
Zapier answers in one week or less. [Z-flow]
An approved app spends 90 days in Beta. [Z-flow]

## Open points

- Brand casing is unconfirmed. [P S4] Plan section 4.8 and the repo use lowercase "meettako". [P 4.8] [L-name] Slice S4 writes "Meettako is a ...". [P S4] This draft uses lowercase, and a reviewer can override it. [P S4]
- Zapier's category list is not in the sources. [Z-pub] The proposed categories still need a match against that list. [L-cat] [P 4.8]
- The spec and research give no character limit for any Zapier listing field. [Z-pub]
- Zapier's logo format and size rules are not in the sources. [Z-pub]
- Zapier's naming rules for triggers and actions are not in the research, which only says to follow the conventions. [Z-pub]
- The API docs link for the form does not exist yet. [P 4.8] [P S7]
- The Zapier redirect URL appears only after the app is registered, so the OAuth client config gets it later. [AUTH §1] [P 4.11 redirect]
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
| [P 4.8] | Plan, line 76 | |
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
| [P S1a] | Plan, line 180 | |
| [P S1b] | Plan, line 187 | |
| [P S4] | Plan, line 215 | |
| [P S7] | Plan, line 235 | |
| [P order] | Plan, lines 247-248 | |
| [P 6.1] | Plan, line 258 | |
| [P 6.2] | Plan, line 259 | |
| [P 6.3] | Plan, line 260 | |
| [P 6.8] | Plan, line 265 | |
| [Z-flow] | Submit research, lines 37-38 | https://docs.zapier.com/integrations/publish/public-integration |
| [Z-pub] | Submit research, lines 40-56 | https://docs.zapier.com/platform/publish/integration-publishing-requirements |
| [AUTH §1] | Auth research, lines 19-29 | https://docs.zapier.com/platform/build/oauth |
| [AUTH §3] | Auth research, lines 69-80 | https://docs.zapier.com/integrations/publish/integration-build-guidelines.md |
| [AUTH §4] | Auth research, lines 90-100 | https://docs.zapier.com/integrations/publish/integration-publishing-requirements.md |
| [L-name] | [listings/listing-draft.md](../listing-draft.md), lines 5-7 | |
| [L-desc] | [listings/listing-draft.md](../listing-draft.md), line 15 | |
| [L-cat] | [listings/listing-draft.md](../listing-draft.md), lines 25-31 | |
| [L-url] | [listings/listing-draft.md](../listing-draft.md), lines 35-41 | |
| [LOGO] | [chatgpt/assets/logo.png](../../chatgpt/assets/logo.png), a 512 x 512 PNG | |
| [K 10/12] | Kiên's decision via Chief of Staff, 10/12/2026 | |
