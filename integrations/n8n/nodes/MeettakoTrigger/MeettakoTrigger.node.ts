import type {
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IPollFunctions,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { CREDENTIAL_NAME } from '../../shared/config';
import { getSocialSets, socialSetProperty } from '../../shared/socialSets';
import { meettakoRequest } from '../../shared/transport';
import type { PostList } from '../../shared/types';

const EVENTS = {
	scheduledPost: { status: 'scheduled', sort: 'created_desc' },
	publishedPost: { status: 'posted', sort: 'posted_desc' },
} as const;

type EventName = keyof typeof EVENTS;

// Post IDs kept to recognise posts already emitted. A page holds at most 100.
const MAX_SEEN_IDS = 1000;

interface PollState {
	key?: string;
	seenIds?: string[];
}

export class MeettakoTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Meettako Trigger',
		name: 'meettakoTrigger',
		icon: { light: 'file:../../icons/meettako.svg', dark: 'file:../../icons/meettako.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description: 'Starts the workflow when a Meettako post is scheduled or published',
		defaults: { name: 'Meettako Trigger' },
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: CREDENTIAL_NAME, required: true }],
		properties: [
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'New Published Post',
						value: 'publishedPost',
						description: 'A post went out on at least one channel',
					},
					{
						name: 'New Scheduled Post',
						value: 'scheduledPost',
						description: 'A post got a time to go out',
					},
				],
				default: 'scheduledPost',
			},
			socialSetProperty,
		],
	};

	methods = { loadOptions: { getSocialSets } };

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const event = this.getNodeParameter('event') as EventName;
		const profileId = this.getNodeParameter('socialSetId') as string;
		const { status, sort } = EVENTS[event];

		const { items: posts } = (await meettakoRequest.call(this, {
			method: 'GET',
			path: '/slideshows',
			qs: { profileId, status, sort, pageSize: 100 },
		})) as PostList;

		if (this.getMode() === 'manual') {
			return posts.length ? [[{ json: posts[0] }]] : null;
		}

		const state = this.getWorkflowStaticData('node') as PollState;
		const key = `${event}:${profileId}`;
		const firstRun = state.key !== key || state.seenIds === undefined;
		const seen = new Set(firstRun ? [] : state.seenIds);
		const fresh = posts.filter((post) => !seen.has(post.id));

		const pageIds = posts.map((post) => post.id);
		const pageIdSet = new Set(pageIds);
		const olderIds = [...seen].filter((id) => !pageIdSet.has(id));
		state.key = key;
		state.seenIds = [...pageIds, ...olderIds].slice(0, MAX_SEEN_IDS);

		if (firstRun || fresh.length === 0) return null;
		// The API returns newest first. Emit oldest first.
		return [fresh.reverse().map((post) => ({ json: post }))];
	}
}
