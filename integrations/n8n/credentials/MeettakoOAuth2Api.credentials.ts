import type { Icon, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';
import {
	API_BASE_URL,
	CREDENTIAL_NAME,
	OAUTH_AUTHORIZE_URL,
	OAUTH_RESOURCE,
	OAUTH_SCOPE,
	OAUTH_TOKEN_URL,
} from '../shared/config';

export class MeettakoOAuth2Api implements ICredentialType {
	name = CREDENTIAL_NAME;

	extends = ['oAuth2Api'];

	displayName = 'Meettako OAuth2 API';

	icon: Icon = { light: 'file:../icons/meettako.svg', dark: 'file:../icons/meettako.dark.svg' };

	documentationUrl =
		'https://github.com/kienhoang18/meettako-agent/tree/main/integrations/n8n#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'Grant Type',
			name: 'grantType',
			type: 'hidden',
			default: 'pkce',
		},
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default: OAUTH_AUTHORIZE_URL,
			required: true,
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: OAUTH_TOKEN_URL,
			required: true,
		},
		{
			displayName: 'Scope',
			name: 'scope',
			type: 'hidden',
			default: OAUTH_SCOPE,
		},
		{
			displayName: 'Auth URI Query Parameters',
			name: 'authQueryParameters',
			type: 'hidden',
			default: '',
		},
		{
			// n8n 2.27.0 and later send this as the RFC 8707 `resource` parameter on the
			// authorize, token and refresh requests.
			displayName: 'Resource URL',
			name: 'resourceUrl',
			type: 'hidden',
			default: OAUTH_RESOURCE,
		},
		{
			// 'header' sends the client secret with HTTP Basic (client_secret_basic), as Meettako
			// requires for static clients.
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'header',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			baseURL: API_BASE_URL,
			url: '/me',
		},
	};
}
