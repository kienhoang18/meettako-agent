import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

export interface MeettakoOperation {
	value: string;
	name: string;
	action: string;
	description: string;
	properties: INodeProperties[];
	execute(this: IExecuteFunctions, itemIndex: number): Promise<IDataObject[]>;
}
