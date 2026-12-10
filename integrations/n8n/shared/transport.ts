import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	ILoadOptionsFunctions,
	INode,
	IPollFunctions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';
import { API_BASE_URL, CREDENTIAL_NAME } from './config';

type MeettakoContext = IExecuteFunctions | ILoadOptionsFunctions | IPollFunctions;

export interface MeettakoRequest {
	method: IHttpRequestMethods;
	path: string;
	qs?: IDataObject;
	body?: IDataObject;
	headers?: IDataObject;
}

interface HttpResponse {
	status?: number;
	headers?: Record<string, unknown>;
	data?: { error?: { code?: string; message?: string } };
}

export async function meettakoRequest(
	this: MeettakoContext,
	request: MeettakoRequest,
): Promise<unknown> {
	try {
		return await this.helpers.httpRequestWithAuthentication.call(this, CREDENTIAL_NAME, {
			method: request.method,
			url: `${API_BASE_URL}${request.path}`,
			qs: request.qs,
			body: request.body,
			headers: request.headers,
			json: true,
		});
	} catch (error) {
		throw toMeettakoError(this.getNode(), error);
	}
}

// n8n wraps a failed request in a NodeApiError whose cause is the HTTP client error.
// Read the status, headers and REST error body {"error":{"code","message"}} from it.
export function toMeettakoError(node: INode, error: unknown): NodeApiError {
	const wrapped = error as {
		cause?: { response?: HttpResponse };
		response?: HttpResponse;
		httpCode?: string;
	};
	const response = wrapped.cause?.response ?? wrapped.response;
	const status = Number(response?.status ?? wrapped.httpCode);
	const apiError = response?.data?.error;
	const code = apiError?.code;
	const serverMessage = apiError?.message;

	if (status === 402) {
		const limitReached = code === 'PLAN_LIMIT_REACHED';
		return new NodeApiError(node, { code, message: serverMessage } as JsonObject, {
			httpCode: '402',
			message: limitReached
				? 'Meettako plan limit reached'
				: 'Meettako plan required: this account has no active plan',
			description: limitReached
				? `${serverMessage ?? 'The plan limit is reached.'} Upgrade the plan in Meettako or wait for the limit to reset.`
				: `${serverMessage ?? 'A plan is required.'} Choose a plan in Meettako, then run the workflow again.`,
		});
	}

	if (status === 429) {
		const retryAfter = headerValue(response?.headers, 'retry-after');
		const wait = retryAfter
			? /^\d+$/.test(retryAfter)
				? `Retry after ${retryAfter} seconds.`
				: `Retry after ${retryAfter}.`
			: 'Retry in a minute.';
		return new NodeApiError(node, { code, message: serverMessage } as JsonObject, {
			httpCode: '429',
			message: `Meettako rate limit reached. ${wait}`,
			description: 'Meettako allows 120 requests per minute for each user.',
		});
	}

	if (serverMessage) {
		return new NodeApiError(node, { code, message: serverMessage } as JsonObject, {
			httpCode: Number.isFinite(status) ? String(status) : undefined,
			message: `Meettako: ${serverMessage}`,
			description: code ? `Error code ${code}` : undefined,
		});
	}

	return new NodeApiError(node, error as JsonObject);
}

function headerValue(headers: Record<string, unknown> | undefined, name: string) {
	if (!headers) return undefined;
	const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === name);
	return entry === undefined ? undefined : String(entry[1]);
}
