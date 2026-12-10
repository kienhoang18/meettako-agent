import type {
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeProperties,
	INodePropertyOptions,
	IPollFunctions,
} from 'n8n-workflow';
import { meettakoRequest } from './transport';
import type { SocialSet, SocialSetList } from './types';

export async function listSocialSets(
	this: IExecuteFunctions | ILoadOptionsFunctions | IPollFunctions,
): Promise<SocialSet[]> {
	const response = (await meettakoRequest.call(this, {
		method: 'GET',
		path: '/profiles',
	})) as SocialSetList;
	return response.items;
}

export async function getSocialSets(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const socialSets = await listSocialSets.call(this);
	return socialSets.map((socialSet) => {
		const picked = socialSet.connections
			.filter((connection) => connection.pickedForNewPosts)
			.map((connection) => connection.platform);
		return {
			name: socialSet.name,
			value: socialSet.id,
			description: picked.length
				? `New posts go to: ${picked.join(', ')}`
				: 'No channel is picked for new posts',
		};
	});
}

export const socialSetProperty: INodeProperties = {
	displayName: 'Social Set Name or ID',
	name: 'socialSetId',
	type: 'options',
	typeOptions: { loadOptionsMethod: 'getSocialSets' },
	required: true,
	default: '',
	description:
		'The Meettako social set to use. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
};
