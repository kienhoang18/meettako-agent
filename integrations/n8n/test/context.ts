import { NodeApiError, type IDataObject, type INode } from 'n8n-workflow';
import { vi } from 'vitest';
import posts from './fixtures/posts.json';
import profiles from './fixtures/profiles.json';

export { posts, profiles };

export const node: INode = {
	id: 'node-1',
	name: 'Meettako',
	type: 'n8n-nodes-meettako.meettako',
	typeVersion: 1,
	position: [0, 0],
	parameters: {},
};

interface ContextOptions {
	params: IDataObject;
	responses?: unknown[];
	mode?: 'manual' | 'trigger';
	staticData?: IDataObject;
}

// Stands in for the n8n function context. The request helper answers with fixtures
// in order, or throws when a fixture is an Error.
export function fakeContext({
	params,
	responses = [],
	mode = 'trigger',
	staticData = {},
}: ContextOptions) {
	const queue = [...responses];
	const httpRequestWithAuthentication = vi.fn(async () => {
		const next = queue.shift();
		if (next instanceof Error) throw next;
		return structuredClone(next);
	});
	return {
		getNodeParameter: (name: string) => params[name],
		getNode: () => node,
		getMode: () => mode,
		getWorkflowStaticData: () => staticData,
		getInputData: () => [{ json: {} }],
		continueOnFail: () => false,
		helpers: { httpRequestWithAuthentication },
		staticData,
	};
}

class AxiosError extends Error {
	constructor(public response: { status: number; headers: Record<string, string>; data: unknown }) {
		super(`Request failed with status code ${response.status}`);
	}
}

// Builds the error n8n's httpRequestWithAuthentication throws for a non-2xx response.
export function httpError(status: number, body: unknown, headers: Record<string, string> = {}) {
	return new NodeApiError(node, new AxiosError({ status, headers, data: body }) as never);
}
