import type { IExecuteFunctions } from 'n8n-workflow';
import { listSocialSets } from '../../../../shared/socialSets';
import type { MeettakoOperation } from '../types';

export const list: MeettakoOperation = {
	value: 'list',
	name: 'List',
	action: 'List social sets',
	description: 'List your social sets and the channels each one posts to',
	properties: [],
	async execute(this: IExecuteFunctions) {
		return await listSocialSets.call(this);
	},
};
