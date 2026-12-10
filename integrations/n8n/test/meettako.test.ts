import type { IExecuteFunctions, ILoadOptionsFunctions } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { Meettako } from '../nodes/Meettako/Meettako.node';
import { API_BASE_URL } from '../shared/config';
import { fakeContext, httpError, posts, profiles } from './context';

const meettako = new Meettako();
const execute = (ctx: ReturnType<typeof fakeContext>) =>
	meettako.execute.call(ctx as unknown as IExecuteFunctions);

describe('Social set', () => {
	it('List returns one item per social set', async () => {
		const ctx = fakeContext({
			params: { resource: 'socialSet', operation: 'list' },
			responses: [profiles],
		});
		const [items] = await execute(ctx);

		expect(items.map((item) => item.json.name)).toEqual(['Bakery', 'Side project']);
		expect(ctx.helpers.httpRequestWithAuthentication).toHaveBeenCalledWith(
			'meettakoOAuth2Api',
			expect.objectContaining({ method: 'GET', url: `${API_BASE_URL}/profiles` }),
		);
	});

	it('the picker lists social sets with the channels new posts go to', async () => {
		const ctx = fakeContext({ params: {}, responses: [profiles] });
		const options = await meettako.methods.loadOptions.getSocialSets.call(
			ctx as unknown as ILoadOptionsFunctions,
		);

		expect(options).toEqual([
			{
				name: 'Bakery',
				value: '3f8b6c1e-2d4a-4b7e-9c1f-5a6d7e8f9a0b',
				description: 'New posts go to: tiktok, instagram',
			},
			{
				name: 'Side project',
				value: '7c2e9a4b-1f3d-4e6a-8b5c-0d9e8f7a6b5c',
				description: 'No channel is picked for new posts',
			},
		]);
	});
});

describe('Post Find', () => {
	it('searches captions in one social set', async () => {
		const ctx = fakeContext({
			params: {
				resource: 'post',
				operation: 'find',
				socialSetId: 'set-1',
				search: 'croissant',
				limit: 10,
			},
			responses: [posts],
		});
		const [items] = await execute(ctx);

		expect(items).toHaveLength(3);
		expect(items[0].json.id).toBe('c3d4e5f6-a7b8-4c9d-8e0f-1a2b3c4d5e6f');
		expect(ctx.helpers.httpRequestWithAuthentication).toHaveBeenCalledWith(
			'meettakoOAuth2Api',
			expect.objectContaining({
				method: 'GET',
				url: `${API_BASE_URL}/slideshows`,
				qs: { profileId: 'set-1', search: 'croissant', pageSize: 10 },
			}),
		);
	});
});

describe('errors', () => {
	const findParams = {
		resource: 'post',
		operation: 'find',
		socialSetId: 'set-1',
		search: 'x',
		limit: 1,
	};

	it('402 says a plan is required', async () => {
		const ctx = fakeContext({
			params: findParams,
			responses: [
				httpError(402, {
					error: { code: 'SUBSCRIPTION_REQUIRED', message: 'An active plan is required.' },
				}),
			],
		});

		await expect(execute(ctx)).rejects.toMatchObject({
			httpCode: '402',
			message: 'Meettako plan required: this account has no active plan',
			description:
				'An active plan is required. Choose a plan in Meettako, then run the workflow again.',
		});
	});

	it('429 tells how long to wait from Retry-After', async () => {
		const ctx = fakeContext({
			params: findParams,
			responses: [
				httpError(
					429,
					{ error: { code: 'RATE_LIMITED', message: 'Too many requests.' } },
					{ 'retry-after': '17' },
				),
			],
		});

		await expect(execute(ctx)).rejects.toMatchObject({
			httpCode: '429',
			message: 'Meettako rate limit reached. Retry after 17 seconds.',
		});
	});

	it('other errors show the REST error message and code', async () => {
		const ctx = fakeContext({
			params: findParams,
			responses: [
				httpError(404, { error: { code: 'NOT_FOUND', message: 'Social set not found.' } }),
			],
		});

		await expect(execute(ctx)).rejects.toMatchObject({
			httpCode: '404',
			message: 'Meettako: Social set not found.',
			description: 'Error code NOT_FOUND',
		});
	});
});
