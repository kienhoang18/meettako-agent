import type { IPollFunctions } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { MeettakoTrigger } from '../nodes/MeettakoTrigger/MeettakoTrigger.node';
import { API_BASE_URL } from '../shared/config';
import { fakeContext, httpError, posts } from './context';

const trigger = new MeettakoTrigger();
const poll = (ctx: ReturnType<typeof fakeContext>) =>
	trigger.poll.call(ctx as unknown as IPollFunctions);

const page = (ids: string[]) => ({
	...posts,
	items: ids.map((id) => ({ ...posts.items[0], id })),
});

describe.each([
	['scheduledPost', { status: 'scheduled', sort: 'created_desc' }],
	['publishedPost', { status: 'posted', sort: 'posted_desc' }],
])('%s', (event, query) => {
	it('polls the newest 100 posts of the social set', async () => {
		const ctx = fakeContext({ params: { event, socialSetId: 'set-1' }, responses: [posts] });
		await poll(ctx);

		expect(ctx.helpers.httpRequestWithAuthentication).toHaveBeenCalledWith(
			'meettakoOAuth2Api',
			expect.objectContaining({
				method: 'GET',
				url: `${API_BASE_URL}/slideshows`,
				qs: { profileId: 'set-1', ...query, pageSize: 100 },
			}),
		);
	});
});

describe('Meettako Trigger', () => {
	const params = { event: 'scheduledPost', socialSetId: 'set-1' };

	it('the first poll emits nothing and remembers the posts', async () => {
		const ctx = fakeContext({ params, responses: [page(['b', 'a'])] });

		expect(await poll(ctx)).toBeNull();
		expect(ctx.staticData).toEqual({ key: 'scheduledPost:set-1', seenIds: ['b', 'a'] });
	});

	it('later polls emit only new posts, oldest first, once each', async () => {
		const ctx = fakeContext({
			params,
			responses: [page(['b', 'a']), page(['d', 'c', 'b', 'a']), page(['d', 'c', 'b', 'a'])],
		});

		await poll(ctx);
		const second = await poll(ctx);
		const third = await poll(ctx);

		expect(second?.[0].map((item) => item.json.id)).toEqual(['c', 'd']);
		expect(third).toBeNull();
	});

	it('a post that left the page and came back is not emitted again', async () => {
		const ctx = fakeContext({
			params,
			responses: [page(['b', 'a']), page(['b']), page(['b', 'a'])],
		});

		await poll(ctx);
		await poll(ctx);

		expect(await poll(ctx)).toBeNull();
	});

	it('changing the social set starts over without emitting history', async () => {
		const ctx = fakeContext({
			params: { event: 'scheduledPost', socialSetId: 'set-2' },
			staticData: { key: 'scheduledPost:set-1', seenIds: ['a'] },
			responses: [page(['z', 'y'])],
		});

		expect(await poll(ctx)).toBeNull();
		expect(ctx.staticData.seenIds).toEqual(['z', 'y']);
	});

	it('manual mode returns the latest post and leaves the state alone', async () => {
		const ctx = fakeContext({ params, mode: 'manual', responses: [page(['b', 'a'])] });

		const result = await poll(ctx);

		expect(result?.[0].map((item) => item.json.id)).toEqual(['b']);
		expect(ctx.staticData).toEqual({});
	});

	it('a 429 fails the poll with the wait time', async () => {
		const ctx = fakeContext({
			params,
			responses: [
				httpError(
					429,
					{ error: { code: 'RATE_LIMITED', message: 'Slow down.' } },
					{ 'Retry-After': '30' },
				),
			],
		});

		await expect(poll(ctx)).rejects.toThrow('Meettako rate limit reached. Retry after 30 seconds.');
	});
});
