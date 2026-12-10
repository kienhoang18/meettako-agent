import type { IExecuteFunctions } from 'n8n-workflow';
import { socialSetProperty } from '../../../../shared/socialSets';
import { meettakoRequest } from '../../../../shared/transport';
import type { PostList } from '../../../../shared/types';
import type { MeettakoOperation } from '../types';

export const find: MeettakoOperation = {
	value: 'find',
	name: 'Find',
	action: 'Find posts by caption',
	description: 'Find posts in a social set whose caption contains a text',
	properties: [
		socialSetProperty,
		{
			displayName: 'Caption Contains',
			name: 'search',
			type: 'string',
			required: true,
			default: '',
			description: 'Text the caption contains, ignoring case',
		},
		{
			displayName: 'Limit',
			name: 'limit',
			type: 'number',
			typeOptions: { minValue: 1, maxValue: 100 },
			default: 50,
			description: 'Max number of results to return',
		},
	],
	async execute(this: IExecuteFunctions, itemIndex: number) {
		const response = (await meettakoRequest.call(this, {
			method: 'GET',
			path: '/slideshows',
			qs: {
				profileId: this.getNodeParameter('socialSetId', itemIndex) as string,
				search: this.getNodeParameter('search', itemIndex) as string,
				pageSize: this.getNodeParameter('limit', itemIndex) as number,
			},
		})) as PostList;
		return response.items;
	},
};
