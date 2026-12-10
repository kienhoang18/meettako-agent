import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import * as post from './post';
import * as socialSet from './socialSet';
import type { MeettakoOperation } from './types';

export const resources = {
	socialSet: { name: 'Social Set', operations: Object.values(socialSet) as MeettakoOperation[] },
	post: { name: 'Post', operations: Object.values(post) as MeettakoOperation[] },
};

export type ResourceKey = keyof typeof resources;

export function findOperation(resource: string, operation: string): MeettakoOperation | undefined {
	return resources[resource as ResourceKey]?.operations.find((op) => op.value === operation);
}

export function resourceProperties(): INodeProperties[] {
	const keys = Object.keys(resources) as ResourceKey[];
	const properties: INodeProperties[] = [
		{
			displayName: 'Resource',
			name: 'resource',
			type: 'options',
			noDataExpression: true,
			options: keys
				.map((key): INodePropertyOptions => ({ name: resources[key].name, value: key }))
				.sort((a, b) => a.name.localeCompare(b.name)),
			default: 'socialSet',
		},
	];
	for (const key of keys) {
		const operations = [...resources[key].operations].sort((a, b) => a.name.localeCompare(b.name));
		const defaultOperation = operations[0].value;
		properties.push({
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: { resource: [key] } },
			options: operations.map(({ name, value, action, description }) => ({
				name,
				value,
				action,
				description,
			})),
			default: defaultOperation,
		});
		for (const operation of operations) {
			for (const property of operation.properties) {
				properties.push({
					...property,
					displayOptions: { show: { resource: [key], operation: [operation.value] } },
				});
			}
		}
	}
	return properties;
}
